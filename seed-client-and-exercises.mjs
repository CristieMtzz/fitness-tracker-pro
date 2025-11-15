import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import * as schema from "./drizzle/schema.ts";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

async function main() {
  const connection = await mysql.createConnection(DATABASE_URL);
  const db = drizzle(connection, { schema, mode: 'default' });

  console.log("🔄 Iniciando proceso de seeding...\n");

  // 1. Agregar nuevo cliente
  console.log("📝 Agregando nuevo cliente...");
  const email = "neriiichi07@gmail.com";
  const password = "password123";
  const hashedPassword = await bcrypt.hash(password, 10);
  const openId = nanoid();

  try {
    await db.insert(schema.users).values({
      openId,
      email,
      password: hashedPassword,
      name: "Neriiichi",
      role: "client",
      loginMethod: "email",
      lastSignedIn: new Date(),
    });
    console.log(`✅ Cliente creado: ${email}\n`);
  } catch (error) {
    console.error(`❌ Error al crear cliente: ${error.message}\n`);
  }

  // 2. Cargar 161 ejercicios
  console.log("💪 Cargando 161 ejercicios...");
  
  const exercises = [
    // PECHO (20)
    { name: "Press de Banca", muscleGroup: "Pecho" },
    { name: "Press Inclinado", muscleGroup: "Pecho" },
    { name: "Press Declinado", muscleGroup: "Pecho" },
    { name: "Aperturas con Mancuernas", muscleGroup: "Pecho" },
    { name: "Aperturas Inclinadas", muscleGroup: "Pecho" },
    { name: "Fondos en Paralelas", muscleGroup: "Pecho" },
    { name: "Press en Máquina", muscleGroup: "Pecho" },
    { name: "Cruces en Polea", muscleGroup: "Pecho" },
    { name: "Flexiones", muscleGroup: "Pecho" },
    { name: "Flexiones Inclinadas", muscleGroup: "Pecho" },
    { name: "Press Smith", muscleGroup: "Pecho" },
    { name: "Aperturas en Máquina", muscleGroup: "Pecho" },
    { name: "Press con Barra Hexagonal", muscleGroup: "Pecho" },
    { name: "Flexiones con Peso", muscleGroup: "Pecho" },
    { name: "Aperturas Declinadas", muscleGroup: "Pecho" },
    { name: "Press Suizo", muscleGroup: "Pecho" },
    { name: "Cruces Bajos en Polea", muscleGroup: "Pecho" },
    { name: "Máquina Pec Deck", muscleGroup: "Pecho" },
    { name: "Press Landmine", muscleGroup: "Pecho" },
    { name: "Flexiones Diamante", muscleGroup: "Pecho" },

    // ESPALDA (25)
    { name: "Dominadas", muscleGroup: "Espalda" },
    { name: "Dominadas Agarre Ancho", muscleGroup: "Espalda" },
    { name: "Dominadas Agarre Cerrado", muscleGroup: "Espalda" },
    { name: "Jalón Frontal", muscleGroup: "Espalda" },
    { name: "Jalón Agarre Cerrado", muscleGroup: "Espalda" },
    { name: "Jalón Agarre Ancho", muscleGroup: "Espalda" },
    { name: "Remo Barra", muscleGroup: "Espalda" },
    { name: "Remo Mancuerna", muscleGroup: "Espalda" },
    { name: "Remo Máquina", muscleGroup: "Espalda" },
    { name: "Remo Pendiente", muscleGroup: "Espalda" },
    { name: "Remo en T", muscleGroup: "Espalda" },
    { name: "Remo Polea Baja", muscleGroup: "Espalda" },
    { name: "Remo Polea Alta", muscleGroup: "Espalda" },
    { name: "Peso Muerto", muscleGroup: "Espalda" },
    { name: "Peso Muerto Rumano", muscleGroup: "Espalda" },
    { name: "Peso Muerto Sumo", muscleGroup: "Espalda" },
    { name: "Hiperextensiones", muscleGroup: "Espalda" },
    { name: "Hiperextensiones con Peso", muscleGroup: "Espalda" },
    { name: "Jalón Polea Alta", muscleGroup: "Espalda" },
    { name: "Remo Invertido", muscleGroup: "Espalda" },
    { name: "Dominadas Asistidas", muscleGroup: "Espalda" },
    { name: "Remo Landmine", muscleGroup: "Espalda" },
    { name: "Remo Seal", muscleGroup: "Espalda" },
    { name: "Jalón Agarre Neutro", muscleGroup: "Espalda" },
    { name: "Remo Polea Cruzada", muscleGroup: "Espalda" },

    // HOMBROS (20)
    { name: "Press Militar", muscleGroup: "Hombros" },
    { name: "Press Mancuerna", muscleGroup: "Hombros" },
    { name: "Press Arnold", muscleGroup: "Hombros" },
    { name: "Elevaciones Laterales", muscleGroup: "Hombros" },
    { name: "Elevaciones Frontales", muscleGroup: "Hombros" },
    { name: "Pájaros Invertidos", muscleGroup: "Hombros" },
    { name: "Elevaciones Traseras Máquina", muscleGroup: "Hombros" },
    { name: "Encorvamientos", muscleGroup: "Hombros" },
    { name: "Encorvamientos Barra", muscleGroup: "Hombros" },
    { name: "Encorvamientos Mancuerna", muscleGroup: "Hombros" },
    { name: "Press en Máquina", muscleGroup: "Hombros" },
    { name: "Elevaciones Laterales Máquina", muscleGroup: "Hombros" },
    { name: "Elevaciones Frontales Polea", muscleGroup: "Hombros" },
    { name: "Elevaciones Laterales Polea", muscleGroup: "Hombros" },
    { name: "Encorvamientos Polea", muscleGroup: "Hombros" },
    { name: "Press Pike", muscleGroup: "Hombros" },
    { name: "Elevaciones Laterales Inclinadas", muscleGroup: "Hombros" },
    { name: "Press Landmine Hombro", muscleGroup: "Hombros" },
    { name: "Elevaciones Frontales Cruzadas", muscleGroup: "Hombros" },
    { name: "Encorvamientos Inversos", muscleGroup: "Hombros" },

    // BRAZOS (25)
    { name: "Curl Barra", muscleGroup: "Brazos" },
    { name: "Curl Mancuerna", muscleGroup: "Brazos" },
    { name: "Curl Martillo", muscleGroup: "Brazos" },
    { name: "Curl Polea", muscleGroup: "Brazos" },
    { name: "Curl Máquina", muscleGroup: "Brazos" },
    { name: "Curl Inclinado", muscleGroup: "Brazos" },
    { name: "Curl Scott", muscleGroup: "Brazos" },
    { name: "Curl Concentrado", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Barra", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Mancuerna", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Polea", muscleGroup: "Brazos" },
    { name: "Fondos Triceps", muscleGroup: "Brazos" },
    { name: "Fondos Triceps Asistidos", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Máquina", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Francesa", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Polea Alta", muscleGroup: "Brazos" },
    { name: "Curl Barra Cerrado", muscleGroup: "Brazos" },
    { name: "Curl Barra Abierto", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Cuerda", muscleGroup: "Brazos" },
    { name: "Curl Polea Baja", muscleGroup: "Brazos" },
    { name: "Curl Polea Alta", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Mancuerna Acostado", muscleGroup: "Brazos" },
    { name: "Curl Inverso", muscleGroup: "Brazos" },
    { name: "Extensión Triceps Landmine", muscleGroup: "Brazos" },
    { name: "Curl Araña", muscleGroup: "Brazos" },

    // ANTEBRAZOS (10)
    { name: "Curl de Muñeca", muscleGroup: "Antebrazos" },
    { name: "Extensión de Muñeca", muscleGroup: "Antebrazos" },
    { name: "Curl Inverso de Muñeca", muscleGroup: "Antebrazos" },
    { name: "Rotación de Muñeca", muscleGroup: "Antebrazos" },
    { name: "Curl Muñeca Polea", muscleGroup: "Antebrazos" },
    { name: "Extensión Muñeca Polea", muscleGroup: "Antebrazos" },
    { name: "Curl Muñeca Mancuerna", muscleGroup: "Antebrazos" },
    { name: "Extensión Muñeca Mancuerna", muscleGroup: "Antebrazos" },
    { name: "Agarre Barra", muscleGroup: "Antebrazos" },
    { name: "Flexión de Dedos", muscleGroup: "Antebrazos" },

    // ABDOMINALES (15)
    { name: "Abdominales Crunch", muscleGroup: "Abdominales" },
    { name: "Abdominales Máquina", muscleGroup: "Abdominales" },
    { name: "Abdominales Polea", muscleGroup: "Abdominales" },
    { name: "Abdominales Banco Inclinado", muscleGroup: "Abdominales" },
    { name: "Abdominales Colgante", muscleGroup: "Abdominales" },
    { name: "Abdominales Colgante Rodillas", muscleGroup: "Abdominales" },
    { name: "Abdominales Polea Baja", muscleGroup: "Abdominales" },
    { name: "Abdominales Piso", muscleGroup: "Abdominales" },
    { name: "Abdominales Declinado", muscleGroup: "Abdominales" },
    { name: "Abdominales Cuerda", muscleGroup: "Abdominales" },
    { name: "Plancha", muscleGroup: "Abdominales" },
    { name: "Plancha Lateral", muscleGroup: "Abdominales" },
    { name: "Rotaciones Abdominales", muscleGroup: "Abdominales" },
    { name: "Abdominales Inversos", muscleGroup: "Abdominales" },
    { name: "Abdominales Piso Pies Elevados", muscleGroup: "Abdominales" },

    // PIERNAS - CUÁDRICEPS (20)
    { name: "Sentadilla", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Frontal", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Hack", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Smith", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Búlgara", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Goblet", muscleGroup: "Cuádriceps" },
    { name: "Prensa de Piernas", muscleGroup: "Cuádriceps" },
    { name: "Extensión Cuádriceps Máquina", muscleGroup: "Cuádriceps" },
    { name: "Extensión Cuádriceps Polea", muscleGroup: "Cuádriceps" },
    { name: "Estocadas", muscleGroup: "Cuádriceps" },
    { name: "Estocadas Mancuerna", muscleGroup: "Cuádriceps" },
    { name: "Estocadas Barra", muscleGroup: "Cuádriceps" },
    { name: "Estocadas Caminando", muscleGroup: "Cuádriceps" },
    { name: "Estocadas Inversas", muscleGroup: "Cuádriceps" },
    { name: "Leg Press Horizontal", muscleGroup: "Cuádriceps" },
    { name: "Leg Press 45 Grados", muscleGroup: "Cuádriceps" },
    { name: "Zancadas", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Sissy", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Sumo", muscleGroup: "Cuádriceps" },
    { name: "Sentadilla Pendiente", muscleGroup: "Cuádriceps" },

    // PIERNAS - ISQUIOTIBIALES (15)
    { name: "Peso Muerto Pierna Recta", muscleGroup: "Isquiotibiales" },
    { name: "Peso Muerto Pierna Recta Mancuerna", muscleGroup: "Isquiotibiales" },
    { name: "Curl Isquiotibial Máquina", muscleGroup: "Isquiotibiales" },
    { name: "Curl Isquiotibial Polea", muscleGroup: "Isquiotibiales" },
    { name: "Curl Isquiotibial Acostado", muscleGroup: "Isquiotibiales" },
    { name: "Curl Isquiotibial Sentado", muscleGroup: "Isquiotibiales" },
    { name: "Curl Isquiotibial de Pie", muscleGroup: "Isquiotibiales" },
    { name: "Peso Muerto Rumano Mancuerna", muscleGroup: "Isquiotibiales" },
    { name: "Peso Muerto Rumano Barra", muscleGroup: "Isquiotibiales" },
    { name: "Peso Muerto Rumano Smith", muscleGroup: "Isquiotibiales" },
    { name: "Hiperextensión Isquiotibial", muscleGroup: "Isquiotibiales" },
    { name: "Buenos Días", muscleGroup: "Isquiotibiales" },
    { name: "Curl Nórdico", muscleGroup: "Isquiotibiales" },
    { name: "Curl Isquiotibial Polea Baja", muscleGroup: "Isquiotibiales" },
    { name: "Peso Muerto Pierna Recta Polea", muscleGroup: "Isquiotibiales" },

    // PIERNAS - GLÚTEOS (15)
    { name: "Hip Thrust", muscleGroup: "Glúteos" },
    { name: "Hip Thrust Máquina", muscleGroup: "Glúteos" },
    { name: "Hip Thrust Mancuerna", muscleGroup: "Glúteos" },
    { name: "Peso Muerto Sumo", muscleGroup: "Glúteos" },
    { name: "Abducción Glúteos Máquina", muscleGroup: "Glúteos" },
    { name: "Abducción Glúteos Polea", muscleGroup: "Glúteos" },
    { name: "Patada Glúteos Máquina", muscleGroup: "Glúteos" },
    { name: "Patada Glúteos Polea", muscleGroup: "Glúteos" },
    { name: "Patada Glúteos Mancuerna", muscleGroup: "Glúteos" },
    { name: "Sentadilla Búlgara Glúteos", muscleGroup: "Glúteos" },
    { name: "Prensa de Piernas Glúteos", muscleGroup: "Glúteos" },
    { name: "Peso Muerto Pierna Recta Glúteos", muscleGroup: "Glúteos" },
    { name: "Puente Glúteos", muscleGroup: "Glúteos" },
    { name: "Puente Glúteos Mancuerna", muscleGroup: "Glúteos" },
    { name: "Abducción Glúteos de Pie", muscleGroup: "Glúteos" },

    // PIERNAS - PANTORRILLAS (10)
    { name: "Elevación Pantorrilla de Pie", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Máquina", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Polea", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Sentado", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Mancuerna", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Barra", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Smith", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Prensa", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Pendiente", muscleGroup: "Pantorrillas" },
    { name: "Elevación Pantorrilla Escalera", muscleGroup: "Pantorrillas" },

    // CARDIO Y FUNCIONALES (11)
    { name: "Burpees", muscleGroup: "Cardio" },
    { name: "Saltos en Caja", muscleGroup: "Cardio" },
    { name: "Cuerda para Saltar", muscleGroup: "Cardio" },
    { name: "Corrida en Cinta", muscleGroup: "Cardio" },
    { name: "Bicicleta Estática", muscleGroup: "Cardio" },
    { name: "Elíptica", muscleGroup: "Cardio" },
    { name: "Remo Máquina", muscleGroup: "Cardio" },
    { name: "Battle Ropes", muscleGroup: "Cardio" },
    { name: "Kettlebell Swing", muscleGroup: "Cardio" },
    { name: "Farmer Carry", muscleGroup: "Cardio" },
    { name: "Arrastres de Trineo", muscleGroup: "Cardio" },
  ];

  let successCount = 0;
  let errorCount = 0;

  for (const exercise of exercises) {
    try {
      await db.insert(schema.exercises).values({
        name: exercise.name,
        muscleGroup: exercise.muscleGroup,
        description: `Ejercicio de ${exercise.muscleGroup}`,
      });
      successCount++;
    } catch (error) {
      console.error(`❌ Error al insertar ${exercise.name}: ${error.message}`);
      errorCount++;
    }
  }

  console.log(`\n✅ Ejercicios cargados exitosamente: ${successCount}/${exercises.length}`);
  if (errorCount > 0) {
    console.log(`⚠️  Errores: ${errorCount}`);
  }

  console.log("\n✨ Proceso completado!");
  console.log(`\n📊 Resumen:`);
  console.log(`   • Cliente nuevo: neriiichi07@gmail.com`);
  console.log(`   • Contraseña: password123`);
  console.log(`   • Ejercicios cargados: ${successCount}`);

  await connection.end();
}

main().catch(console.error);
