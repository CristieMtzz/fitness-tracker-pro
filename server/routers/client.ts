import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { 
  workouts, 
  workoutExercises, 
  workoutSets,
  bodyMeasurements,
  progressPhotos,
  personalRecords,
  clientProfiles,
  exercises,
  routineAssignments,
  routines,
  routineDays,
  routineDayExercises,
} from "../../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export const clientRouter = router({
  // Get client's active routine
  getActiveRoutine: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db || ctx.user.role !== "client") return null;

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return null;

    const result = await db
      .select({
        assignment: routineAssignments,
        routine: routines,
        days: routineDays,
      })
      .from(routineAssignments)
      .leftJoin(routines, eq(routineAssignments.routineId, routines.id))
      .leftJoin(routineDays, eq(routines.id, routineDays.routineId))
      .where(
        and(
          eq(routineAssignments.clientId, clientProfile[0].id),
          eq(routineAssignments.isActive, true)
        )
      );

    if (!result.length) return null;

    const routine = result[0].routine;
    const daysSet = new Set<any>();
    result.forEach((r) => {
      if (r.days) daysSet.add(r.days);
    });
    const days = Array.from(daysSet);

    return { routine, days };
  }),

  // Get routine day with exercises
  getRoutineDayExercises: protectedProcedure
    .input(z.object({ routineDayId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      return await db
        .select({
          id: routineDayExercises.id,
          routineDayId: routineDayExercises.routineDayId,
          exerciseId: routineDayExercises.exerciseId,
          orderIndex: routineDayExercises.orderIndex,
          sets: routineDayExercises.sets,
          suggestedReps: routineDayExercises.suggestedReps,
          notes: routineDayExercises.notes,
          exercise: exercises,
        })
        .from(routineDayExercises)
        .leftJoin(exercises, eq(routineDayExercises.exerciseId, exercises.id))
        .where(eq(routineDayExercises.routineDayId, input.routineDayId))
        .orderBy(routineDayExercises.orderIndex);
    }),

  // Create a new workout
  createWorkout: protectedProcedure
    .input(
      z.object({
        dayName: z.string(),
        notes: z.string().optional(),
        duration: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "client") throw new Error("Unauthorized");

      const clientProfile = await db
        .select()
        .from(clientProfiles)
        .where(eq(clientProfiles.userId, ctx.user.id))
        .limit(1);

      if (!clientProfile.length) throw new Error("Client profile not found");

      const [result] = await db.insert(workouts).values({
        userId: ctx.user.id,
        clientId: clientProfile[0].id,
        dayName: input.dayName,
        notes: input.notes,
        duration: input.duration,
        date: new Date(),
        totalVolume: 0,
      });

      return result;
    }),

  // Add exercise to workout
  addWorkoutExercise: protectedProcedure
    .input(
      z.object({
        workoutId: z.number(),
        exerciseId: z.number(),
        orderIndex: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "client") throw new Error("Unauthorized");

      const [result] = await db.insert(workoutExercises).values({
        workoutId: input.workoutId,
        exerciseId: input.exerciseId,
        orderIndex: input.orderIndex,
      });

      return result;
    }),

  // Add set to workout exercise
  addWorkoutSet: protectedProcedure
    .input(
      z.object({
        workoutExerciseId: z.number(),
        setNumber: z.number(),
        weight: z.number(),
        reps: z.number(),
        rpe: z.number().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "client") throw new Error("Unauthorized");

      const volume = input.weight * input.reps;

      const [result] = await db.insert(workoutSets).values({
        workoutExerciseId: input.workoutExerciseId,
        setNumber: input.setNumber,
        weight: input.weight,
        reps: input.reps,
        rpe: input.rpe,
        notes: input.notes,
        volume,
      });

      return result;
    }),

  // Get client's workouts
  getWorkouts: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(10),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "client") return [];

      const clientProfile = await db
        .select()
        .from(clientProfiles)
        .where(eq(clientProfiles.userId, ctx.user.id))
        .limit(1);

      if (!clientProfile.length) return [];

      return await db
        .select()
        .from(workouts)
        .where(eq(workouts.clientId, clientProfile[0].id))
        .orderBy(desc(workouts.date))
        .limit(input.limit)
        .offset(input.offset);
    }),

  // Get workout details
  getWorkoutDetails: protectedProcedure
    .input(z.object({ workoutId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "client") return null;

      const workout = await db
        .select()
        .from(workouts)
        .where(eq(workouts.id, input.workoutId))
        .limit(1);

      if (!workout.length) return null;

      const exerciseList = await db
        .select({
          id: workoutExercises.id,
          workoutId: workoutExercises.workoutId,
          exerciseId: workoutExercises.exerciseId,
          orderIndex: workoutExercises.orderIndex,
          exercise: exercises,
        })
        .from(workoutExercises)
        .leftJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
        .where(eq(workoutExercises.workoutId, input.workoutId))
        .orderBy(workoutExercises.orderIndex);

      const setsData = await Promise.all(
        exerciseList.map(async (ex) => {
          const sets = await db
            .select()
            .from(workoutSets)
            .where(eq(workoutSets.workoutExerciseId, ex.id))
            .orderBy(workoutSets.setNumber);
          return { ...ex, sets };
        })
      );

      return { workout: workout[0], exercises: setsData };
    }),

  // Record body measurements
  recordBodyMeasurement: protectedProcedure
    .input(
      z.object({
        weight: z.number().optional(),
        waist: z.number().optional(),
        hips: z.number().optional(),
        chest: z.number().optional(),
        arms: z.number().optional(),
        thighs: z.number().optional(),
        bodyFat: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db || ctx.user.role !== "client") throw new Error("Unauthorized");

      const clientProfile = await db
        .select()
        .from(clientProfiles)
        .where(eq(clientProfiles.userId, ctx.user.id))
        .limit(1);

      if (!clientProfile.length) throw new Error("Client profile not found");

      const [result] = await db.insert(bodyMeasurements).values({
        clientId: clientProfile[0].id,
        date: new Date(),
        weight: input.weight,
        waist: input.waist,
        hips: input.hips,
        chest: input.chest,
        arms: input.arms,
        thighs: input.thighs,
        bodyFat: input.bodyFat,
      });

      return result;
    }),

  // Get body measurements history
  getBodyMeasurements: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db || ctx.user.role !== "client") return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    return await db
      .select()
      .from(bodyMeasurements)
      .where(eq(bodyMeasurements.clientId, clientProfile[0].id))
      .orderBy(desc(bodyMeasurements.date));
  }),

  // Get progress photos
  getProgressPhotos: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db || ctx.user.role !== "client") return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    return await db
      .select()
      .from(progressPhotos)
      .where(eq(progressPhotos.clientId, clientProfile[0].id))
      .orderBy(desc(progressPhotos.date));
  }),

  // Get personal records
  getPersonalRecords: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db || ctx.user.role !== "client") return [];

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return [];

    return await db
      .select()
      .from(personalRecords)
      .where(eq(personalRecords.clientId, clientProfile[0].id))
      .orderBy(personalRecords.exerciseName);
  }),

  // Get dashboard statistics
  getDashboardStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db || ctx.user.role !== "client") return null;

    const clientProfile = await db
      .select()
      .from(clientProfiles)
      .where(eq(clientProfiles.userId, ctx.user.id))
      .limit(1);

    if (!clientProfile.length) return null;

    const totalWorkouts = await db
      .select({ count: sql<number>`count(*)` })
      .from(workouts)
      .where(eq(workouts.clientId, clientProfile[0].id));

    const totalVolume = await db
      .select({ sum: sql<number>`sum(${workouts.totalVolume})` })
      .from(workouts)
      .where(eq(workouts.clientId, clientProfile[0].id));

    const measurements = await db
      .select()
      .from(bodyMeasurements)
      .where(eq(bodyMeasurements.clientId, clientProfile[0].id))
      .orderBy(desc(bodyMeasurements.date))
      .limit(2);

    const weightChange =
      measurements.length === 2
        ? measurements[0].weight && measurements[1].weight
          ? measurements[0].weight - measurements[1].weight
          : 0
        : 0;

    return {
      totalWorkouts: totalWorkouts[0]?.count || 0,
      totalVolume: totalVolume[0]?.sum || 0,
      currentWeight: clientProfile[0].currentWeight || 0,
      weightChange,
      height: clientProfile[0].height || 0,
    };
  }),
});
