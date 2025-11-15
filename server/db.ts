import { eq, and, desc, sql, ne } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { nanoid } from "nanoid";
import { 
  InsertUser, 
  users,
  clientProfiles,
  trainerProfiles,
  exercises,
  exerciseVideos,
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
  type ClientProfile,
  type TrainerProfile,
  type Exercise,
  type Routine,
  type RoutineDay,
  type Workout,
  type ProgressPhoto,
  type BodyMeasurement,
  type PersonalRecord,
  clientInvitations,
  InsertClientInvitation,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Client Profile queries
export async function getClientProfileByUserId(userId: number): Promise<ClientProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(clientProfiles).where(eq(clientProfiles.userId, userId)).limit(1);
  return result[0];
}

export async function getClientProfileById(id: number): Promise<ClientProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(clientProfiles).where(eq(clientProfiles.id, id)).limit(1);
  return result[0];
}

export async function getClientsByTrainerId(trainerId: number): Promise<ClientProfile[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(clientProfiles).where(eq(clientProfiles.trainerId, trainerId));
}

// Trainer Profile queries
export async function getTrainerProfileByUserId(userId: number): Promise<TrainerProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(trainerProfiles).where(eq(trainerProfiles.userId, userId)).limit(1);
  return result[0];
}

export async function getTrainerProfileById(id: number): Promise<TrainerProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(trainerProfiles).where(eq(trainerProfiles.id, id)).limit(1);
  return result[0];
}

// Exercise queries
export async function getAllExercises(): Promise<Exercise[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(exercises).orderBy(exercises.name);
}

export async function getExerciseById(id: number): Promise<Exercise | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(exercises).where(eq(exercises.id, id)).limit(1);
  return result[0];
}

export async function getExercisesByMuscleGroup(muscleGroup: string): Promise<Exercise[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(exercises).where(eq(exercises.muscleGroup, muscleGroup));
}

// Routine queries
export async function getRoutinesByTrainerId(trainerId: number): Promise<Routine[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(routines).where(eq(routines.trainerId, trainerId)).orderBy(desc(routines.createdAt));
}

export async function getRoutineById(id: number): Promise<Routine | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(routines).where(eq(routines.id, id)).limit(1);
  return result[0];
}

export async function getRoutineDaysByRoutineId(routineId: number): Promise<RoutineDay[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(routineDays).where(eq(routineDays.routineId, routineId)).orderBy(routineDays.dayNumber);
}

export async function getRoutineDayExercisesByDayId(routineDayId: number) {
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
    .where(eq(routineDayExercises.routineDayId, routineDayId))
    .orderBy(routineDayExercises.orderIndex);
}

export async function getActiveRoutineForClient(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select({
      assignment: routineAssignments,
      routine: routines,
    })
    .from(routineAssignments)
    .leftJoin(routines, eq(routineAssignments.routineId, routines.id))
    .where(and(
      eq(routineAssignments.clientId, clientId),
      eq(routineAssignments.isActive, true)
    ))
    .limit(1);
  
  return result[0];
}

// Workout queries
export async function getWorkoutsByClientId(clientId: number): Promise<Workout[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(workouts).where(eq(workouts.clientId, clientId)).orderBy(desc(workouts.date));
}

export async function getWorkoutById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(workouts).where(eq(workouts.id, id)).limit(1);
  return result[0];
}

export async function getWorkoutExercisesByWorkoutId(workoutId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select({
      id: workoutExercises.id,
      workoutId: workoutExercises.workoutId,
      exerciseId: workoutExercises.exerciseId,
      orderIndex: workoutExercises.orderIndex,
      exercise: exercises,
    })
    .from(workoutExercises)
    .leftJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(eq(workoutExercises.workoutId, workoutId))
    .orderBy(workoutExercises.orderIndex);
}

export async function getWorkoutSetsByExerciseId(workoutExerciseId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(workoutSets)
    .where(eq(workoutSets.workoutExerciseId, workoutExerciseId))
    .orderBy(workoutSets.setNumber);
}

// Progress queries
export async function getProgressPhotosByClientId(clientId: number): Promise<ProgressPhoto[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(progressPhotos).where(eq(progressPhotos.clientId, clientId)).orderBy(desc(progressPhotos.date));
}

export async function getBodyMeasurementsByClientId(clientId: number): Promise<BodyMeasurement[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(bodyMeasurements).where(eq(bodyMeasurements.clientId, clientId)).orderBy(desc(bodyMeasurements.date));
}

export async function getPersonalRecordsByClientId(clientId: number): Promise<PersonalRecord[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(personalRecords).where(eq(personalRecords.clientId, clientId)).orderBy(personalRecords.exerciseName);
}

// Dashboard statistics
export async function getClientDashboardStats(clientId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const totalWorkouts = await db
    .select({ count: sql<number>`count(*)` })
    .from(workouts)
    .where(eq(workouts.clientId, clientId));
  
  const totalVolume = await db
    .select({ sum: sql<number>`sum(${workouts.totalVolume})` })
    .from(workouts)
    .where(eq(workouts.clientId, clientId));
  
  const totalDuration = await db
    .select({ sum: sql<number>`sum(${workouts.duration})` })
    .from(workouts)
    .where(eq(workouts.clientId, clientId));
  
  return {
    totalWorkouts: totalWorkouts[0]?.count || 0,
    totalVolume: totalVolume[0]?.sum || 0,
    totalDuration: totalDuration[0]?.sum || 0,
  };
}

