
import {
  Injectable,
  Inject,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

import type {
  Pool,
  PoolConnection,
  RowDataPacket,
} from 'mysql2/promise';

import * as bcrypt from 'bcrypt';
import {
  createHmac,
  randomInt,
  timingSafeEqual,
} from 'crypto';

import { MYSQL_POOL } from '../database/database.module';
import { EmailService } from './email.service';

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

interface CodigoRecuperacion extends RowDataPacket {
  id: number;
  usuario_id: number;
  codigo_hash: string;
  intentos: number;
}

interface DatosAcceso {
  ip: string;
  browser: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
    private readonly emailService: EmailService,
  ) {}

  // GENERAR HASH DEL CÓDIGO DE RECUPERACIÓN
  private generarHashCodigo(codigo: string): string {
    const secreto = process.env.RECOVERY_CODE_SECRET;

    if (!secreto) {
      throw new InternalServerErrorException(
        'No está configurada la seguridad de recuperación.',
      );
    }

    return createHmac('sha256', secreto)
      .update(codigo)
      .digest('hex');
  }

  // COMPARAR CÓDIGO CON SU HASH
  private compararCodigo(
    codigo: string,
    codigoHash: string,
  ): boolean {
    const hashRecibido = this.generarHashCodigo(codigo);

    const recibido = Buffer.from(hashRecibido, 'hex');
    const almacenado = Buffer.from(codigoHash, 'hex');

    if (recibido.length !== almacenado.length) {
      return false;
    }

    return timingSafeEqual(recibido, almacenado);
  }

  // INICIAR SESIÓN
  async iniciarSesion(
    email: string,
    password: string,
    acceso: DatosAcceso,
  ) {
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

    const conexion: PoolConnection =
      await this.db.getConnection();

    let transaccionActiva = false;

    try {
      await conexion.beginTransaction();
      transaccionActiva = true;

      const [usuarios] = await conexion.query<Usuario[]>(
        `SELECT id, nombre, email, password_hash, rol,
                trabajador_id, cliente_id, estado,
                intentos_fallidos, bloqueado_hasta
         FROM usuarios
         WHERE email = ?
         LIMIT 1
         FOR UPDATE`,
        [email.trim().toLowerCase()],
      );

      const usuario = usuarios[0];

      if (!usuario || usuario.estado !== 'Activo') {
        await conexion.commit();
        transaccionActiva = false;

        throw new UnauthorizedException(
          'Correo o contraseña incorrectos.',
        );
      }

      // COMPROBAR BLOQUEO
      if (usuario.bloqueado_hasta) {
        const ahora = new Date(
          usuario.bloqueado_hasta,
        ).getTime();

        if (ahora > Date.now()) {
          const segundos = Math.ceil(
            (ahora - Date.now()) / 1000,
          );

          await conexion.commit();
          transaccionActiva = false;

          throw new UnauthorizedException(
            `Cuenta bloqueada. Intenta nuevamente en ${segundos} segundo(s).`,
          );
        }

        await conexion.execute(
          `UPDATE usuarios
           SET intentos_fallidos = 0,
               bloqueado_hasta = NULL
           WHERE id = ?`,
          [usuario.id],
        );

        usuario.intentos_fallidos = 0;
        usuario.bloqueado_hasta = null;
      }

      // VERIFICAR CONTRASEÑA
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
                 bloqueado_hasta =
                   DATE_ADD(NOW(), INTERVAL 10 SECOND)
             WHERE id = ?`,
            [usuario.id],
          );

          await conexion.commit();
          transaccionActiva = false;

          throw new UnauthorizedException(
            'Demasiados intentos. Tu cuenta ha sido bloqueada durante 10 segundos.',
          );
        }

        await conexion.execute(
          `UPDATE usuarios
           SET intentos_fallidos = ?
           WHERE id = ?`,
          [nuevosIntentos, usuario.id],
        );

        await conexion.commit();
        transaccionActiva = false;

        throw new UnauthorizedException(
          `Correo o contraseña incorrectos. Intento ${nuevosIntentos} de 3.`,
        );
      }

      // REINICIAR INTENTOS
      await conexion.execute(
        `UPDATE usuarios
         SET intentos_fallidos = 0,
             bloqueado_hasta = NULL
         WHERE id = ?`,
        [usuario.id],
      );

      // REGISTRAR INGRESO
      await conexion.execute(
        `INSERT INTO logs_acceso
          (usuario_id, usuario_nombre, usuario_email,
           usuario_rol, ip, evento, browser)
         VALUES (?, ?, ?, ?, ?, 'Ingreso', ?)`,
        [
          usuario.id,
          usuario.nombre,
          usuario.email,
          usuario.rol,
          acceso.ip,
          acceso.browser,
        ],
      );

      await conexion.commit();
      transaccionActiva = false;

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
      if (transaccionActiva) {
        await conexion.rollback();
      }

      throw error;
    } finally {
      conexion.release();
    }
  }

  // SOLICITAR RECUPERACIÓN DE CONTRASEÑA
  async solicitarRecuperacion(email: string) {
    if (
      typeof email !== 'string' ||
      !email.trim() ||
      email.length > 120
    ) {
      throw new BadRequestException(
        'Debes ingresar un correo válido.',
      );
    }

    const correo = email.trim().toLowerCase();

    const respuesta = {
      mensaje:
        'Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.',
    };

    const [usuarios] = await this.db.query<Usuario[]>(
      `SELECT id, nombre, email, password_hash, rol,
              trabajador_id, cliente_id, estado,
              intentos_fallidos, bloqueado_hasta
       FROM usuarios
       WHERE email = ?
       LIMIT 1`,
      [correo],
    );

    const usuario = usuarios[0];

    // No revelar si el correo existe.
    if (!usuario || usuario.estado !== 'Activo') {
      return respuesta;
    }

    // Máximo 3 solicitudes en 15 minutos.
    const [conteos] = await this.db.query<
      (RowDataPacket & { total: number })[]
    >(
      `SELECT COUNT(*) AS total
       FROM recuperacion_password
       WHERE usuario_id = ?
         AND fecha_creacion >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)`,
      [usuario.id],
    );

    if (Number(conteos[0]?.total || 0) >= 3) {
      return respuesta;
    }

    const codigo = String(
      randomInt(0, 1000000),
    ).padStart(6, '0');

    const codigoHash = this.generarHashCodigo(codigo);

    // Invalidar códigos anteriores no utilizados.
    await this.db.execute(
      `UPDATE recuperacion_password
       SET utilizado = 1
       WHERE usuario_id = ?
         AND utilizado = 0`,
      [usuario.id],
    );

    // Guardar código con vencimiento de 5 minutos.
    await this.db.execute(
      `INSERT INTO recuperacion_password
        (usuario_id, codigo_hash, fecha_expiracion,
         intentos, utilizado)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), 0, 0)`,
      [usuario.id, codigoHash],
    );

    try {
      await this.emailService.enviarCodigoRecuperacion(
        usuario.email,
        codigo,
      );
    } catch (error) {
      // Si falla el envío, invalidar el código generado.
      await this.db.execute(
        `UPDATE recuperacion_password
         SET utilizado = 1
         WHERE usuario_id = ?
           AND codigo_hash = ?`,
        [usuario.id, codigoHash],
      );

      throw error;
    }

    return respuesta;
  }

  // VERIFICAR CÓDIGO DE RECUPERACIÓN
  async verificarCodigoRecuperacion(
    email: string,
    codigo: string,
  ) {
    if (
      typeof email !== 'string' ||
      typeof codigo !== 'string' ||
      !email.trim() ||
      !/^\d{6}$/.test(codigo)
    ) {
      throw new BadRequestException(
        'Debes ingresar un correo y un código de 6 dígitos.',
      );
    }

    const correo = email.trim().toLowerCase();

    const [codigos] = await this.db.query<
      CodigoRecuperacion[]
    >(
      `SELECT rp.id, rp.usuario_id,
              rp.codigo_hash, rp.intentos
       FROM recuperacion_password rp
       INNER JOIN usuarios u ON u.id = rp.usuario_id
       WHERE u.email = ?
         AND u.estado = 'Activo'
         AND rp.utilizado = 0
         AND rp.fecha_expiracion > NOW()
         AND rp.intentos < 5
       ORDER BY rp.id DESC
       LIMIT 1`,
      [correo],
    );

    const registro = codigos[0];

    if (!registro) {
      throw new UnauthorizedException(
        'El código no es válido o ha vencido.',
      );
    }

    const codigoValido = this.compararCodigo(
      codigo,
      registro.codigo_hash,
    );

    if (!codigoValido) {
      await this.db.execute(
        `UPDATE recuperacion_password
         SET intentos = intentos + 1
         WHERE id = ?`,
        [registro.id],
      );

      throw new UnauthorizedException(
        'El código no es válido o ha vencido.',
      );
    }

    return {
      mensaje: 'Código verificado correctamente.',
    };
  }

  // RESTABLECER CONTRASEÑA
  async restablecerContrasena(
    email: string,
    codigo: string,
    nuevaPassword: string,
  ) {
    if (
      typeof email !== 'string' ||
      typeof codigo !== 'string' ||
      typeof nuevaPassword !== 'string' ||
      !email.trim() ||
      !/^\d{6}$/.test(codigo)
    ) {
      throw new BadRequestException(
        'Los datos de recuperación no son válidos.',
      );
    }

    if (
      nuevaPassword.length < 8 ||
      nuevaPassword.length > 72
    ) {
      throw new BadRequestException(
        'La contraseña debe tener entre 8 y 72 caracteres.',
      );
    }

    const correo = email.trim().toLowerCase();

    const conexion = await this.db.getConnection();

    let transaccionActiva = false;

    try {
      await conexion.beginTransaction();
      transaccionActiva = true;

      const [codigos] = await conexion.query<
        CodigoRecuperacion[]
      >(
        `SELECT rp.id, rp.usuario_id,
                rp.codigo_hash, rp.intentos
         FROM recuperacion_password rp
         INNER JOIN usuarios u ON u.id = rp.usuario_id
         WHERE u.email = ?
           AND u.estado = 'Activo'
           AND rp.utilizado = 0
           AND rp.fecha_expiracion > NOW()
           AND rp.intentos < 5
         ORDER BY rp.id DESC
         LIMIT 1
         FOR UPDATE`,
        [correo],
      );

      const registro = codigos[0];

      if (!registro) {
        await conexion.commit();
        transaccionActiva = false;

        throw new UnauthorizedException(
          'El código no es válido o ha vencido.',
        );
      }

      const codigoValido = this.compararCodigo(
        codigo,
        registro.codigo_hash,
      );

      if (!codigoValido) {
        await conexion.execute(
          `UPDATE recuperacion_password
           SET intentos = intentos + 1
           WHERE id = ?`,
          [registro.id],
        );

        await conexion.commit();
        transaccionActiva = false;

        throw new UnauthorizedException(
          'El código no es válido o ha vencido.',
        );
      }

      const passwordHash = await bcrypt.hash(
        nuevaPassword,
        12,
      );

      // Actualizar contraseña e invalidar el código.
      await conexion.execute(
        `UPDATE usuarios
         SET password_hash = ?,
             intentos_fallidos = 0,
             bloqueado_hasta = NULL
         WHERE id = ?`,
        [passwordHash, registro.usuario_id],
      );

      await conexion.execute(
        `UPDATE recuperacion_password
         SET utilizado = 1
         WHERE usuario_id = ?
           AND utilizado = 0`,
        [registro.usuario_id],
      );

      await conexion.commit();
      transaccionActiva = false;

      return {
        mensaje:
          'Tu contraseña se restableció correctamente. Ya puedes iniciar sesión.',
      };
    } catch (error) {
      if (transaccionActiva) {
        await conexion.rollback();
      }

      throw error;
    } finally {
      conexion.release();
    }
  }

  // REGISTRAR SALIDA
  async registrarSalida(
    usuarioId: number,
    acceso: DatosAcceso,
  ) {
    if (
      !Number.isInteger(usuarioId) ||
      usuarioId <= 0
    ) {
      throw new BadRequestException(
        'El usuario indicado no es válido.',
      );
    }

    const [resultado] = await this.db.execute(
      `INSERT INTO logs_acceso
        (usuario_id, usuario_nombre, usuario_email,
         usuario_rol, ip, evento, browser)
       SELECT id, nombre, email, rol, ?, 'Salida', ?
       FROM usuarios
       WHERE id = ?`,
      [
        acceso.ip,
        acceso.browser,
        usuarioId,
      ],
    );

    const insertados = (resultado as any).affectedRows;

    if (!insertados) {
      throw new BadRequestException(
        'No se encontró el usuario para registrar la salida.',
      );
    }

    return {
      mensaje: 'Salida registrada correctamente.',
    };
  }

  // CONSULTAR HISTORIAL DE ACCESOS
  async obtenerLogs() {
    const [logs] = await this.db.query(
      `SELECT
         id,
         usuario_id,
         usuario_nombre,
         usuario_email,
         usuario_rol,
         ip,
         evento,
         browser,
         fecha_hora
       FROM logs_acceso
       ORDER BY fecha_hora DESC, id DESC
       LIMIT 1000`,
    );

    return logs;
  }
}