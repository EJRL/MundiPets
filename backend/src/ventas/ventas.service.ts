import { Injectable, Inject } from '@nestjs/common';
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

@Injectable()
export class VentasService {
  constructor(
    @Inject('MYSQL_POOL')
    private readonly db: Pool,
  ) {}

  // Consultar todas las ventas
  async obtenerVentas() {
    const [ventas] = await this.db.query<RowDataPacket[]>(`
      SELECT
        v.id,
        v.cliente_id,
        v.trabajador_id,
        v.fecha,
        v.total,
        v.origen,
        v.estado,
        c.nombre AS cliente,
        t.nombre AS trabajador
      FROM ventas v
      LEFT JOIN clientes c ON v.cliente_id = c.id
      LEFT JOIN trabajadores t ON v.trabajador_id = t.id
      ORDER BY v.id DESC
    `);

    for (const venta of ventas) {
      const [detalles] = await this.db.query<RowDataPacket[]>(
        `SELECT
          dv.id,
          dv.producto_id,
          p.nombre AS producto,
          dv.cantidad,
          dv.precio_unitario,
          dv.subtotal
        FROM detalle_venta dv
        INNER JOIN productos p ON dv.producto_id = p.id
        WHERE dv.venta_id = ?`,
        [venta.id],
      );

      venta.productos = detalles;
    }

    return ventas;
  }

  // Registrar una venta
  async crearVenta(datos: {
    cliente_id?: number | null;
    trabajador_id?: number | null;
    origen?: 'Presencial' | 'Web';
    estado: 'Pendiente' | 'Completada';
    productos: {
      producto_id: number;
      cantidad: number;
    }[];
  }) {
    if (!datos.productos || datos.productos.length === 0) {
      throw new Error('La venta debe contener al menos un producto.');
    }

    const conexion = await this.db.getConnection();

    try {
      await conexion.beginTransaction();

      let total = 0;
      const detalles = [];

      for (const item of datos.productos) {
        if (
          !Number.isInteger(item.producto_id) ||
          !Number.isInteger(item.cantidad) ||
          item.producto_id <= 0 ||
          item.cantidad <= 0
        ) {
          throw new Error('Producto o cantidad no válidos.');
        }

        const [filas] = await conexion.query<RowDataPacket[]>(
          `SELECT id, nombre, precio, stock, estado
           FROM productos
           WHERE id = ?
           FOR UPDATE`,
          [item.producto_id],
        );

        if (filas.length === 0 || filas[0].estado !== 'Activo') {
          throw new Error('Uno de los productos no existe o está inactivo.');
        }

        const producto = filas[0];

        if (
          datos.estado === 'Completada' &&
          Number(producto.stock) < item.cantidad
        ) {
          throw new Error(
            `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}`,
          );
        }

        const precio = Number(producto.precio);
        const subtotal = precio * item.cantidad;

        total += subtotal;

        detalles.push({
          producto_id: producto.id,
          cantidad: item.cantidad,
          precio_unitario: precio,
          subtotal,
        });
      }

      const [resultado] = await conexion.query<ResultSetHeader>(
        `INSERT INTO ventas
          (cliente_id, trabajador_id, total, origen, estado)
         VALUES (?, ?, ?, ?, ?)`,
        [
          datos.cliente_id ?? null,
          datos.trabajador_id ?? null,
          total,
          datos.origen ?? 'Presencial',
          datos.estado,
        ],
      );

      const ventaId = resultado.insertId;

      for (const item of detalles) {
        await conexion.query(
          `INSERT INTO detalle_venta
            (venta_id, producto_id, cantidad, precio_unitario, subtotal)
           VALUES (?, ?, ?, ?, ?)`,
          [
            ventaId,
            item.producto_id,
            item.cantidad,
            item.precio_unitario,
            item.subtotal,
          ],
        );

        if (datos.estado === 'Completada') {
          await conexion.query(
            `UPDATE productos
             SET stock = stock - ?
             WHERE id = ?`,
            [item.cantidad, item.producto_id],
          );
        }
      }

      await conexion.commit();

      return {
        mensaje: 'Venta registrada correctamente.',
        id: ventaId,
        total,
        estado: datos.estado,
      };
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  // Eliminar una venta y devolver el stock si estaba completada
  async eliminarVenta(id: number) {
    const conexion = await this.db.getConnection();

    try {
      await conexion.beginTransaction();

      const [ventas] = await conexion.query<RowDataPacket[]>(
        `SELECT id, estado FROM ventas WHERE id = ? FOR UPDATE`,
        [id],
      );

      if (ventas.length === 0) {
        throw new Error('La venta no existe.');
      }

      const [detalles] = await conexion.query<RowDataPacket[]>(
        `SELECT producto_id, cantidad
         FROM detalle_venta
         WHERE venta_id = ?`,
        [id],
      );

      if (ventas[0].estado === 'Completada') {
        for (const item of detalles) {
          await conexion.query(
            `UPDATE productos
             SET stock = stock + ?
             WHERE id = ?`,
            [item.cantidad, item.producto_id],
          );
        }
      }

      await conexion.query(
        `DELETE FROM detalle_venta WHERE venta_id = ?`,
        [id],
      );

      await conexion.query(
        `DELETE FROM ventas WHERE id = ?`,
        [id],
      );

      await conexion.commit();

      return { mensaje: 'Venta eliminada correctamente.' };
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }
}
