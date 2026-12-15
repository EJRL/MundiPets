
import {
  Injectable,
  Inject,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import type { Pool, RowDataPacket } from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { MYSQL_POOL } from '../database/database.module';

export interface Trabajador extends RowDataPacket {
  id: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  cargo: string | null;
  direccion: string | null;
  fecha_ingreso: string | null;
  estado: 'Activo' | 'Inactivo';
}

@Injectable()
export class TrabajadoresService {
  constructor(@Inject(MYSQL_POOL) private readonly db: Pool) {}

  // LISTAR TRABAJADORES
  async obtenerTodos() {
    const [trabajadores] = await this.db.query<Trabajador[]>(`
      SELECT
        id,
        documento,
        nombre,
        email AS correo,
        telefono,
        cargo,
        direccion,
        fecha_ingreso AS fechaIngreso,
        estado,
        fecha_registro
      FROM trabajadores
      ORDER BY id DESC
    `);

    return trabajadores;
  }

  // OBTENER UN TRABAJADOR
  async obtenerUno(id: number) {
    const [trabajadores] = await this.db.query<Trabajador[]>(
      `SELECT
        id,
        documento,
        nombre,
        email AS correo,
        telefono,
        cargo,
        direccion,
        fecha_ingreso AS fechaIngreso,
        estado,
        fecha_registro
       FROM trabajadores
       WHERE id = ?`,
      [id],
    );

    if (!trabajadores.length) {
      throw new NotFoundException('Trabajador no encontrado.');
    }

    return trabajadores[0];
  }

  // REGISTRAR TRABAJADOR Y CREAR SU CUENTA
  async crear(datos: {
    documento?: string;
    nombre: string;
    correo: string;
    telefono?: string;
    cargo?: string;
    direccion?: string;
    fechaIngreso?: string;
    password: string;
  }) {
    const nombre = datos.nombre?.trim();
    const correo = datos.correo?.trim().toLowerCase();
    const password = datos.password;

    if (!nombre || !correo || !password) {
      throw new BadRequestException(
        'Nombre, correo y contraseña son obligatorios.',
      );
    }

    if (password.length < 8) {
      throw new BadRequestException(
        'La contraseña debe tener al menos 8 caracteres.',
      );
    }

    const connection = await this.db.getConnection();

    try {
      await connection.beginTransaction();

      // Verificar si el correo ya está registrado
      const [usuarios] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
        [correo],
      );

      if (usuarios.length > 0) {
        throw new ConflictException(
          'Este correo ya está registrado en una cuenta.',
        );
      }

      // Verificar documento si fue proporcionado
      if (datos.documento?.trim()) {
        const [documentos] = await connection.query<RowDataPacket[]>(
          'SELECT id FROM trabajadores WHERE documento = ? LIMIT 1',
          [datos.documento.trim()],
        );

        if (documentos.length > 0) {
          throw new ConflictException(
            'Este documento ya está registrado.',
          );
        }
      }

      const passwordHash = await bcrypt.hash(password, 10);

      // Guardar trabajador
      const [resultadoTrabajador] = await connection.execute(
        `INSERT INTO trabajadores
          (documento, nombre, email, telefono, cargo, direccion,
           fecha_ingreso, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Activo')`,
        [
          datos.documento?.trim() || null,
          nombre,
          correo,
          datos.telefono?.trim() || null,
          datos.cargo?.trim() || null,
          datos.direccion?.trim() || null,
          datos.fechaIngreso || null,
        ],
      );

      const trabajadorId = (resultadoTrabajador as any).insertId;

      // Crear cuenta de acceso vinculada al trabajador
      await connection.execute(
        `INSERT INTO usuarios
          (nombre, email, password_hash, rol, trabajador_id, estado)
         VALUES (?, ?, ?, 'Trabajador', ?, 'Activo')`,
        [nombre, correo, passwordHash, trabajadorId],
      );

      await connection.commit();

      return {
        mensaje: 'Trabajador y cuenta de acceso registrados correctamente.',
        trabajadorId,
      };
    } catch (error) {
      await connection.rollback();

      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw error;
    } finally {
      connection.release();
    }
  }


  // EDITAR DATOS DEL TRABAJADOR
  async actualizar(
    id: number,
    datos: {
      nombre: string;
      correo: string;
      telefono?: string;
      cargo?: string;
      direccion?: string;
      fechaIngreso?: string;
      estado: 'Activo' | 'Inactivo';
    },
  ) {
    const nombre = datos.nombre?.trim();
    const correo = datos.correo?.trim().toLowerCase();

    if (!nombre || !correo) {
      throw new BadRequestException(
        'Nombre y correo son obligatorios.',
      );
    }

    const connection = await this.db.getConnection();

    try {
      await connection.beginTransaction();

      const [trabajadores] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM trabajadores WHERE id = ?',
        [id],
      );

      if (trabajadores.length === 0) {
        throw new NotFoundException('Trabajador no encontrado.');
      }

      const [usuarios] = await connection.query<RowDataPacket[]>(
        `SELECT id FROM usuarios
         WHERE email = ? AND trabajador_id <> ?`,
        [correo, id],
      );

      if (usuarios.length > 0) {
        throw new ConflictException(
          'Este correo ya está registrado.',
        );
      }

      await connection.execute(
        `UPDATE trabajadores
         SET nombre = ?, email = ?, telefono = ?,
             cargo = ?, direccion = ?, fecha_ingreso = ?,
             estado = ?
         WHERE id = ?`,
        [
          nombre,
          correo,
          datos.telefono?.trim() || null,
          datos.cargo?.trim() || null,
          datos.direccion?.trim() || null,
          datos.fechaIngreso || null,
          datos.estado,
          id,
        ],
      );

      await connection.execute(
        `UPDATE usuarios
         SET nombre = ?, email = ?, estado = ?
         WHERE trabajador_id = ?`,
        [nombre, correo, datos.estado, id],
      );

      await connection.commit();

      return {
        mensaje: 'Trabajador actualizado correctamente.',
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
  // CAMBIAR ESTADO DEL TRABAJADOR Y SU CUENTA
  async cambiarEstado(id: number, estado: 'Activo' | 'Inactivo') {
    if (!['Activo', 'Inactivo'].includes(estado)) {
      throw new BadRequestException('Estado no válido.');
    }

    const connection = await this.db.getConnection();

    try {
      await connection.beginTransaction();

      const [resultado] = await connection.execute(
        'UPDATE trabajadores SET estado = ? WHERE id = ?',
        [estado, id],
      );

      if ((resultado as any).affectedRows === 0) {
        throw new NotFoundException('Trabajador no encontrado.');
      }

      await connection.execute(
        'UPDATE usuarios SET estado = ? WHERE trabajador_id = ?',
        [estado, id],
      );

      await connection.commit();

      return { mensaje: 'Estado actualizado correctamente.' };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
