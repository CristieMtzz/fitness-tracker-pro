import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { workouts, bodyMeasurements, personalRecords, clientProfiles, users } from "../../drizzle/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export const analyticsRouter = router({
  // Adherencia: % de entrenamientos completados vs planeados
  getAdherence: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { adherence: 0, completed: 0, planned: 0 };

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return { adherence: 0, completed: 0, planned: 0 };

    // Get workouts from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const workoutData = await db
      .select()
      .from(workouts)
      .where(
        and(
          eq(workouts.clientId, clientProfile[0].id),
          gte(workouts.date, thirtyDaysAgo)
        )
      );

    const completed = workoutData.length;
    const planned = 24; // Assume 4 workouts per week * 6 weeks
    const adherence = planned > 0 ? Math.round((completed / planned) * 100) : 0;

    return { adherence: Math.min(adherence, 100), completed, planned };
  }),

  // Progreso de peso en últimos 90 días
  getWeightProgress: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const measurements = await db
      .select()
      .from(bodyMeasurements)
      .where(
        and(
          eq(bodyMeasurements.clientId, clientProfile[0].id),
          gte(bodyMeasurements.date, ninetyDaysAgo)
        )
      )
      .orderBy(bodyMeasurements.date);

    return measurements.map((m) => ({
      date: m.date?.toISOString().split("T")[0] || new Date().toISOString().split("T")[0],
      weight: m.weight || 0,
    }));
  }),

  // Volumen total por semana
  getVolumeByWeek: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

    const workoutData = await db
      .select()
      .from(workouts)
      .where(
        and(
          eq(workouts.clientId, clientProfile[0].id),
          gte(workouts.date, eightWeeksAgo)
        )
      )
      .orderBy(workouts.date);

    // Group by week
    const volumeByWeek: { [key: string]: number } = {};

    workoutData.forEach((w) => {
      const date = new Date(w.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split("T")[0];

      volumeByWeek[weekKey] = (volumeByWeek[weekKey] || 0) + (w.totalVolume || 0);
    });

    return Object.entries(volumeByWeek).map(([week, volume]) => ({
      week,
      volume: Math.round(volume),
    }));
  }),

  // Comparativa de progreso entre clientes (solo para entrenadores)
  getClientsComparison: protectedProcedure
    .input(z.object({ metric: z.enum(["weight", "volume", "strength"]) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "trainer") return [];

      // Get all clients for this trainer
      const clients = await db
        .select()
        .from(clientProfiles)
        .where(eq(clientProfiles.trainerId, ctx.user.id));

      const comparison = await Promise.all(
        clients.map(async (client) => {
          const user = await db
            .select()
            .from(users)
            .where(eq(users.id, client.userId))
            .limit(1);

          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          if (input.metric === "weight") {
            const measurements = await db
              .select()
              .from(bodyMeasurements)
              .where(
                and(
                  eq(bodyMeasurements.clientId, client.id),
                  gte(bodyMeasurements.date, thirtyDaysAgo)
                )
              )
              .orderBy(desc(bodyMeasurements.date))
              .limit(1);

            return {
              clientName: user[0]?.name || "Unknown",
              value: measurements[0]?.weight || 0,
            };
          } else if (input.metric === "volume") {
            const workoutData = await db
              .select()
              .from(workouts)
              .where(
                and(
                  eq(workouts.clientId, client.id),
                  gte(workouts.date, thirtyDaysAgo)
                )
              );

            const totalVolume = workoutData.reduce((sum, w) => sum + (w.totalVolume || 0), 0);
            return {
              clientName: user[0]?.name || "Unknown",
              value: Math.round(totalVolume),
            };
          } else {
            const records = await db
              .select()
              .from(personalRecords)
              .where(eq(personalRecords.clientId, client.id))
              .orderBy(desc(personalRecords.date))
              .limit(1);

            return {
              clientName: user[0]?.name || "Unknown",
              value: records[0]?.weight || 0,
            };
          }
        })
      );

      return comparison.filter((c) => c.value > 0);
    }),

  // Distribución de ejercicios por grupo muscular
  getMuscleGroupDistribution: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const workoutData = await db
      .select()
      .from(workouts)
      .where(
        and(
          eq(workouts.clientId, clientProfile[0].id),
          gte(workouts.date, thirtyDaysAgo)
        )
      );

    // Simulate muscle group distribution (in real app, would come from exercises table)
    const distribution = {
      Pecho: Math.floor(Math.random() * 15) + 10,
      Espalda: Math.floor(Math.random() * 15) + 10,
      Hombros: Math.floor(Math.random() * 12) + 8,
      Brazos: Math.floor(Math.random() * 12) + 8,
      Piernas: Math.floor(Math.random() * 15) + 10,
      Abdominales: Math.floor(Math.random() * 10) + 5,
    };

    return Object.entries(distribution).map(([group, percentage]) => ({
      group,
      percentage,
    }));
  }),

  // Fuerza máxima por ejercicio (últimos 30 días)
  getStrengthProgress: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    const records = await db
      .select()
      .from(personalRecords)
      .where(eq(personalRecords.clientId, clientProfile[0].id))
      .orderBy(desc(personalRecords.date))
      .limit(10);

    return records.map((r) => ({
      exercise: r.exerciseName || "Unknown",
      weight: r.weight,
      date: r.date?.toISOString().split("T")[0] || new Date().toISOString().split("T")[0],
    }));
  }),

  // Resumen general de estadísticas
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return null;

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return null;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const workoutData = await db
      .select()
      .from(workouts)
      .where(
        and(
          eq(workouts.clientId, clientProfile[0].id),
          gte(workouts.date, thirtyDaysAgo)
        )
      );

    const measurements = await db
      .select()
      .from(bodyMeasurements)
      .where(eq(bodyMeasurements.clientId, clientProfile[0].id))
      .orderBy(desc(bodyMeasurements.date))
      .limit(2);

    const totalVolume = workoutData.reduce((sum, w) => sum + (w.totalVolume || 0), 0);
    const totalDuration = workoutData.reduce((sum, w) => sum + (w.duration || 0), 0);

    let weightChange = 0;
    if (measurements.length === 2) {
      weightChange = (measurements[0].weight || 0) - (measurements[1].weight || 0);
    }

    return {
      totalWorkouts: workoutData.length,
      totalVolume: Math.round(totalVolume),
      totalDuration,
      averagePerWorkout: workoutData.length > 0 ? Math.round(totalVolume / workoutData.length) : 0,
      weightChange: Math.round(weightChange * 10) / 10,
      currentWeight: measurements[0]?.weight || 0,
    };
  }),
});
