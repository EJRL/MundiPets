
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { FacturasService } from './facturas.service';

@Controller('facturas')
export class FacturasController {
  constructor(
    private readonly facturasService: FacturasService,
  ) {}

  // Consultar todas las facturas
  @Get()
  obtenerFacturas() {
    return this.facturasService.obtenerFacturas();
  }

  // Consultar una factura por ID
  @Get(':id')
  obtenerFactura(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.facturasService.obtenerFactura(id);
  }

  // Generar factura desde una venta
  @Post()
  crearFactura(
    @Body()
    datos: {
      cliente_id: number;
      venta_id: number;
    },
  ) {
    return this.facturasService.crearFactura(datos);
  }

  // Anular factura
  @Patch(':id/anular')
  anularFactura(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.facturasService.anularFactura(id);
  }
}
