
import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { VentasService } from './ventas.service';

@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  // Consultar ventas
  @Get()
  obtenerVentas() {
    return this.ventasService.obtenerVentas();
  }

  // Registrar venta
  @Post()
  crearVenta(@Body() datos: {
    cliente_id?: number | null;
    trabajador_id?: number | null;
    origen?: 'Presencial' | 'Web';
    estado: 'Pendiente' | 'Completada';
    productos: {
      producto_id: number;
      cantidad: number;
    }[];
  }) {
    return this.ventasService.crearVenta(datos);
  }

  // Eliminar venta
  @Delete(':id')
  eliminarVenta(@Param('id', ParseIntPipe) id: number) {
    return this.ventasService.eliminarVenta(id);
  }
}
