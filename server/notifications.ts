import { notifyOwner } from "./_core/notification";
import * as db from "./db";

interface NotificationData {
  trainerId: number;
  clientName: string;
  title: string;
  message: string;
}

/**
 * Send notification to trainer about client activity
 */
export async function notifyTrainer(data: NotificationData) {
  const { trainerId, clientName, title, message } = data;

  // Get trainer user info
  const trainerProfile = await db.getTrainerProfileById(trainerId);
  if (!trainerProfile) {
    console.warn(`Trainer profile not found: ${trainerId}`);
    return false;
  }

  const trainerUser = await db.getUserById(trainerProfile.userId);
  if (!trainerUser) {
    console.warn(`Trainer user not found: ${trainerProfile.userId}`);
    return false;
  }

  // For now, we'll use the owner notification system
  // In production, you'd implement a proper notification system for all users
  const fullMessage = `[${trainerUser.name || 'Entrenador'}] ${clientName}: ${message}`;
  
  try {
    await notifyOwner({
      title,
      content: fullMessage,
    });
    return true;
  } catch (error) {
    console.error("Failed to send notification:", error);
    return false;
  }
}

/**
 * Notify trainer when client completes workout
 */
export async function notifyWorkoutCompleted(
  trainerId: number,
  clientName: string,
  workoutDetails: {
    totalExercises: number;
    totalVolume: number;
    duration: number;
  }
) {
  return notifyTrainer({
    trainerId,
    clientName,
    title: "🏋️ Entrenamiento Completado",
    message: `completó su entrenamiento: ${workoutDetails.totalExercises} ejercicios, ${workoutDetails.totalVolume.toLocaleString()} kg de volumen total en ${Math.round(workoutDetails.duration / 60)} minutos.`,
  });
}

/**
 * Notify trainer when client uploads progress photo
 */
export async function notifyPhotoUploaded(
  trainerId: number,
  clientName: string,
  photoDetails: {
    weight?: number;
    notes?: string;
  }
) {
  const weightInfo = photoDetails.weight ? ` (${photoDetails.weight} kg)` : '';
  const notesInfo = photoDetails.notes ? ` - "${photoDetails.notes}"` : '';
  
  return notifyTrainer({
    trainerId,
    clientName,
    title: "📸 Nueva Foto de Progreso",
    message: `subió una nueva foto de progreso${weightInfo}${notesInfo}`,
  });
}

/**
 * Notify trainer when client logs body measurements
 */
export async function notifyMeasurementLogged(
  trainerId: number,
  clientName: string,
  measurements: {
    weight?: number;
    waist?: number;
    chest?: number;
  }
) {
  const details: string[] = [];
  if (measurements.weight) details.push(`Peso: ${measurements.weight} kg`);
  if (measurements.waist) details.push(`Cintura: ${measurements.waist} cm`);
  if (measurements.chest) details.push(`Pecho: ${measurements.chest} cm`);
  
  return notifyTrainer({
    trainerId,
    clientName,
    title: "📏 Nuevas Medidas Registradas",
    message: `registró nuevas medidas corporales: ${details.join(', ')}`,
  });
}

/**
 * Notify trainer when client achieves new personal record
 */
export async function notifyPersonalRecord(
  trainerId: number,
  clientName: string,
  recordDetails: {
    exerciseName: string;
    weight: number;
    reps: number;
  }
) {
  return notifyTrainer({
    trainerId,
    clientName,
    title: "🏆 Nuevo Récord Personal",
    message: `alcanzó un nuevo récord en ${recordDetails.exerciseName}: ${recordDetails.weight} kg x ${recordDetails.reps} reps!`,
  });
}

