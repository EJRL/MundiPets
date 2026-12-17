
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
export class ProductosService {
  constructor(
    @Inject(MYSQL_POOL)
    private readonly db: Pool,
  ) {}

  // OBTENER TODOS LOS PRODUCTOS
  async obtenerTodos() {
    const [productos] = await this.db.query<RowDataPacket[]>(`
      SELECT
        p.id,
        p.nombre,
        p.descripcion,
        p.precio,
        p.stock,
        p.imagen,
        p.estado,
        p.categoria_id,
        c.nombre AS categoria
      FROM productos p
      LEFT JOIN categorias c
        ON p.categoria_id = c.id
      ORDER BY p.id DESC
    `);

    return productos;
  }

  // OBTENER UN PRODUCTO POR ID
  async obtenerUno(id: number) {
    const [productos] = await this.db.execute<RowDataPacket[]>(
      `SELECT
        p.id,
        p.nombre,
        p.descripcion,
        p.precio,
        p.stock,
        p.imagen,
        p.estado,
        p.categoria_id,
        c.nombre AS categoria
      FROM productos p
      LEFT JOIN categorias c
        ON p.categoria_id = c.id
      WHERE p.id = ?`,
      [id],
    );

    if (productos.length === 0) {
      throw new NotFoundException('Producto no encontrado');
    }

    return productos[0];
  }

  // VALIDAR LOS DATOS DEL PRODUCTO
  private validarProducto(datos: any) {
    if (
      !datos ||
      typeof datos.nombre !== 'string' ||
      !datos.nombre.trim()
    ) {
      throw new BadRequestException(
        'El nombre es obligatorio',
      );
    }

    if (
      !Number.isInteger(Number(datos.categoria_id)) ||
      Number(datos.categoria_id) <= 0
    ) {
      throw new BadRequestException(
        'Categoría inválida',
      );
    }

    if (
      !Number.isFinite(Number(datos.precio)) ||
      Number(datos.precio) < 0
    ) {
      throw new BadRequestException(
        'Precio inválido',
      );
    }

    if (
      !Number.isInteger(Number(datos.stock)) ||
      Number(datos.stock) < 0
    ) {
      throw new BadRequestException(
        'Stock inválido',
      );
    }
  }

  // REGISTRAR UN PRODUCTO
  async crear(datos: any) {
    this.validarProducto(datos);

    const [resultado] = await this.db.execute<ResultSetHeader>(
      `INSERT INTO productos
        (
          categoria_id,
          nombre,
          descripcion,
          precio,
          stock,
          imagen
        )
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        Number(datos.categoria_id),
        datos.nombre.trim(),
        datos.descripcion || '',
        Number(datos.precio),
        Number(datos.stock),
        datos.imagen || '',
      ],
    );

    return this.obtenerUno(resultado.insertId);
  }

  // ACTUALIZAR UN PRODUCTO
  async actualizar(id: number, datos: any) {
    await this.obtenerUno(id);

    this.validarProducto(datos);

    await this.db.execute(
      `UPDATE productos
       SET
         categoria_id = ?,
         nombre = ?,
         descripcion = ?,
         precio = ?,
         stock = ?,
         imagen = ?
       WHERE id = ?`,
      [
        Number(datos.categoria_id),
        datos.nombre.trim(),
        datos.descripcion || '',
        Number(datos.precio),
        Number(datos.stock),
        datos.imagen || '',
        id,
      ],
    );

    return this.obtenerUno(id);
  }

  // ELIMINACIÓN LÓGICA DE UN PRODUCTO
  async eliminar(id: number) {
    const producto = await this.obtenerUno(id);

    if (producto.estado === 'Inactivo') {
      throw new BadRequestException(
        'Este producto ya se encuentra inactivo',
      );
    }

    await this.db.execute(
      `UPDATE productos
       SET estado = 'Inactivo'
       WHERE id = ?`,
      [id],
    );

    return {
      mensaje: 'Producto desactivado correctamente',
    };
  }
}