export async function getCommentsByWorkoutId(workoutId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select({
      id: comments.id,
      workoutId: comments.workoutId,
      authorId: comments.authorId,
      content: comments.content,
      createdAt: comments.createdAt,
      author: users,
    })
    .from(comments)
    .leftJoin(users, eq(comments.authorId, users.id))
    .where(eq(comments.workoutId, workoutId))
    .orderBy(desc(comments.createdAt));
}


// Client invitations
export async function createInvitation(invitation: InsertClientInvitation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(clientInvitations).values(invitation);
  return result;
}

export async function getInvitationByCode(code: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(clientInvitations)
    .where(eq(clientInvitations.inviteCode, code))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updateInvitationStatus(id: number, status: "pending" | "accepted" | "expired") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(clientInvitations)
    .set({ status })
    .where(eq(clientInvitations.id, id));
}

export async function getTrainerInvitations(trainerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(clientInvitations)
    .where(eq(clientInvitations.trainerId, trainerId))
    .orderBy(desc(clientInvitations.createdAt));
}

// Client-Trainer relationship
export async function assignClientToTrainer(clientId: number, trainerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(clientProfiles)
    .set({ trainerId })
    .where(eq(clientProfiles.id, clientId));
}

// Routine assignments
export async function assignRoutineToClient(routineId: number, clientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already assigned
  const existing = await db.select().from(routineAssignments)
    .where(and(
      eq(routineAssignments.clientId, clientId),
      eq(routineAssignments.isActive, true)
    ));
  
  // Deactivate previous assignments
  if (existing.length > 0) {
    await db.update(routineAssignments)
      .set({ isActive: false })
      .where(eq(routineAssignments.clientId, clientId));
  }
  
  // Create new assignment
  await db.insert(routineAssignments).values({
    routineId,
    clientId,
    isActive: true,
  });
}

export async function getClientActiveRoutine(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(routineAssignments)
    .where(and(
      eq(routineAssignments.clientId, clientId),
      eq(routineAssignments.isActive, true)
    ))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}



export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}



export async function createTrainerProfile(data: { userId: number; specialization: string; bio: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(trainerProfiles).values(data);
  const insertedId = Number(result[0].insertId);
  
  return await getTrainerProfileById(insertedId);
}




// Get all clients (for admin)
export async function getAllClients() {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return await db.select().from(clientProfiles);
  } catch (error) {
    console.error("[Database] Failed to get all clients:", error);
    return [];
  }
}




// Exercise videos queries
export async function getExerciseVideos(exerciseId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(exerciseVideos)
    .where(eq(exerciseVideos.exerciseId, exerciseId))
    .orderBy(exerciseVideos.orderIndex);
}

export async function addExerciseVideo(data: {
  exerciseId: number;
  videoUrl: string;
  title?: string;
  description?: string;
  platform?: string;
  orderIndex?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(exerciseVideos).values({
    exerciseId: data.exerciseId,
    videoUrl: data.videoUrl,
    title: data.title || null,
    description: data.description || null,
    platform: data.platform || null,
    orderIndex: data.orderIndex || 0,
  });
  
  const insertedId = Number(result[0].insertId);
  return await db.select().from(exerciseVideos).where(eq(exerciseVideos.id, insertedId)).limit(1).then(rows => rows[0]);
}

export async function updateExerciseVideo(id: number, data: {
  videoUrl?: string;
  title?: string;
  description?: string;
  platform?: string;
  orderIndex?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = {};
  if (data.videoUrl) updateData.videoUrl = data.videoUrl;
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.platform !== undefined) updateData.platform = data.platform;
  if (data.orderIndex !== undefined) updateData.orderIndex = data.orderIndex;
  
  await db.update(exerciseVideos).set(updateData).where(eq(exerciseVideos.id, id));
  
  return await db.select().from(exerciseVideos).where(eq(exerciseVideos.id, id)).limit(1).then(rows => rows[0]);
}

export async function deleteExerciseVideo(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(exerciseVideos).where(eq(exerciseVideos.id, id));
  return { success: true };
}


// ===== Password Reset Functions =====

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createPasswordReset(data: { email: string; token: string; expiresAt: Date }) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const { passwordResets } = await import('../drizzle/schema');
  
  await db.insert(passwordResets).values({
    email: data.email,
    token: data.token,
    expiresAt: data.expiresAt,
    used: false,
  });
}

export async function getPasswordResetByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { passwordResets } = await import('../drizzle/schema');
  
  const result = await db
    .select()
    .from(passwordResets)
    .where(eq(passwordResets.token, token))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function markPasswordResetAsUsed(token: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const { passwordResets } = await import('../drizzle/schema');
  
  await db
    .update(passwordResets)
    .set({ used: true })
    .where(eq(passwordResets.token, token));
}

export async function updateUserPassword(userId: number, hashedPassword: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  await db
    .update(users)
    .set({ password: hashedPassword })
    .where(eq(users.id, userId));
}

export async function createLocalUser(data: {
  email: string;
  password: string;
  name: string;
  role: 'client' | 'trainer' | 'admin';
}) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  // Generate a unique openId for local auth users
  const openId = `local_${nanoid(20)}`;
  
  const result = await db.insert(users).values({
    openId,
    email: data.email,
    password: data.password,
    name: data.name,
    role: data.role,
    loginMethod: 'local',
  });
  
  return result;
}
