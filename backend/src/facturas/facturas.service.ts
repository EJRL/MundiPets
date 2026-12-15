
import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

@Injectable()
export class FacturasService {
  constructor(
    @Inject('MYSQL_POOL')
    private readonly db: Pool,
  ) {}

  // Consultar todas las facturas
  async obtenerFacturas() {
    const [facturas] = await this.db.query<RowDataPacket[]>(`
      SELECT
        f.id,
        f.numero,
        f.cliente_id,
        f.venta_id,
        f.cita_id,
        f.fecha,
        f.subtotal,
        f.total,
        f.estado,
        c.nombre AS cliente
      FROM facturas f
      INNER JOIN clientes c ON f.cliente_id = c.id
      ORDER BY f.id DESC
    `);

    for (const factura of facturas) {
      const [detalles] = await this.db.query<RowDataPacket[]>(
        `SELECT
          id,
          producto_id,
          servicio_id,
          descripcion,
          cantidad,
          precio_unitario,
          subtotal
        FROM detalle_factura
        WHERE factura_id = ?`,
        [factura.id],
      );

      factura.productos = detalles;
    }

    return facturas;
  }

  // Consultar una factura
  async obtenerFactura(id: number) {
    const [facturas] = await this.db.query<RowDataPacket[]>(
      `SELECT
        f.*,
        c.nombre AS cliente
       FROM facturas f
       INNER JOIN clientes c ON f.cliente_id = c.id
       WHERE f.id = ?`,
      [id],
    );

    if (facturas.length === 0) {
      throw new NotFoundException('La factura no existe.');
    }

    const factura = facturas[0];

    const [detalles] = await this.db.query<RowDataPacket[]>(
      `SELECT *
       FROM detalle_factura
       WHERE factura_id = ?`,
      [id],
    );

    factura.productos = detalles;

    return factura;
  }

  // Crear factura asociada a una venta
  async crearFactura(datos: {
    cliente_id: number;
    venta_id: number;
  }) {
    if (!datos.cliente_id || !datos.venta_id) {
      throw new BadRequestException(
        'Debes indicar el cliente y la venta.',
      );
    }

    const conexion = await this.db.getConnection();

    try {
      await conexion.beginTransaction();

      const [ventas] = await conexion.query<RowDataPacket[]>(
        `SELECT id, cliente_id, total, estado
         FROM ventas
         WHERE id = ?
         FOR UPDATE`,
        [datos.venta_id],
      );

      if (ventas.length === 0) {
        throw new NotFoundException('La venta no existe.');
      }

      const venta = ventas[0];

      if (Number(venta.cliente_id) !== Number(datos.cliente_id)) {
        throw new BadRequestException(
          'El cliente no corresponde a esta venta.',
        );
      }

      if (venta.estado !== 'Completada') {
        throw new BadRequestException(
          'Solo se pueden facturar ventas completadas.',
        );
      }

      const [existentes] = await conexion.query<RowDataPacket[]>(
        `SELECT id
         FROM facturas
         WHERE venta_id = ?
         FOR UPDATE`,
        [datos.venta_id],
      );

      if (existentes.length > 0) {
        throw new BadRequestException(
          'Esta venta ya tiene una factura.',
        );
      }

      const [detallesVenta] = await conexion.query<RowDataPacket[]>(
        `SELECT
          dv.producto_id,
          p.nombre AS descripcion,
          dv.cantidad,
          dv.precio_unitario,
          dv.subtotal
         FROM detalle_venta dv
         INNER JOIN productos p ON dv.producto_id = p.id
         WHERE dv.venta_id = ?`,
        [datos.venta_id],
      );

      if (detallesVenta.length === 0) {
        throw new BadRequestException(
          'La venta no tiene productos.',
        );
      }

      const total = Number(venta.total);

      const numero = `F-${Date.now()}`;

      const [resultado] = await conexion.query<ResultSetHeader>(
        `INSERT INTO facturas
          (numero, cliente_id, venta_id, subtotal, total, estado)
         VALUES (?, ?, ?, ?, ?, 'Emitida')`,
        [
          numero,
          datos.cliente_id,
          datos.venta_id,
          total,
          total,
        ],
      );

      const facturaId = resultado.insertId;

      for (const item of detallesVenta) {
        await conexion.query(
          `INSERT INTO detalle_factura
            (factura_id, producto_id, descripcion, cantidad,
             precio_unitario, subtotal)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            facturaId,
            item.producto_id,
            item.descripcion,
            item.cantidad,
            item.precio_unitario,
            item.subtotal,
          ],
        );
      }

      await conexion.commit();

      return {
        mensaje: 'Factura generada correctamente.',
        id: facturaId,
        numero,
        cliente_id: datos.cliente_id,
        venta_id: datos.venta_id,
        total,
        estado: 'Emitida',
      };
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  // Anular factura sin eliminar el registro
  async anularFactura(id: number) {
    const [resultado] = await this.db.query<ResultSetHeader>(
      `UPDATE facturas
       SET estado = 'Anulada'
       WHERE id = ? AND estado = 'Emitida'`,
      [id],
    );

    if (resultado.affectedRows === 0) {
      throw new NotFoundException(
        'La factura no existe o ya está anulada.',
      );
    }

    return {
      mensaje: 'Factura anulada correctamente.',
    };
  }
}
