import { getDb } from "./db";
import { exercises } from "../drizzle/schema";

const seedExercises = [
  {
    name: "Peso muerto sumo landmine",
    muscleGroup: "Glúteo y femoral",
    category: "Pierna",
    videoUrl: "https://www.instagram.com/reel/C16psnvLgie/",
  },
  {
    name: "Step up en polea",
    muscleGroup: "Glúteo",
    category: "Pierna",
    videoUrl: "https://www.tiktok.com/@andrealopeezz/video/7444238881261767968",
  },
  {
    name: "Patada en polea",
    muscleGroup: "Glúteo",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/watch?v=vHY4JUtKiFc",
  },
  {
    name: "Sentadilla búlgara",
    muscleGroup: "Glúteo y cuádriceps",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/watch?v=2C-uNgKwPLE",
  },
  {
    name: "Hip thrust",
    muscleGroup: "Glúteo",
    category: "Pierna",
    videoUrl: "https://youtube.com/shorts/ee-YBNeKknU?si=DngrJ_WNa7XC0Xll",
  },
  {
    name: "Prensa inclinada",
    muscleGroup: "Cuádriceps",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/watch?v=IZxyjW7MPJQ",
  },
  {
    name: "Extensión de cuádriceps",
    muscleGroup: "Cuádriceps",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/watch?v=YyvSfVjQeL0",
  },
  {
    name: "Curl femoral",
    muscleGroup: "Femoral",
    category: "Pierna",
    videoUrl: "https://youtube.com/shorts/4F6DwcQsl00?si=w0gmCBvgWU6em5iv",
  },
  {
    name: "Aductores en máquina",
    muscleGroup: "Aductor",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/shorts/RAndbXOYYOM",
  },
  {
    name: "Peso muerto rumano con mancuernas",
    muscleGroup: "Glúteo y femoral",
    category: "Pierna",
    videoUrl: "https://youtube.com/shorts/SAdzug-v7D0?si=Vnpiv2MgdKA6FHm4",
  },
  {
    name: "Remo en polea baja sentado",
    muscleGroup: "Espalda",
    category: "Espalda",
    videoUrl: "https://www.youtube.com/watch?v=JtTusrYzAos",
  },
  {
    name: "Remo a 45° en banco inclinado",
    muscleGroup: "Hombro",
    category: "Hombro",
    videoUrl: "https://www.youtube.com/watch?v=6oYMY5QrWRw",
  },
  {
    name: "Remo en máquina agarre doble",
    muscleGroup: "Espalda",
    category: "Espalda",
    videoUrl: "https://www.youtube.com/shorts/u9cJhj_5P1U",
  },
  {
    name: "Elevaciones posteriores",
    muscleGroup: "Hombro y espalda",
    category: "Hombro",
    videoUrl: "https://www.youtube.com/shorts/qHLY0u89HXs",
  },
  {
    name: "Elevación lateral en cable",
    muscleGroup: "Hombro",
    category: "Hombro",
    videoUrl: "https://youtube.com/shorts/jktjmrPmOrs?si=UzI6Y5LZSqII0Qde",
  },
  {
    name: "Curl de bíceps en polea baja",
    muscleGroup: "Brazo",
    category: "Brazo",
    videoUrl: "https://www.youtube.com/shorts/_cgSSelhgF8",
  },
  {
    name: "Press militar con mancuernas",
    muscleGroup: "Hombro",
    category: "Hombro",
    videoUrl: "https://youtube.com/shorts/Bx3Wk-5HaRA?si=PURPpa6LOGhuM2i5",
  },
  {
    name: "Curl bayesian en polea doble",
    muscleGroup: "Brazo",
    category: "Brazo",
    videoUrl: "https://www.youtube.com/shorts/acwvCJL7g1M",
  },
  {
    name: "Extensión de tríceps con cuerda",
    muscleGroup: "Brazo",
    category: "Brazo",
    videoUrl: "https://www.youtube.com/shorts/QQA8YZ7zD04",
  },
  {
    name: "Press cerrado con barra recta",
    muscleGroup: "Brazo",
    category: "Brazo",
    videoUrl: "https://youtube.com/shorts/8_dr1_3B0LM?si=Xh7U0tKS9O8ZT5UI",
  },
  {
    name: "Buenos días en máquina Smith",
    muscleGroup: "Glúteo y femoral",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/shorts/RGZd_udGVeE",
  },
  {
    name: "Sentadilla sumo con mancuerna",
    muscleGroup: "Glúteo",
    category: "Pierna",
    videoUrl: "https://www.youtube.com/shorts/PFh39yoRSes",
  },
];

export async function seedDatabase() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    return;
  }

  try {
    console.log("Seeding exercises...");
    
    for (const exercise of seedExercises) {
      await db.insert(exercises).values(exercise);
    }
    
    console.log(`✓ Seeded ${seedExercises.length} exercises`);
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().then(() => {
    console.log("Seeding complete!");
    process.exit(0);
  });
}
