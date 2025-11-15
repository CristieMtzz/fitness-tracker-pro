import { drizzle } from 'drizzle-orm/mysql2';
import { users, clientProfiles } from './drizzle/schema.js';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';

const db = drizzle(process.env.DATABASE_URL);

async function addNewClient() {
  try {
    console.log('🔄 Agregando nuevo cliente...');
    
    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Generate unique openId
    const openId = `local_${nanoid(20)}`;
    
    // Create user
    const [userResult] = await db.insert(users).values({
      openId,
      email: 'neriiichi07@gmail.com',
      password: hashedPassword,
      name: 'Neriiichi',
      role: 'client',
      loginMethod: 'local',
    });
    
    const userId = userResult.insertId;
    
    // El perfil de cliente se creará automáticamente al primer login
    
    console.log('✅ Cliente agregado exitosamente:');
    console.log('   Email: neriiichi07@gmail.com');
    console.log('   Contraseña temporal: password123');
    console.log('   Rol: Cliente');
    console.log('\n⚠️  IMPORTANTE: El cliente debe cambiar su contraseña después del primer login');
    
  } catch (error) {
    console.error('❌ Error al agregar cliente:', error);
    throw error;
  }
}

addNewClient()
  .then(() => {
    console.log('\n✨ Proceso completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Error fatal:', error);
    process.exit(1);
  });
