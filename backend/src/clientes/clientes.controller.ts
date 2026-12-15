
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { ClientesService } from './clientes.service';

@Controller('clientes')
export class ClientesController {
  constructor(
    private readonly clientesService: ClientesService,
  ) {}

  @Get()
  obtenerTodos() {
    return this.clientesService.obtenerTodos();
  }

  @Get(':id')
  obtenerUno(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.obtenerUno(id);
  }

  // REGISTRAR CLIENTE NORMAL
  @Post()
  crear(@Body() datos: any) {
    return this.clientesService.crear(datos);
  }

  // REGISTRAR CLIENTE CON CUENTA
  @Post('registrar-cuenta')
  registrarCuenta(@Body() datos: any) {
    return this.clientesService.registrarCuenta(datos);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: any,
  ) {
    return this.clientesService.actualizar(id, datos);
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.eliminar(id);
  }
}
