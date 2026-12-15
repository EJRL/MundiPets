
require('dotenv/config');

const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const readline = require('readline');

async function crearAdministrador() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const preguntar = (texto) =>
    new Promise((resolve) => rl.question(texto, resolve));

  let conexion;

  try {
    const nombre = 'Admin';
    const email = 'admin@gmail.com';

    const password = await preguntar('Escribe tu contraseña para Admin: ');

    if (password.length < 8) {
      console.log('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    conexion = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'mundipets',
    });

    const [existentes] = await conexion.execute(
      'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
      [email],
    );

    if (existentes.length > 0) {
      console.log('Ya existe una cuenta con ese correo.');
      return;
    }

    const [administradores] = await conexion.execute(
      "SELECT id FROM usuarios WHERE rol = 'Administrador' LIMIT 1",
    );

    if (administradores.length > 0) {
      console.log('Ya existe un administrador. No se creó otra cuenta.');
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await conexion.execute(
      `INSERT INTO usuarios
       (nombre, email, password_hash, rol, estado)
       VALUES (?, ?, ?, 'Administrador', 'Activo')`,
      [nombre, email, passwordHash],
    );

    console.log('Administrador creado correctamente.');
    console.log('Correo: admin@gmail.com');
    console.log('Rol: Administrador');
  } catch (error) {
    console.error('Error al crear el administrador:', error.message);
  } finally {
    rl.close();

    if (conexion) {
      await conexion.end();
    }
  }
}

crearAdministrador();