import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import {
  routines,
  routineDays,
  routineDayExercises,
  routineAssignments,
  trainerProfiles,
  clientProfiles,
  exercises,
} from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// Middleware para verificar que el usuario es entrenador
const trainerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "trainer" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Solo entrenadores pueden acceder" });
  }

  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

  const trainerProfile = await db
    .select()
    .from(trainerProfiles)
    .where(eq(trainerProfiles.userId, ctx.user.id))
    .limit(1);

  if (!trainerProfile.length) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Perfil de entrenador no encontrado" });
  }

  return next({
    ctx: {
      ...ctx,
      trainerProfile: trainerProfile[0],
    },
  });
});

export const trainerRoutinesRouter = router({
  // Create a new routine
  createRoutine: trainerProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),

      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [result] = await db.insert(routines).values({
        trainerId: ctx.trainerProfile.id,
        name: input.name,
        description: input.description,

      });

      return { id: Number((result as any).insertId), success: true };
    }),

  // Create routine day
  createRoutineDay: trainerProcedure
    .input(
      z.object({
        routineId: z.number(),
        dayNumber: z.number().min(1).max(7),
        name: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Verify routine belongs to trainer
      const routine = await db
        .select()
        .from(routines)
        .where(
          and(
            eq(routines.id, input.routineId),
            eq(routines.trainerId, ctx.trainerProfile.id)
          )
        )
        .limit(1);

      if (!routine.length) {
        throw new TRPCError({ code: "FORBIDDEN", message: "No tienes acceso a esta rutina" });
      }

      const [result] = await db.insert(routineDays).values({
        routineId: input.routineId,
        dayNumber: input.dayNumber,
        name: input.name,
      });

      return { id: Number((result as any).insertId), success: true };
    }),

  // Add exercise to routine day
  addExerciseToDay: trainerProcedure
    .input(
      z.object({
        routineDayId: z.number(),
        exerciseId: z.number(),
        sets: z.number().min(1),
        suggestedReps: z.string().min(1),
        orderIndex: z.number(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Verify routine day belongs to trainer
      const day = await db
        .select({
          day: routineDays,
          routine: routines,
        })
        .from(routineDays)
        .leftJoin(routines, eq(routineDays.routineId, routines.id))
        .where(eq(routineDays.id, input.routineDayId))
        .limit(1);

      if (!day.length || day[0].routine?.trainerId !== ctx.trainerProfile.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "No tienes acceso a este día" });
      }

      const [result] = await db.insert(routineDayExercises).values({
        routineDayId: input.routineDayId,
        exerciseId: input.exerciseId,
        sets: input.sets,
        suggestedReps: input.suggestedReps,
        orderIndex: input.orderIndex,
        notes: input.notes,
      });

      return { id: Number((result as any).insertId), success: true };
    }),

  // Get all routines created by trainer
  getMyRoutines: trainerProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    return await db
      .select()
      .from(routines)
      .where(eq(routines.trainerId, ctx.trainerProfile.id))
      .orderBy(desc(routines.createdAt));
  }),

  // Get routine details with days and exercises
  getRoutineDetails: trainerProcedure
    .input(z.object({ routineId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;

      const routine = await db
        .select()
        .from(routines)
        .where(
          and(
            eq(routines.id, input.routineId),
            eq(routines.trainerId, ctx.trainerProfile.id)
          )
        )
        .limit(1);

      if (!routine.length) return null;

      const days = await db
        .select()
        .from(routineDays)
        .where(eq(routineDays.routineId, input.routineId))
        .orderBy(routineDays.dayNumber);

      const daysWithExercises = await Promise.all(
        days.map(async (day) => {
          const dayExercises = await db
            .select({
              id: routineDayExercises.id,
              routineDayId: routineDayExercises.routineDayId,
              exerciseId: routineDayExercises.exerciseId,
              sets: routineDayExercises.sets,
              suggestedReps: routineDayExercises.suggestedReps,
              orderIndex: routineDayExercises.orderIndex,
              notes: routineDayExercises.notes,
              exercise: exercises,
            })
            .from(routineDayExercises)
            .leftJoin(exercises, eq(routineDayExercises.exerciseId, exercises.id))
            .where(eq(routineDayExercises.routineDayId, day.id))
            .orderBy(routineDayExercises.orderIndex);

          return { ...day, exercises: dayExercises };
        })
      );

      return { ...routine[0], days: daysWithExercises };
    }),

  // Get trainer's clients
  getMyClients: trainerProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    return await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.trainerId, ctx.trainerProfile.id));
  }),

  // Assign routine to client
  assignRoutineToClient: trainerProcedure
    .input(
      z.object({
        clientId: z.number(),
        routineId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Verify routine belongs to trainer
      const routine = await db
        .select()
        .from(routines)
        .where(
          and(
            eq(routines.id, input.routineId),
            eq(routines.trainerId, ctx.trainerProfile.id)
          )
        )
        .limit(1);

      if (!routine.length) {
        throw new TRPCError({ code: "FORBIDDEN", message: "No tienes acceso a esta rutina" });
      }

      // Verify client belongs to trainer
      const client = await db
        .select()
        .from(clientProfiles)
        .where(
          and(
            eq(clientProfiles.id, input.clientId),
            eq(clientProfiles.trainerId, ctx.trainerProfile.id)
          )
        )
        .limit(1);

      if (!client.length) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Este cliente no es tuyo" });
      }

      // Deactivate any existing active routine
      await db
        .update(routineAssignments)
        .set({ isActive: false })
        .where(
          and(
            eq(routineAssignments.clientId, input.clientId),
            eq(routineAssignments.isActive, true)
          )
        );

      // Create new assignment
      const [result] = await db.insert(routineAssignments).values({
        routineId: input.routineId,
        clientId: input.clientId,
        isActive: true,
        startDate: new Date(),
      });

      return { id: Number((result as any).insertId), success: true };
    }),

  // Get client's assigned routine
  getClientAssignedRoutine: trainerProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;

      // Verify client belongs to trainer
      const client = await db
        .select()
        .from(clientProfiles)
        .where(
          and(
            eq(clientProfiles.id, input.clientId),
            eq(clientProfiles.trainerId, ctx.trainerProfile.id)
          )
        )
        .limit(1);

      if (!client.length) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Este cliente no es tuyo" });
      }

      const assignment = await db
        .select({
          assignment: routineAssignments,
          routine: routines,
        })
        .from(routineAssignments)
        .leftJoin(routines, eq(routineAssignments.routineId, routines.id))
        .where(
          and(
            eq(routineAssignments.clientId, input.clientId),
            eq(routineAssignments.isActive, true)
          )
        )
        .limit(1);

      if (!assignment.length) return null;

      const days = await db
        .select()
        .from(routineDays)
        .where(eq(routineDays.routineId, assignment[0].routine!.id))
        .orderBy(routineDays.dayNumber);

      const daysWithExercises = await Promise.all(
        days.map(async (day) => {
          const dayExercises = await db
            .select({
              id: routineDayExercises.id,
              routineDayId: routineDayExercises.routineDayId,
              exerciseId: routineDayExercises.exerciseId,
              sets: routineDayExercises.sets,
              suggestedReps: routineDayExercises.suggestedReps,
              orderIndex: routineDayExercises.orderIndex,
              notes: routineDayExercises.notes,
              exercise: exercises,
            })
            .from(routineDayExercises)
            .leftJoin(exercises, eq(routineDayExercises.exerciseId, exercises.id))
            .where(eq(routineDayExercises.routineDayId, day.id))
            .orderBy(routineDayExercises.orderIndex);

          return { ...day, exercises: dayExercises };
        })
      );

      return {
        assignment: assignment[0].assignment,
        routine: { ...assignment[0].routine!, days: daysWithExercises },
      };
    }),

  // Deactivate routine assignment
  deactivateRoutine: trainerProcedure
    .input(z.object({ clientId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // Verify client belongs to trainer
      const client = await db
        .select()
        .from(clientProfiles)
        .where(
          and(
            eq(clientProfiles.id, input.clientId),
            eq(clientProfiles.trainerId, ctx.trainerProfile.id)
          )
        )
        .limit(1);

      if (!client.length) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Este cliente no es tuyo" });
      }

      await db
        .update(routineAssignments)
        .set({ isActive: false })
        .where(
          and(
            eq(routineAssignments.clientId, input.clientId),
            eq(routineAssignments.isActive, true)
          )
        );

      return { success: true };
    }),
});
