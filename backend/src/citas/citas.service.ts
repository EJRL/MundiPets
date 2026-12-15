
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
export class CitasService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
  ) {}

  private estados = [
    'Pendiente',
    'Confirmada',
    'Completada',
    'Cancelada',
  ];

  // LISTAR CITAS
  async obtenerTodas() {
    const [citas] = await this.db.query<RowDataPacket[]>(`
      SELECT
        c.id,
        c.cliente_id,
        c.mascota_id,
        c.trabajador_id,
        c.servicio_id,
        cl.nombre AS cliente,
        m.nombre AS mascota,
        m.especie,
        t.nombre AS veterinario,
        s.nombre AS servicio,
        s.precio AS precio_servicio,
        DATE_FORMAT(c.fecha, '%Y-%m-%d') AS fecha,
        TIME_FORMAT(c.hora, '%H:%i') AS hora,
        c.motivo,
        c.estado
      FROM citas c
      INNER JOIN clientes cl ON cl.id = c.cliente_id
      INNER JOIN mascotas m ON m.id = c.mascota_id
      LEFT JOIN trabajadores t ON t.id = c.trabajador_id
      LEFT JOIN servicios s ON s.id = c.servicio_id
      ORDER BY c.fecha DESC, c.hora DESC
    `);

    return citas;
  }

  // OBTENER UNA CITA
  async obtenerUna(id: number) {
    const [citas] = await this.db.execute<RowDataPacket[]>(
      `
      SELECT
        c.id,
        c.cliente_id,
        c.mascota_id,
        c.trabajador_id,
        c.servicio_id,
        cl.nombre AS cliente,
        m.nombre AS mascota,
        m.especie,
        t.nombre AS veterinario,
        s.nombre AS servicio,
        s.precio AS precio_servicio,
        DATE_FORMAT(c.fecha, '%Y-%m-%d') AS fecha,
        TIME_FORMAT(c.hora, '%H:%i') AS hora,
        c.motivo,
        c.estado
      FROM citas c
      INNER JOIN clientes cl ON cl.id = c.cliente_id
      INNER JOIN mascotas m ON m.id = c.mascota_id
      LEFT JOIN trabajadores t ON t.id = c.trabajador_id
      LEFT JOIN servicios s ON s.id = c.servicio_id
      WHERE c.id = ?
      `,
      [id],
    );

    if (citas.length === 0) {
      throw new NotFoundException('Cita no encontrada');
    }

    return citas[0];
  }

  // DATOS PARA LOS SELECTORES DEL FORMULARIO
  async obtenerOpciones() {
    const [clientes] = await this.db.query<RowDataPacket[]>(`
      SELECT id, nombre
      FROM clientes
      ORDER BY nombre ASC
    `);

    const [mascotas] = await this.db.query<RowDataPacket[]>(`
      SELECT id, cliente_id, nombre, especie
      FROM mascotas
      WHERE activo = 1
      ORDER BY nombre ASC
    `);

    const [trabajadores] = await this.db.query<RowDataPacket[]>(`
      SELECT id, nombre, cargo
      FROM trabajadores
      WHERE estado = 'Activo'
      ORDER BY nombre ASC
    `);

    const [servicios] = await this.db.query<RowDataPacket[]>(`
      SELECT id, nombre, descripcion, precio
      FROM servicios
      WHERE estado = 'Activo'
      ORDER BY nombre ASC
    `);

    return {
      clientes,
      mascotas,
      trabajadores,
      servicios,
    };
  }

  // VALIDAR DATOS DE LA CITA
  private validarDatos(datos: any) {
    if (!datos) {
      throw new BadRequestException('Debes enviar los datos de la cita');
    }

    const clienteId = Number(datos.cliente_id);
    const mascotaId = Number(datos.mascota_id);

    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      throw new BadRequestException('Selecciona un cliente válido');
    }

    if (!Number.isInteger(mascotaId) || mascotaId <= 0) {
      throw new BadRequestException('Selecciona una mascota válida');
    }

    if (
      typeof datos.fecha !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha)
    ) {
      throw new BadRequestException('La fecha no es válida');
    }

    if (
      typeof datos.hora !== 'string' ||
      !/^\d{2}:\d{2}$/.test(datos.hora)
    ) {
      throw new BadRequestException('La hora no es válida');
    }

    if (
      datos.estado !== undefined &&
      !this.estados.includes(datos.estado)
    ) {
      throw new BadRequestException('El estado de la cita no es válido');
    }
  }

  // VALIDAR RELACIONES
  private async validarRelaciones(datos: any) {
    const [clientes] = await this.db.execute<RowDataPacket[]>(
      'SELECT id FROM clientes WHERE id = ?',
      [Number(datos.cliente_id)],
    );

    if (clientes.length === 0) {
      throw new BadRequestException('El cliente seleccionado no existe');
    }

    const [mascotas] = await this.db.execute<RowDataPacket[]>(
      `SELECT id, cliente_id
       FROM mascotas
       WHERE id = ? AND activo = 1`,
      [Number(datos.mascota_id)],
    );

    if (mascotas.length === 0) {
      throw new BadRequestException('La mascota no existe o no está disponible');
    }

    if (
      mascotas[0].cliente_id !== null &&
      Number(mascotas[0].cliente_id) !== Number(datos.cliente_id)
    ) {
      throw new BadRequestException(
        'La mascota seleccionada no pertenece al cliente elegido',
      );
    }

    if (datos.trabajador_id) {
      const [trabajadores] = await this.db.execute<RowDataPacket[]>(
        `SELECT id
         FROM trabajadores
         WHERE id = ? AND estado = 'Activo'`,
        [Number(datos.trabajador_id)],
      );

      if (trabajadores.length === 0) {
        throw new BadRequestException(
          'El veterinario seleccionado no existe o está inactivo',
        );
      }
    }

    if (datos.servicio_id) {
      const [servicios] = await this.db.execute<RowDataPacket[]>(
        `SELECT id
         FROM servicios
         WHERE id = ? AND estado = 'Activo'`,
        [Number(datos.servicio_id)],
      );

      if (servicios.length === 0) {
        throw new BadRequestException(
          'El servicio seleccionado no existe o está inactivo',
        );
      }
    }
  }

  // REGISTRAR CITA
  async crear(datos: any) {
    this.validarDatos(datos);
    await this.validarRelaciones(datos);

    const [resultado] = await this.db.execute<ResultSetHeader>(
      `
      INSERT INTO citas (
        cliente_id,
        mascota_id,
        trabajador_id,
        servicio_id,
        fecha,
        hora,
        motivo,
        estado
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        Number(datos.cliente_id),
        Number(datos.mascota_id),
        datos.trabajador_id ? Number(datos.trabajador_id) : null,
        datos.servicio_id ? Number(datos.servicio_id) : null,
        datos.fecha,
        datos.hora,
        datos.motivo?.trim() || null,
        datos.estado || 'Pendiente',
      ],
    );

    return this.obtenerUna(resultado.insertId);
  }

  // ACTUALIZAR CITA
  async actualizar(id: number, datos: any) {
    await this.obtenerUna(id);

    this.validarDatos(datos);
    await this.validarRelaciones(datos);

    await this.db.execute(
      `
      UPDATE citas
      SET
        cliente_id = ?,
        mascota_id = ?,
        trabajador_id = ?,
        servicio_id = ?,
        fecha = ?,
        hora = ?,
        motivo = ?,
        estado = ?
      WHERE id = ?
      `,
      [
        Number(datos.cliente_id),
        Number(datos.mascota_id),
        datos.trabajador_id ? Number(datos.trabajador_id) : null,
        datos.servicio_id ? Number(datos.servicio_id) : null,
        datos.fecha,
        datos.hora,
        datos.motivo?.trim() || null,
        datos.estado || 'Pendiente',
        id,
      ],
    );

    return this.obtenerUna(id);
  }

  // CANCELAR CITA SIN BORRAR EL HISTORIAL
  async cancelar(id: number) {
    await this.obtenerUna(id);

    await this.db.execute(
      `UPDATE citas
       SET estado = 'Cancelada'
       WHERE id = ?`,
      [id],
    );

    return this.obtenerUna(id);
  }
}
