import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import * as db from "./db";
import { 
  users,
  clientProfiles, 
  trainerProfiles, 
  exercises, 
  routines, 
  routineDays, 
  routineDayExercises,
  routineAssignments,
  workouts,
  workoutExercises,
  workoutSets,
  comments,
  progressPhotos,
  bodyMeasurements,
  personalRecords,
  clientInvitations,
} from "../drizzle/schema";
import { eq, and, desc, sql, ne } from "drizzle-orm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import * as notifications from "./notifications";
import { clientRouter } from "./routers/client";
import { trainerRoutinesRouter } from "./routers/trainer";
import { invitationsRouter } from "./routers/invitations";
import { analyticsRouter } from "./routers/analytics";

// Middleware para verificar que el usuario es entrenador
const trainerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'trainer' && ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Solo entrenadores pueden acceder' });
  }
  
  // Crear perfil de entrenador automáticamente si no existe
  let trainerProfile = await db.getTrainerProfileByUserId(ctx.user.id);
  if (!trainerProfile) {
    trainerProfile = await db.createTrainerProfile({
      userId: ctx.user.id,
      specialization: 'General',
      bio: null,
    });
  }
  
  return next({ 
    ctx: {
      ...ctx,
      trainerProfile,
    }
  });
});

// Middleware para verificar que el usuario es admin
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Solo administradores pueden acceder' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  clientDashboard: clientRouter,
  trainerRoutines: trainerRoutinesRouter,
  invitations: invitationsRouter,
  analytics: analyticsRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    
    // Local authentication
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(2),
        role: z.enum(['client', 'trainer']),
      }))
      .mutation(async ({ input }) => {
        const { hashPassword } = await import('./auth');
        
        // Check if user already exists
        const existingUser = await db.getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({ code: 'CONFLICT', message: 'El email ya está registrado' });
        }
        
        // Hash password
        const hashedPassword = await hashPassword(input.password);
        
        // Create user
        await db.createLocalUser({
          email: input.email,
          password: hashedPassword,
          name: input.name,
          role: input.role,
        });
        
        return { success: true };
      }),
    
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { verifyPassword } = await import('./auth');
        const { sdk } = await import('./_core/sdk');
        
        // Find user by email
        const user = await db.getUserByEmail(input.email);
        if (!user || !user.password) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Email o contraseña incorrectos' });
        }
        
        // Verify password
        const isValid = await verifyPassword(input.password, user.password);
        if (!isValid) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Email o contraseña incorrectos' });
        }
        
        // Create session token
        const token = await sdk.createSessionToken(user.openId);
        
        // Set cookie
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, cookieOptions);
        
        return { success: true, user };
      }),
    
    // Password reset flow
    requestPasswordReset: publicProcedure
      .input(z.object({
        email: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        const { generateResetToken, getResetTokenExpiration } = await import('./auth');
        const { sendPasswordResetEmail } = await import('./email');
        
        // Find user
        const user = await db.getUserByEmail(input.email);
        if (!user) {
          // Don't reveal if email exists or not (security best practice)
          return { success: true };
        }
        
        // Generate reset token
        const token = generateResetToken();
        const expiresAt = getResetTokenExpiration();
        
        // Save to database
        await db.createPasswordReset({
          email: input.email,
          token,
          expiresAt,
        });
        
        // Send email
        await sendPasswordResetEmail({
          to: input.email,
          resetToken: token,
          userName: user.name || undefined,
        });
        
        return { success: true };
      }),
    
    resetPassword: publicProcedure
      .input(z.object({
        token: z.string(),
        newPassword: z.string().min(8),
      }))
      .mutation(async ({ input }) => {
        const { hashPassword } = await import('./auth');
        
        // Find reset token
        const resetRecord = await db.getPasswordResetByToken(input.token);
        if (!resetRecord) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Token inválido o expirado' });
        }
        
        // Check if already used
        if (resetRecord.used) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Este token ya fue utilizado' });
        }
        
        // Check if expired
        if (new Date() > resetRecord.expiresAt) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Este token ha expirado' });
        }
        
        // Find user
        const user = await db.getUserByEmail(resetRecord.email);
        if (!user) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Usuario no encontrado' });
        }
        
        // Hash new password
        const hashedPassword = await hashPassword(input.newPassword);
        
        // Update password
        await db.updateUserPassword(user.id, hashedPassword);
        
        // Mark token as used
        await db.markPasswordResetAsUsed(input.token);
        
        return { success: true };
      }),
  }),

  // Profile management
  profile: router({
    // Get or create client profile
    getOrCreateClient: protectedProcedure.query(async ({ ctx }) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      let profile = await db.getClientProfileByUserId(ctx.user.id);
      
      if (!profile) {
        await database.insert(clientProfiles).values({ userId: ctx.user.id });
        profile = await db.getClientProfileByUserId(ctx.user.id);
      }
      
      return profile;
    }),

    // Get or create trainer profile
    getOrCreateTrainer: protectedProcedure.query(async ({ ctx }) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      let profile = await db.getTrainerProfileByUserId(ctx.user.id);
      
      if (!profile) {
        await database.insert(trainerProfiles).values({ userId: ctx.user.id });
        profile = await db.getTrainerProfileByUserId(ctx.user.id);
      }
      
      return profile;
    }),

    // Update client profile
    updateClient: protectedProcedure
      .input(z.object({
        goals: z.string().optional(),
        birthDate: z.date().optional(),
        phone: z.string().optional(),
        startWeight: z.number().optional(),
        currentWeight: z.number().optional(),
        height: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const profile = await db.getClientProfileByUserId(ctx.user.id);
        if (!profile) throw new TRPCError({ code: 'NOT_FOUND' });

        await database.update(clientProfiles)
          .set(input)
          .where(eq(clientProfiles.id, profile.id));

        return { success: true };
      }),
  }),

  // Exercise management
  exercises: router({
    // List all exercises
    list: publicProcedure.query(async () => {
      return await db.getAllExercises();
    }),

    // Get exercises by muscle group
    byMuscleGroup: publicProcedure
      .input(z.object({ muscleGroup: z.string() }))
      .query(async ({ input }) => {
        return await db.getExercisesByMuscleGroup(input.muscleGroup);
      }),

    // Create new exercise (trainer only)
    create: trainerProcedure
      .input(z.object({
        name: z.string(),
        muscleGroup: z.string(),
        videoUrl: z.string().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const result = await database.insert(exercises).values({
          ...input,
          createdBy: ctx.user.id,
        });

        return { id: Number((result as any).insertId), success: true };
      }),

    // Get exercise with all videos
    getWithVideos: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const exercise = await database.select().from(exercises).where(eq(exercises.id, input.id)).limit(1).then(rows => rows[0]);
        if (!exercise) throw new TRPCError({ code: 'NOT_FOUND' });

        const videos = await db.getExerciseVideos(input.id);
        return { ...exercise, videos };
      }),

    // Add video to exercise
    addVideo: trainerProcedure
      .input(z.object({
        exerciseId: z.number(),
        videoUrl: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        platform: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.addExerciseVideo({
          exerciseId: input.exerciseId,
          videoUrl: input.videoUrl,
          title: input.title,
          description: input.description,
          platform: input.platform,
        });
      }),

    // Update exercise video
    updateVideo: trainerProcedure
      .input(z.object({
        videoId: z.number(),
        videoUrl: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        platform: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.updateExerciseVideo(input.videoId, {
          videoUrl: input.videoUrl,
          title: input.title,
          description: input.description,
          platform: input.platform,
        });
      }),

    // Delete exercise video
    deleteVideo: trainerProcedure
      .input(z.object({ videoId: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteExerciseVideo(input.videoId);
      }),
  }),

  // Routine management
  routines: router({
    // List routines (trainer's own routines) - ordered by date
    list: trainerProcedure.query(async ({ ctx }) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
      
      const trainerProfile = await db.getTrainerProfileByUserId(ctx.user.id);
      if (!trainerProfile) throw new TRPCError({ code: 'NOT_FOUND' });
      
      return await database.select()
        .from(routines)
        .where(eq(routines.trainerId, trainerProfile.id))
        .orderBy(desc(routines.createdAt));
    }),

    // List all routines (shared - for collaborative system)
    listAll: trainerProcedure.query(async () => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
      
      return await database.select().from(routines);
    }),

    // Get routine details with days and exercises
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const routine = await db.getRoutineById(input.id);
        if (!routine) throw new TRPCError({ code: 'NOT_FOUND' });

        try {
          const days = await db.getRoutineDaysByRoutineId(input.id);
          
          const daysWithExercises = await Promise.all(
            days.map(async (day) => {
              try {
                const exercises = await db.getRoutineDayExercisesByDayId(day.id);
                return { ...day, exercises: exercises.filter((ex: any) => ex.exercise !== null) };
              } catch (error) {
                return { ...day, exercises: [] };
              }
            })
          );

          return { ...routine, days: daysWithExercises };
        } catch (error) {
          return { ...routine, days: [] };
        }
      }),

    // Create routine
    create: trainerProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        days: z.array(z.object({
          dayNumber: z.number(),
          name: z.string(),
          exercises: z.array(z.object({
            exerciseId: z.number(),
            orderIndex: z.number(),
            sets: z.number(),
            suggestedReps: z.string().optional(),
            notes: z.string().optional(),
            videoUrl: z.string().optional(),
          })),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const trainerProfile = await db.getTrainerProfileByUserId(ctx.user.id);
        if (!trainerProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        // Create routine
        const routineResult = await database.insert(routines).values({
          name: input.name,
          description: input.description,
          trainerId: trainerProfile.id,
        });

        const routineId = Number((routineResult as any).insertId);

        // Create days and exercises
        for (const day of input.days) {
          const dayResult = await database.insert(routineDays).values({
            routineId,
            dayNumber: day.dayNumber,
            name: day.name,
          });

          const dayId = Number((dayResult as any).insertId);

          for (const exercise of day.exercises) {
            // Si el ejercicio tiene videoUrl, actualizar el ejercicio en la BD
            if (exercise.videoUrl) {
              await database.update(exercises)
                .set({ videoUrl: exercise.videoUrl })
                .where(eq(exercises.id, exercise.exerciseId));
            }

            await database.insert(routineDayExercises).values({
              routineDayId: dayId,
              exerciseId: exercise.exerciseId,
              orderIndex: exercise.orderIndex,
              sets: exercise.sets,
              suggestedReps: exercise.suggestedReps,
              notes: exercise.notes,
            });
          }
        }

        return { id: routineId, success: true };
      }),

    // Update routine
    update: trainerProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        days: z.array(z.object({
          dayNumber: z.number(),
          name: z.string(),
          exercises: z.array(z.object({
            exerciseId: z.number(),
            orderIndex: z.number(),
            sets: z.number(),
            suggestedReps: z.string().optional(),
            notes: z.string().optional(),
            videoUrl: z.string().optional(),
          })),
        })).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const trainerProfile = await db.getTrainerProfileByUserId(ctx.user.id);
        if (!trainerProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        // Verify ownership
        const routine = await database.select()
          .from(routines)
          .where(eq(routines.id, input.id))
          .limit(1);
        
        if (!routine || routine.length === 0) throw new TRPCError({ code: 'NOT_FOUND' });
        if (routine[0].trainerId !== trainerProfile.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        const updateData: any = {};
        if (input.name) updateData.name = input.name;
        if (input.description !== undefined) updateData.description = input.description;

        await database.update(routines)
          .set(updateData)
          .where(eq(routines.id, input.id));

        // Update days and exercises if provided
        if (input.days) {
          // Delete existing days and exercises
          const existingDays = await database.select()
            .from(routineDays)
            .where(eq(routineDays.routineId, input.id));
          
          for (const day of existingDays) {
            await database.delete(routineDayExercises)
              .where(eq(routineDayExercises.routineDayId, day.id));
          }
          
          await database.delete(routineDays)
            .where(eq(routineDays.routineId, input.id));

          // Create new days and exercises
          for (const dayInput of input.days) {
            const newDayResult = await database.insert(routineDays)
              .values({
                routineId: input.id,
                dayNumber: dayInput.dayNumber,
                name: dayInput.name,
              });
            
            const newDay = await database.select()
              .from(routineDays)
              .where(eq(routineDays.routineId, input.id))
              .orderBy(desc(routineDays.id))
              .limit(1)
              .then(rows => rows[0]);

            for (const exercise of dayInput.exercises) {
              await database.insert(routineDayExercises)
                .values({
                  routineDayId: newDay.id,
                  exerciseId: exercise.exerciseId,
                  orderIndex: exercise.orderIndex,
                  sets: exercise.sets,
                  suggestedReps: exercise.suggestedReps || null,
                  notes: exercise.notes || null,
                });
            }
          }
        }

        return { success: true };
      }),

    // Delete routine
    delete: trainerProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const trainerProfile = await db.getTrainerProfileByUserId(ctx.user.id);
        if (!trainerProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        // Verify ownership
        const routine = await database.select()
          .from(routines)
          .where(eq(routines.id, input.id))
          .limit(1);
        
        if (!routine || routine.length === 0) throw new TRPCError({ code: 'NOT_FOUND' });
        if (routine[0].trainerId !== trainerProfile.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        // Delete routine days and exercises first
        const days = await database.select()
          .from(routineDays)
          .where(eq(routineDays.routineId, input.id));
        
        for (const day of days) {
          await database.delete(routineDayExercises)
            .where(eq(routineDayExercises.routineDayId, day.id));
        }
        
        await database.delete(routineDays)
          .where(eq(routineDays.routineId, input.id));
        
        // Delete routine assignments
        await database.delete(routineAssignments)
          .where(eq(routineAssignments.routineId, input.id));
        
        // Delete routine
        await database.delete(routines)
          .where(eq(routines.id, input.id));

        return { success: true };
      }),

    // Assign routine to client
    assign: trainerProcedure
      .input(z.object({
        routineId: z.number(),
        clientId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        // Deactivate previous assignments
        await database
          .update(routineAssignments)
          .set({ isActive: false })
          .where(eq(routineAssignments.clientId, input.clientId));

        // Create new assignment
        await database.insert(routineAssignments).values({
          routineId: input.routineId,
          clientId: input.clientId,
          isActive: true,
        });

        return { success: true };
      }),

    // Copy routine from another trainer
    copy: trainerProcedure
      .input(z.object({
        routineId: z.number(),
        newName: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const trainerProfile = await db.getTrainerProfileByUserId(ctx.user.id);
        if (!trainerProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        // Get original routine
        const originalRoutine = await db.getRoutineById(input.routineId);
        if (!originalRoutine) throw new TRPCError({ code: 'NOT_FOUND' });

        // Create new routine
        const newName = input.newName || `${originalRoutine.name} (Copia)`;
        const routineResult = await database.insert(routines).values({
          name: newName,
          description: originalRoutine.description,
          trainerId: trainerProfile.id,
        });

        const newRoutineId = Number((routineResult as any).insertId);

        // Copy days and exercises
        const days = await db.getRoutineDaysByRoutineId(input.routineId);
        for (const day of days) {
          const dayResult = await database.insert(routineDays).values({
            routineId: newRoutineId,
            dayNumber: day.dayNumber,
            name: day.name,
          });

          const newDayId = Number((dayResult as any).insertId);
          const exercises = await db.getRoutineDayExercisesByDayId(day.id);

          for (const exercise of exercises) {
            await database.insert(routineDayExercises).values({
              routineDayId: newDayId,
              exerciseId: exercise.exerciseId,
              orderIndex: exercise.orderIndex,
              sets: exercise.sets,
              suggestedReps: exercise.suggestedReps,
              notes: exercise.notes,
            });
          }
        }

        return { id: newRoutineId, success: true };
      }),

    // Get active routine for current user
    getActive: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return null;

      const activeRoutine = await db.getActiveRoutineForClient(clientProfile.id);
      if (!activeRoutine || !activeRoutine.routine) return null;

      const days = await db.getRoutineDaysByRoutineId(activeRoutine.routine.id);
      
      const daysWithExercises = await Promise.all(
        days.map(async (day) => {
          const exercises = await db.getRoutineDayExercisesByDayId(day.id);
          return { ...day, exercises };
        })
      );

      return { ...activeRoutine.routine, days: daysWithExercises };
    }),
  }),

  // Workout tracking
  workouts: router({
    // List workouts for current user
    list: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      return await db.getWorkoutsByClientId(clientProfile.id);
    }),

    // Get workout details
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const workout = await db.getWorkoutById(input.id);
        if (!workout) throw new TRPCError({ code: 'NOT_FOUND' });

        const exercises = await db.getWorkoutExercisesByWorkoutId(input.id);
        
        const exercisesWithSets = await Promise.all(
          exercises.map(async (ex) => {
            const sets = await db.getWorkoutSetsByExerciseId(ex.id);
            return { ...ex, sets };
          })
        );

        const workoutComments = await db.getCommentsByWorkoutId(input.id);

        return { ...workout, exercises: exercisesWithSets, comments: workoutComments };
      }),

    // Create workout
    create: protectedProcedure
      .input(z.object({
        dayName: z.string().optional(),
        notes: z.string().optional(),
        duration: z.number().optional(),
        exercises: z.array(z.object({
          exerciseId: z.number(),
          orderIndex: z.number(),
          sets: z.array(z.object({
            setNumber: z.number(),
            weight: z.number(),
            reps: z.number(),
            rpe: z.number().optional(),
            notes: z.string().optional(),
          })),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
        if (!clientProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        // Calculate total volume
        let totalVolume = 0;
        for (const exercise of input.exercises) {
          for (const set of exercise.sets) {
            totalVolume += set.weight * set.reps;
          }
        }

        // Create workout
        const workoutResult = await database.insert(workouts).values({
          userId: ctx.user.id,
          clientId: clientProfile.id,
          dayName: input.dayName,
          notes: input.notes,
          duration: input.duration,
          totalVolume,
        });

        const workoutId = Number((workoutResult as any).insertId);

        // Create exercises and sets
        for (const exercise of input.exercises) {
          const exerciseResult = await database.insert(workoutExercises).values({
            workoutId,
            exerciseId: exercise.exerciseId,
            orderIndex: exercise.orderIndex,
          });

          const workoutExerciseId = Number((exerciseResult as any).insertId);

          for (const set of exercise.sets) {
            const volume = set.weight * set.reps;
            await database.insert(workoutSets).values({
              workoutExerciseId,
              setNumber: set.setNumber,
              weight: set.weight,
              reps: set.reps,
              rpe: set.rpe,
              notes: set.notes,
              volume,
            });

            // Update personal records
            const exerciseData = await db.getExerciseById(exercise.exerciseId);
            if (exerciseData) {
              const existingRecord = await database
                .select()
                .from(personalRecords)
                .where(and(
                  eq(personalRecords.clientId, clientProfile.id),
                  eq(personalRecords.exerciseName, exerciseData.name)
                ))
                .limit(1);

              if (existingRecord.length === 0) {
                await database.insert(personalRecords).values({
                  clientId: clientProfile.id,
                  exerciseName: exerciseData.name,
                  weight: set.weight,
                  reps: set.reps,
                });
              } else {
                const currentRecord = existingRecord[0];
                if (set.weight > currentRecord.weight || 
                    (set.weight === currentRecord.weight && set.reps > currentRecord.reps)) {
                  await database
                    .update(personalRecords)
                    .set({
                      weight: set.weight,
                      reps: set.reps,
                      date: new Date(),
                    })
                    .where(eq(personalRecords.id, currentRecord.id));
                }
              }
            }
          }
        }
        
        // Notificar a entrenadores y admin sobre el nuevo progreso
        const notifyClients = (global as any).notifyClients;
        if (notifyClients) {
          notifyClients('progress', clientProfile.id.toString(), {
            type: 'workout_logged',
            workoutId,
            clientId: clientProfile.id,
            totalVolume,
            timestamp: new Date(),
          });
        }

        return { id: workoutId, success: true };
      }),
  }),

  // Comments
  comments: router({
    // Add comment to workout (trainer only)
    create: trainerProcedure
      .input(z.object({
        workoutId: z.number(),
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        await database.insert(comments).values({
          workoutId: input.workoutId,
          authorId: ctx.user.id,
          content: input.content,
        });

        return { success: true };
      }),
  }),

  // Progress tracking
  progress: router({
    // Upload progress photo
    uploadPhoto: protectedProcedure
      .input(z.object({
        imageData: z.string(), // base64
        notes: z.string().optional(),
        weight: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
        if (!clientProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        // Upload to S3
        const buffer = Buffer.from(input.imageData.split(',')[1], 'base64');
        const fileKey = `progress/${clientProfile.id}/${Date.now()}.jpg`;
        const { url } = await storagePut(fileKey, buffer, 'image/jpeg');

        // Save to database
        await database.insert(progressPhotos).values({
          clientId: clientProfile.id,
          imageUrl: url,
          notes: input.notes,
          weight: input.weight,
        });

        return { success: true, url };
      }),

    // Get progress photos
    getPhotos: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      return await db.getProgressPhotosByClientId(clientProfile.id);
    }),

    // Add body measurement
    addMeasurement: protectedProcedure
      .input(z.object({
        weight: z.number().optional(),
        waist: z.number().optional(),
        hips: z.number().optional(),
        chest: z.number().optional(),
        arms: z.number().optional(),
        thighs: z.number().optional(),
        bodyFat: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await getDb();
        if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

        const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
        if (!clientProfile) throw new TRPCError({ code: 'NOT_FOUND' });

        await database.insert(bodyMeasurements).values({
          clientId: clientProfile.id,
          ...input,
        });

        return { success: true };
      }),

    // Get body measurements
    getMeasurements: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      return await db.getBodyMeasurementsByClientId(clientProfile.id);
    }),

    // Get personal records
    getRecords: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      return await db.getPersonalRecordsByClientId(clientProfile.id);
    }),
  }),

  // Dashboard
  dashboard: router({
    // Get client dashboard stats
    getStats: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return null;

      const stats = await db.getClientDashboardStats(clientProfile.id);
      const recentWorkouts = await db.getWorkoutsByClientId(clientProfile.id);
      const measurements = await db.getBodyMeasurementsByClientId(clientProfile.id);

      return {
        ...stats,
        recentWorkouts: recentWorkouts.slice(0, 5),
        latestMeasurement: measurements[0],
      };
    }),

    // Get weight chart data
    getWeightChart: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      const measurements = await db.getBodyMeasurementsByClientId(clientProfile.id);
      
      return measurements
        .filter(m => m.weight !== null)
        .map(m => ({
          date: m.date,
          weight: m.weight,
        }))
        .reverse();
    }),

    // Get volume chart data
    getVolumeChart: protectedProcedure.query(async ({ ctx }) => {
      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      const allWorkouts = await db.getWorkoutsByClientId(clientProfile.id);
      
      return allWorkouts
        .map(w => ({
          date: w.date,
          volume: w.totalVolume || 0,
        }))
        .reverse();
    }),

    getMuscleDistribution: protectedProcedure.query(async ({ ctx }) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      const result = await database
        .select({
          muscleGroup: exercises.muscleGroup,
          volume: sql<number>`SUM(${workoutSets.weight} * ${workoutSets.reps})`
        })
        .from(workouts)
        .innerJoin(workoutExercises, eq(workouts.id, workoutExercises.workoutId))
        .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
        .innerJoin(workoutSets, eq(workoutExercises.id, workoutSets.workoutExerciseId))
        .where(eq(workouts.clientId, clientProfile.id))
        .groupBy(exercises.muscleGroup);

      return result.map(r => ({
        muscleGroup: r.muscleGroup,
        volume: Number(r.volume) || 0,
      }));
    }),

    getStrengthProgress: protectedProcedure.query(async ({ ctx }) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      const clientProfile = await db.getClientProfileByUserId(ctx.user.id);
      if (!clientProfile) return [];

      const topExercises = await database
        .select({
          exerciseId: workoutExercises.exerciseId,
          exerciseName: exercises.name,
        })
        .from(workoutExercises)
        .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
        .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
        .where(eq(workouts.clientId, clientProfile.id))
        .groupBy(workoutExercises.exerciseId, exercises.name)
        .limit(4);

      const result = await Promise.all(
        topExercises.map(async (exercise) => {
          const history = await database
            .select({
              date: workouts.date,
              weight: sql<number>`MAX(${workoutSets.weight})`
            })
            .from(workouts)
            .innerJoin(workoutExercises, eq(workouts.id, workoutExercises.workoutId))
            .innerJoin(workoutSets, eq(workoutExercises.id, workoutSets.workoutExerciseId))
            .where(and(
              eq(workouts.clientId, clientProfile.id),
              eq(workoutExercises.exerciseId, exercise.exerciseId)
            ))
            .groupBy(workouts.date)
            .orderBy(workouts.date);

          return {
            exerciseName: exercise.exerciseName,
            history: history.map(h => ({
              date: h.date.toISOString().split('T')[0],
              weight: Number(h.weight) || 0,
            })),
          };
        })
      );

      return result;
    }),
  }),

  // Trainer dashboard
  trainer: router({
    // Get all clients - Admin ve todos, entrenadores ven sus clientes
    getClients: trainerProcedure.query(async ({ ctx }) => {
      const database = await getDb();
      if (!database) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      // Todos los entrenadores (incluyendo admin) ven TODOS los clientes
      // Pero excluimos a los usuarios con rol 'admin'
      const { clientProfiles } = await import('../drizzle/schema');
      const allClients = await database
        .select({
          id: clientProfiles.id,
          userId: clientProfiles.userId,
          trainerId: clientProfiles.trainerId,
        })
        .from(clientProfiles)
        .innerJoin(users, eq(clientProfiles.userId, users.id))
        .where(ne(users.role, 'admin'));
      
      if (!allClients || allClients.length === 0) {
        console.log('[getClients] No clients found');
        return [];
      }
      console.log('[getClients] Found', allClients.length, 'clients');
      const clients = allClients;
      
      // Get user info for each client
      const { users: usersSchema } = await import("../drizzle/schema");
      
      const clientsWithUsers = await Promise.all(
        clients.map(async (client: any) => {
          const user = await database
            .select()
            .from(usersSchema)
            .where(eq(usersSchema.id, client.userId))
            .limit(1);
          
          const recentWorkouts = await db.getWorkoutsByClientId(client.id);
          
          return {
            ...client,
            user: user[0] || null,
            lastWorkout: recentWorkouts[0] || null,
            totalWorkouts: recentWorkouts.length,
          };
        })
      );

      return clientsWithUsers;
    }),

    // Get client details (for trainer view) - Todos los entrenadores ven todos los clientes
    getClientDetails: trainerProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ ctx, input }) => {
        const client = await db.getClientProfileById(input.clientId);
        if (!client) throw new TRPCError({ code: 'NOT_FOUND' });

        // Todos los entrenadores pueden ver detalles de cualquier cliente
        const workoutsData = await db.getWorkoutsByClientId(input.clientId);
        const photos = await db.getProgressPhotosByClientId(input.clientId);
        const measurements = await db.getBodyMeasurementsByClientId(input.clientId);
        const records = await db.getPersonalRecordsByClientId(input.clientId);
        const stats = await db.getClientDashboardStats(input.clientId);
        
        // Get assigned routine
        const assignedRoutine = await db.getActiveRoutineForClient(input.clientId);
        let routine = null;
        if (assignedRoutine?.routine) {
          const days = await db.getRoutineDaysByRoutineId(assignedRoutine.routine.id);
          const daysWithExercises = await Promise.all(
            days.map(async (day) => {
              const exercises = await db.getRoutineDayExercisesByDayId(day.id);
              return { ...day, exercises };
            })
          );
          routine = { ...assignedRoutine.routine, days: daysWithExercises };
        }

        return {
          client,
          workouts: workoutsData,
          photos,
          measurements,
          records,
          stats,
          routine,
        };
      }),
  }),

  // Trainer invitations (removed - using invitationsRouter instead)
});

export type AppRouter = typeof appRouter;

