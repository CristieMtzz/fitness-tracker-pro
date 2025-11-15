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

  console.log("🔄 Iniciando proceso de seeding de usuarios...\n");

  const password = "password123";
  const hashedPassword = await bcrypt.hash(password, 10);

  const users = [
    // ADMINS (2)
    {
      email: "ecossolucionessustentables@gmail.com",
      name: "Eco Soluciones",
      role: "admin",
    },
    {
      email: "hanschristianricano@gmail.com",
      name: "Hans Christian Ricano",
      role: "admin",
    },
    // TRAINER (1)
    {
      email: "angiemtzz2208@gmail.com",
      name: "Angie Martinez",
      role: "trainer",
    },
    // CLIENTES (3)
    {
      email: "cristiemtzz@gmail.com",
      name: "Cristian Martinez",
      role: "client",
    },
    {
      email: "neriiichi07@gmail.com",
      name: "Neriiichi",
      role: "client",
    },
    {
      email: "zapatanavit@gmail.com",
      name: "Zapata Navit",
      role: "client",
    },
  ];

  let successCount = 0;
  let errorCount = 0;
  const createdUsers = [];

  console.log("📝 Agregando usuarios...\n");

  for (const user of users) {
    try {
      const openId = nanoid();
      
      // Insertar usuario
      await db.insert(schema.users).values({
        openId,
        email: user.email,
        password: hashedPassword,
        name: user.name,
        role: user.role,
        loginMethod: "email",
        lastSignedIn: new Date(),
      });

      // Obtener el usuario creado para obtener su ID
      const result = await db
        .select()
        .from(schema.users)
        .where(schema.users.email === user.email)
        .limit(1);

      if (result.length > 0) {
        const userId = result[0].id;
        createdUsers.push({ ...user, userId });

        // Crear perfil según el rol
        try {
          if (user.role === "trainer") {
            // Verificar si ya existe
            const existingTrainer = await db
              .select()
              .from(schema.trainerProfiles)
              .where(schema.trainerProfiles.userId === userId)
              .limit(1);
            
            if (existingTrainer.length === 0) {
              await db.insert(schema.trainerProfiles).values({
                userId,
                specialization: "Entrenador Personal",
                bio: `Entrenador profesional - ${user.name}`,
              });
            }
            console.log(`✅ Entrenador creado: ${user.email}`);
          } else if (user.role === "client") {
            // Verificar si ya existe
            const existingClient = await db
              .select()
              .from(schema.clientProfiles)
              .where(schema.clientProfiles.userId === userId)
              .limit(1);
            
            if (existingClient.length === 0) {
              await db.insert(schema.clientProfiles).values({
                userId,
                trainerId: null,
                startWeight: 0,
                currentWeight: 0,
                height: 0,
              });
            }
            console.log(`✅ Cliente creado: ${user.email}`);
          } else if (user.role === "admin") {
            console.log(`✅ Admin creado: ${user.email}`);
          }
        } catch (profileError) {
          console.log(`⚠️  Perfil ya existe para: ${user.email}`);
        }

        successCount++;
      }
    } catch (error) {
      console.error(`❌ Error al crear ${user.email}: ${error.message}`);
      errorCount++;
    }
  }

  console.log(`\n✨ Proceso completado!\n`);
  console.log(`📊 Resumen:`);
  console.log(`   • Usuarios creados: ${successCount}/${users.length}`);
  if (errorCount > 0) {
    console.log(`   • Errores: ${errorCount}`);
  }

  console.log(`\n👥 Usuarios agregados:`);
  console.log(`\n   ADMINS (2):`);
  console.log(`   • ecossolucionessustentables@gmail.com`);
  console.log(`   • hanschristianricano@gmail.com`);
  console.log(`\n   ENTRENADOR (1):`);
  console.log(`   • angiemtzz2208@gmail.com`);
  console.log(`\n   CLIENTES (3):`);
  console.log(`   • cristiemtzz@gmail.com`);
  console.log(`   • neriiichi07@gmail.com`);
  console.log(`   • zapatanavit@gmail.com`);
  console.log(`\n   Contraseña para todos: password123\n`);

  await connection.end();
}

main().catch(console.error);
