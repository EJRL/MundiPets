
import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { MYSQL_POOL } from '../database/database.module';

import type {
  Pool,
  ResultSetHeader,
  RowDataPacket,
} from 'mysql2/promise';

@Injectable()
export class MascotasService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
  ) {}

  async obtenerTodas() {
    const [mascotas] = await this.db.query<RowDataPacket[]>(`
      SELECT
        id,
        cliente_id,
        nombre,
        especie,
        raza,
        edad,
        sexo,
        descripcion,
        imagen,
        estado,
        fecha_registro,
        activo
      FROM mascotas
      WHERE activo = 1
      ORDER BY id DESC
    `);

    return mascotas;
  }

  async obtenerUna(id: number) {
    const [mascotas] = await this.db.execute<RowDataPacket[]>(
      `SELECT
        id,
        cliente_id,
        nombre,
        especie,
        raza,
        edad,
        sexo,
        descripcion,
        imagen,
        estado,
        fecha_registro,
        activo
       FROM mascotas
       WHERE id = ? AND activo = 1`,
      [id],
    );

    if (mascotas.length === 0) {
      throw new NotFoundException('Mascota no encontrada o inactiva');
    }

    return mascotas[0];
  }

  private validarMascota(datos: any) {
    if (
      !datos ||
      typeof datos.nombre !== 'string' ||
      !datos.nombre.trim()
    ) {
      throw new BadRequestException(
        'El nombre de la mascota es obligatorio',
      );
    }

    const estadosPermitidos = [
      'Disponible',
      'Adoptada',
      'No disponible',
    ];

    if (!estadosPermitidos.includes(datos.estado)) {
      throw new BadRequestException(
        'El estado de la mascota no es válido',
      );
    }

    if (
      datos.cliente_id !== null &&
      datos.cliente_id !== undefined &&
      datos.cliente_id !== '' &&
      (
        !Number.isInteger(Number(datos.cliente_id)) ||
        Number(datos.cliente_id) <= 0
      )
    ) {
      throw new BadRequestException(
        'El cliente seleccionado no es válido',
      );
    }
  }

  async crear(datos: any) {
    this.validarMascota(datos);

    const [resultado] = await this.db.execute<ResultSetHeader>(
      `INSERT INTO mascotas (
        cliente_id,
        nombre,
        especie,
        raza,
        edad,
        sexo,
        descripcion,
        imagen,
        estado,
        activo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        datos.cliente_id ? Number(datos.cliente_id) : null,
        datos.nombre.trim(),
        datos.especie || '',
        datos.raza || '',
        datos.edad || '',
        datos.sexo || '',
        datos.descripcion || '',
        datos.imagen || '',
        datos.estado,
      ],
    );

    return this.obtenerUna(resultado.insertId);
  }

  async actualizar(id: number, datos: any) {
    await this.obtenerUna(id);
    this.validarMascota(datos);

    await this.db.execute(
      `UPDATE mascotas
       SET
        cliente_id = ?,
        nombre = ?,
        especie = ?,
        raza = ?,
        edad = ?,
        sexo = ?,
        descripcion = ?,
        imagen = ?,
        estado = ?
       WHERE id = ? AND activo = 1`,
      [
        datos.cliente_id ? Number(datos.cliente_id) : null,
        datos.nombre.trim(),
        datos.especie || '',
        datos.raza || '',
        datos.edad || '',
        datos.sexo || '',
        datos.descripcion || '',
        datos.imagen || '',
        datos.estado,
        id,
      ],
    );

    return this.obtenerUna(id);
  }

  async eliminar(id: number) {
    await this.obtenerUna(id);

    const [resultado] = await this.db.execute<ResultSetHeader>(
      `UPDATE mascotas
       SET activo = 0
       WHERE id = ? AND activo = 1`,
      [id],
    );

    if (resultado.affectedRows === 0) {
      throw new NotFoundException('No se pudo desactivar la mascota');
    }

    return {
      mensaje: 'Mascota desactivada correctamente',
    };
  }
}