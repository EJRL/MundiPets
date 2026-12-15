
import {
  Injectable,
  Inject,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import type {
  Pool,
  PoolConnection,
  RowDataPacket,
} from 'mysql2/promise';

import * as bcrypt from 'bcrypt';
import { MYSQL_POOL } from '../database/database.module';

interface Usuario extends RowDataPacket {
  id: number;
  nombre: string;
  email: string;
  password_hash: string;
  rol: 'Administrador' | 'Trabajador' | 'Cliente';
  trabajador_id: number | null;
  cliente_id: number | null;
  estado: 'Activo' | 'Inactivo';
  intentos_fallidos: number;
  bloqueado_hasta: Date | null;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
  ) {}

  async iniciarSesion(email: string, password: string) {
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      throw new BadRequestException(
        'Debes ingresar correo y contraseña.',
      );
    }

    const conexion: PoolConnection = await this.db.getConnection();

    try {
      await conexion.beginTransaction();

      const [usuarios] = await conexion.query<Usuario[]>(
        `SELECT id, nombre, email, password_hash, rol,
                trabajador_id, cliente_id, estado,
                intentos_fallidos, bloqueado_hasta
         FROM usuarios
         WHERE email = ?
         LIMIT 1
         FOR UPDATE`,
        [email.trim()],
      );

      const usuario = usuarios[0];

      if (!usuario || usuario.estado !== 'Activo') {
        await conexion.commit();

        throw new UnauthorizedException(
          'Correo o contraseña incorrectos.',
        );
      }

      // Comprobar bloqueo temporal
      if (usuario.bloqueado_hasta) {
        const ahora = new Date(usuario.bloqueado_hasta).getTime();

        if (ahora > Date.now()) {
          const minutos = Math.ceil(
            (ahora - Date.now()) / 60000,
          );

          await conexion.commit();

          throw new UnauthorizedException(
            `Cuenta bloqueada. Intenta nuevamente en ${minutos} minuto(s).`,
          );
        }

        // El bloqueo ya venció
        await conexion.execute(
          `UPDATE usuarios
           SET intentos_fallidos = 0,
               bloqueado_hasta = NULL
           WHERE id = ?`,
          [usuario.id],
        );

        usuario.intentos_fallidos = 0;
      }

      const passwordValida = await bcrypt.compare(
        password,
        usuario.password_hash,
      );

      if (!passwordValida) {
        const nuevosIntentos =
          Number(usuario.intentos_fallidos) + 1;

        if (nuevosIntentos >= 3) {
          await conexion.execute(
            `UPDATE usuarios
             SET intentos_fallidos = 3,
                 bloqueado_hasta = DATE_ADD(NOW(), INTERVAL 5 MINUTE)
             WHERE id = ?`,
            [usuario.id],
          );

          await conexion.commit();

          throw new UnauthorizedException(
            'Demasiados intentos. Tu cuenta ha sido bloqueada durante 5 minutos.',
          );
        }

        await conexion.execute(
          `UPDATE usuarios
           SET intentos_fallidos = ?
           WHERE id = ?`,
          [nuevosIntentos, usuario.id],
        );

        await conexion.commit();

        throw new UnauthorizedException(
          `Correo o contraseña incorrectos. Intento ${nuevosIntentos} de 3.`,
        );
      }

      // Inicio correcto: reiniciar intentos
      await conexion.execute(
        `UPDATE usuarios
         SET intentos_fallidos = 0,
             bloqueado_hasta = NULL
         WHERE id = ?`,
        [usuario.id],
      );

      await conexion.commit();

      return {
        mensaje: 'Inicio de sesión correcto.',
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
          trabajador_id: usuario.trabajador_id,
          cliente_id: usuario.cliente_id,
        },
      };

    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }
}
