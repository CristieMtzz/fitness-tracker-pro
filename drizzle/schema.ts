import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, float } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extended with role-based access for clients, trainers, and admins.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  password: varchar("password", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["client", "trainer", "admin"]).default("client").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Client invitations sent by trainers
 */
export const clientInvitations = mysqlTable("client_invitations", {
  id: int("id").autoincrement().primaryKey(),
  trainerId: int("trainerId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  inviteCode: varchar("inviteCode", { length: 64 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "accepted", "expired"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type ClientInvitation = typeof clientInvitations.$inferSelect;
export type InsertClientInvitation = typeof clientInvitations.$inferInsert;

/**
 * Client profile - extends user with fitness-specific information
 */
export const clientProfiles = mysqlTable("client_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  trainerId: int("trainerId"),
  birthDate: timestamp("birthDate"),
  phone: varchar("phone", { length: 20 }),
  goals: text("goals"),
  startWeight: float("startWeight"),
  currentWeight: float("currentWeight"),
  height: float("height"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ClientProfile = typeof clientProfiles.$inferSelect;
export type InsertClientProfile = typeof clientProfiles.$inferInsert;

/**
 * Trainer profile - extends user with trainer-specific information
 */
export const trainerProfiles = mysqlTable("trainer_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  specialization: text("specialization"),
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrainerProfile = typeof trainerProfiles.$inferSelect;
export type InsertTrainerProfile = typeof trainerProfiles.$inferInsert;

/**
 * Exercise library - catalog of all available exercises
 */
export const exercises = mysqlTable("exercises", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  muscleGroup: varchar("muscleGroup", { length: 100 }).notNull(),
  videoUrl: text("videoUrl"),
  description: text("description"),
  createdBy: int("createdBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = typeof exercises.$inferInsert;

/**
 * Routine - workout program created by trainer
 */
export const routines = mysqlTable("routines", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  trainerId: int("trainerId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Routine = typeof routines.$inferSelect;
export type InsertRoutine = typeof routines.$inferInsert;

/**
 * Routine day - individual day within a routine (e.g., "Day 1 - Glutes and Hamstrings")
 */
export const routineDays = mysqlTable("routine_days", {
  id: int("id").autoincrement().primaryKey(),
  routineId: int("routineId").notNull(),
  dayNumber: int("dayNumber").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RoutineDay = typeof routineDays.$inferSelect;
export type InsertRoutineDay = typeof routineDays.$inferInsert;

/**
 * Routine day exercise - exercises assigned to a specific routine day
 */
export const routineDayExercises = mysqlTable("routine_day_exercises", {
  id: int("id").autoincrement().primaryKey(),
  routineDayId: int("routineDayId").notNull(),
  exerciseId: int("exerciseId").notNull(),
  orderIndex: int("orderIndex").notNull(),
  sets: int("sets").notNull(),
  suggestedReps: varchar("suggestedReps", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RoutineDayExercise = typeof routineDayExercises.$inferSelect;
export type InsertRoutineDayExercise = typeof routineDayExercises.$inferInsert;

/**
 * Routine assignment - assigns a routine to a client
 */
export const routineAssignments = mysqlTable("routine_assignments", {
  id: int("id").autoincrement().primaryKey(),
  routineId: int("routineId").notNull(),
  clientId: int("clientId").notNull(),
  startDate: timestamp("startDate").defaultNow().notNull(),
  endDate: timestamp("endDate"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RoutineAssignment = typeof routineAssignments.$inferSelect;
export type InsertRoutineAssignment = typeof routineAssignments.$inferInsert;

/**
 * Workout - a completed training session
 */
export const workouts = mysqlTable("workouts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  clientId: int("clientId").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  dayName: varchar("dayName", { length: 255 }),
  notes: text("notes"),
  totalVolume: float("totalVolume").default(0),
  duration: int("duration"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = typeof workouts.$inferInsert;

/**
 * Workout exercise - an exercise performed in a workout
 */
export const workoutExercises = mysqlTable("workout_exercises", {
  id: int("id").autoincrement().primaryKey(),
  workoutId: int("workoutId").notNull(),
  exerciseId: int("exerciseId").notNull(),
  orderIndex: int("orderIndex").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WorkoutExercise = typeof workoutExercises.$inferSelect;
export type InsertWorkoutExercise = typeof workoutExercises.$inferInsert;

/**
 * Workout set - individual set within a workout exercise
 */
export const workoutSets = mysqlTable("workout_sets", {
  id: int("id").autoincrement().primaryKey(),
  workoutExerciseId: int("workoutExerciseId").notNull(),
  setNumber: int("setNumber").notNull(),
  weight: float("weight").notNull(),
  reps: int("reps").notNull(),
  rpe: float("rpe"),
  notes: text("notes"),
  volume: float("volume").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WorkoutSet = typeof workoutSets.$inferSelect;
export type InsertWorkoutSet = typeof workoutSets.$inferInsert;

/**
 * Comment - trainer feedback on workouts
 */
export const comments = mysqlTable("comments", {
  id: int("id").autoincrement().primaryKey(),
  workoutId: int("workoutId").notNull(),
  authorId: int("authorId").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

/**
 * Progress photo - before/after photos for tracking visual progress
 */
export const progressPhotos = mysqlTable("progress_photos", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  notes: text("notes"),
  weight: float("weight"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProgressPhoto = typeof progressPhotos.$inferSelect;
export type InsertProgressPhoto = typeof progressPhotos.$inferInsert;

/**
 * Body measurement - tracking body measurements over time
 */
export const bodyMeasurements = mysqlTable("body_measurements", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  weight: float("weight"),
  waist: float("waist"),
  hips: float("hips"),
  chest: float("chest"),
  arms: float("arms"),
  thighs: float("thighs"),
  bodyFat: float("bodyFat"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BodyMeasurement = typeof bodyMeasurements.$inferSelect;
export type InsertBodyMeasurement = typeof bodyMeasurements.$inferInsert;

/**
 * Personal record - best performance for each exercise
 */
export const personalRecords = mysqlTable("personal_records", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(),
  exerciseName: varchar("exerciseName", { length: 255 }).notNull(),
  weight: float("weight").notNull(),
  reps: int("reps").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PersonalRecord = typeof personalRecords.$inferSelect;
export type InsertPersonalRecord = typeof personalRecords.$inferInsert;

/**
 * Exercise videos - multiple videos per exercise for better learning
 */
export const exerciseVideos = mysqlTable("exercise_videos", {
  id: int("id").autoincrement().primaryKey(),
  exerciseId: int("exerciseId").notNull(),
  videoUrl: text("videoUrl").notNull(),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  platform: varchar("platform", { length: 50 }), // youtube, vimeo, tiktok, instagram
  orderIndex: int("orderIndex").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ExerciseVideo = typeof exerciseVideos.$inferSelect;
export type InsertExerciseVideo = typeof exerciseVideos.$inferInsert;

/**
 * Password reset tokens - for password recovery flow
 */
export const passwordResets = mysqlTable("password_resets", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PasswordReset = typeof passwordResets.$inferSelect;
export type InsertPasswordReset = typeof passwordResets.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  clientProfile: one(clientProfiles, {
    fields: [users.id],
    references: [clientProfiles.userId],
  }),
  trainerProfile: one(trainerProfiles, {
    fields: [users.id],
    references: [trainerProfiles.userId],
  }),
  workouts: many(workouts),
  comments: many(comments),
}));

export const clientProfilesRelations = relations(clientProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [clientProfiles.userId],
    references: [users.id],
  }),
  trainer: one(trainerProfiles, {
    fields: [clientProfiles.trainerId],
    references: [trainerProfiles.id],
  }),
  routineAssignments: many(routineAssignments),
  workouts: many(workouts),
  progressPhotos: many(progressPhotos),
  bodyMeasurements: many(bodyMeasurements),
  personalRecords: many(personalRecords),
}));

export const trainerProfilesRelations = relations(trainerProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [trainerProfiles.userId],
    references: [users.id],
  }),
  clients: many(clientProfiles),
  routines: many(routines),
}));

export const routinesRelations = relations(routines, ({ one, many }) => ({
  trainer: one(trainerProfiles, {
    fields: [routines.trainerId],
    references: [trainerProfiles.id],
  }),
  days: many(routineDays),
  assignments: many(routineAssignments),
}));

export const routineDaysRelations = relations(routineDays, ({ one, many }) => ({
  routine: one(routines, {
    fields: [routineDays.routineId],
    references: [routines.id],
  }),
  exercises: many(routineDayExercises),
}));

export const routineDayExercisesRelations = relations(routineDayExercises, ({ one }) => ({
  routineDay: one(routineDays, {
    fields: [routineDayExercises.routineDayId],
    references: [routineDays.id],
  }),
  exercise: one(exercises, {
    fields: [routineDayExercises.exerciseId],
    references: [exercises.id],
  }),
}));

export const workoutsRelations = relations(workouts, ({ one, many }) => ({
  user: one(users, {
    fields: [workouts.userId],
    references: [users.id],
  }),
  client: one(clientProfiles, {
    fields: [workouts.clientId],
    references: [clientProfiles.id],
  }),
  exercises: many(workoutExercises),
  comments: many(comments),
}));

export const workoutExercisesRelations = relations(workoutExercises, ({ one, many }) => ({
  workout: one(workouts, {
    fields: [workoutExercises.workoutId],
    references: [workouts.id],
  }),
  exercise: one(exercises, {
    fields: [workoutExercises.exerciseId],
    references: [exercises.id],
  }),
  sets: many(workoutSets),
}));

export const workoutSetsRelations = relations(workoutSets, ({ one }) => ({
  workoutExercise: one(workoutExercises, {
    fields: [workoutSets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  workout: one(workouts, {
    fields: [comments.workoutId],
    references: [workouts.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
}));

export const progressPhotosRelations = relations(progressPhotos, ({ one }) => ({
  client: one(clientProfiles, {
    fields: [progressPhotos.clientId],
    references: [clientProfiles.id],
  }),
}));

export const bodyMeasurementsRelations = relations(bodyMeasurements, ({ one }) => ({
  client: one(clientProfiles, {
    fields: [bodyMeasurements.clientId],
    references: [clientProfiles.id],
  }),
}));

export const personalRecordsRelations = relations(personalRecords, ({ one }) => ({
  client: one(clientProfiles, {
    fields: [personalRecords.clientId],
    references: [clientProfiles.id],
  }),
}));

