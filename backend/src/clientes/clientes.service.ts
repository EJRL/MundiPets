
import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { MYSQL_POOL } from '../database/database.module';

import * as bcrypt from 'bcrypt';

import type {
  Pool,
  ResultSetHeader,
  RowDataPacket,
} from 'mysql2/promise';

@Injectable()
export class ClientesService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
  ) {}

  // OBTENER TODOS LOS CLIENTES
  async obtenerTodos() {
    const [clientes] = await this.db.query<RowDataPacket[]>(`
      SELECT
        id,
        documento,
        nombre,
        email AS correo,
        telefono,
        direccion,
        DATE_FORMAT(fecha_registro, '%Y-%m-%d') AS fecha
      FROM clientes
      ORDER BY id DESC
    `);

    return clientes;
  }

  // OBTENER UN CLIENTE POR ID
  async obtenerUno(id: number) {
    const [clientes] = await this.db.execute<RowDataPacket[]>(
      `SELECT
        id,
        documento,
        nombre,
        email AS correo,
        telefono,
        direccion,
        DATE_FORMAT(fecha_registro, '%Y-%m-%d') AS fecha
       FROM clientes
       WHERE id = ?`,
      [id],
    );

    if (clientes.length === 0) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return clientes[0];
  }

  // VALIDAR LOS DATOS
  private validarCliente(datos: any) {
    if (
      !datos ||
      typeof datos.nombre !== 'string' ||
      !datos.nombre.trim()
    ) {
      throw new BadRequestException(
        'El nombre del cliente es obligatorio',
      );
    }

    if (
      datos.correo !== undefined &&
      datos.correo !== null &&
      typeof datos.correo !== 'string'
    ) {
      throw new BadRequestException('Correo inválido');
    }

    if (
      datos.correo &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())
    ) {
      throw new BadRequestException('El correo no es válido');
    }
  }

  // MANEJAR DOCUMENTO Y CORREO REPETIDOS
  private manejarError(error: any) {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new ConflictException(
        'Ya existe un cliente con ese documento o correo electrónico.',
      );
    }

    throw error;
  }

  // REGISTRAR CLIENTE NORMAL
  async crear(datos: any) {
    this.validarCliente(datos);

    try {
      const [resultado] = await this.db.execute<ResultSetHeader>(
        `INSERT INTO clientes
          (
            documento,
            nombre,
            email,
            telefono,
            direccion
          )
         VALUES (?, ?, ?, ?, ?)`,
        [
          datos.documento?.trim() || null,
          datos.nombre.trim(),
          datos.correo?.trim().toLowerCase() || null,
          datos.telefono?.trim() || null,
          datos.direccion?.trim() || null,
        ],
      );

      return this.obtenerUno(resultado.insertId);
    } catch (error) {
      this.manejarError(error);
    }
  }

  // REGISTRAR CUENTA DE CLIENTE
  async registrarCuenta(datos: any) {
    this.validarCliente(datos);

    if (
      typeof datos.correo !== 'string' ||
      !datos.correo.trim()
    ) {
      throw new BadRequestException(
        'El correo electrónico es obligatorio',
      );
    }

    if (
      typeof datos.password !== 'string' ||
      datos.password.length < 8
    ) {
      throw new BadRequestException(
        'La contraseña debe tener al menos 8 caracteres',
      );
    }

    const correo = datos.correo.trim().toLowerCase();

    const conexion = await this.db.getConnection();

    try {
      await conexion.beginTransaction();

      // Comprobar si ya existe una cuenta con ese correo
      const [usuarios] = await conexion.execute<RowDataPacket[]>(
        `SELECT id
         FROM usuarios
         WHERE email = ?
         FOR UPDATE`,
        [correo],
      );

      if (usuarios.length > 0) {
        throw new ConflictException(
          'Ya existe una cuenta registrada con ese correo.',
        );
      }

      // Buscar si el cliente ya fue registrado anteriormente
      const [clientes] = await conexion.execute<RowDataPacket[]>(
        `SELECT id, nombre
         FROM clientes
         WHERE email = ?
         FOR UPDATE`,
        [correo],
      );

      let clienteId: number;
      let nombreCliente: string;

      if (clientes.length > 0) {
        // Reutilizar el cliente existente
        clienteId = clientes[0].id;
        nombreCliente = clientes[0].nombre;
      } else {
        // Crear un nuevo cliente
        const [resultado] = await conexion.execute<ResultSetHeader>(
          `INSERT INTO clientes
            (documento, nombre, email, telefono, direccion)
           VALUES (?, ?, ?, ?, ?)`,
          [
            datos.documento?.trim() || null,
            datos.nombre.trim(),
            correo,
            datos.telefono?.trim() || null,
            datos.direccion?.trim() || null,
          ],
        );

        clienteId = resultado.insertId;
        nombreCliente = datos.nombre.trim();
      }

      // Cifrar la contraseña
      const passwordHash = await bcrypt.hash(datos.password, 10);

      // Crear el usuario vinculado al cliente
      const [resultadoUsuario] =
        await conexion.execute<ResultSetHeader>(
          `INSERT INTO usuarios
            (
              nombre,
              email,
              password_hash,
              rol,
              cliente_id,
              estado
            )
           VALUES (?, ?, ?, 'Cliente', ?, 'Activo')`,
          [
            nombreCliente,
            correo,
            passwordHash,
            clienteId,
          ],
        );

      await conexion.commit();

      return {
        mensaje: 'Cuenta de cliente registrada correctamente',
        usuario: {
          id: resultadoUsuario.insertId,
          nombre: nombreCliente,
          email: correo,
          rol: 'Cliente',
          cliente_id: clienteId,
        },
      };
    } catch (error) {
      await conexion.rollback();

      if (error instanceof ConflictException ||
          error instanceof BadRequestException) {
        throw error;
      }

      if ((error as any)?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          'El correo o documento ya está registrado.',
        );
      }

      throw error;
    } finally {
      conexion.release();
    }
  }

  // ACTUALIZAR CLIENTE
  async actualizar(id: number, datos: any) {
    await this.obtenerUno(id);

    this.validarCliente(datos);

    try {
      await this.db.execute(
        `UPDATE clientes
         SET
           documento = ?,
           nombre = ?,
           email = ?,
           telefono = ?,
           direccion = ?
         WHERE id = ?`,
        [
          datos.documento?.trim() || null,
          datos.nombre.trim(),
          datos.correo?.trim().toLowerCase() || null,
          datos.telefono?.trim() || null,
          datos.direccion?.trim() || null,
          id,
        ],
      );

      return this.obtenerUno(id);
    } catch (error) {
      this.manejarError(error);
    }
  }

  // ELIMINAR CLIENTE
  async eliminar(id: number) {
    await this.obtenerUno(id);

    try {
      await this.db.execute(
        'DELETE FROM clientes WHERE id = ?',
        [id],
      );
    } catch {
      throw new BadRequestException(
        'No se puede eliminar este cliente porque está relacionado con otros registros.',
      );
    }

    return {
      mensaje: 'Cliente eliminado correctamente',
    };
  }
}
