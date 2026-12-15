
import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { TrabajadoresService } from './trabajadores.service';
import type { Trabajador } from './trabajadores.service';

@Controller('trabajadores')
export class TrabajadoresController {
  constructor(
    private readonly trabajadoresService: TrabajadoresService,
  ) {}

  // LISTAR TODOS
@Get()
async obtenerTodos(): Promise<Trabajador[]> {
  return this.trabajadoresService.obtenerTodos();
}

// OBTENER UNO POR ID
@Get(':id')
async obtenerUno(
  @Param('id', ParseIntPipe) id: number,
): Promise<Trabajador> {
  return this.trabajadoresService.obtenerUno(id);
}
  // REGISTRAR TRABAJADOR Y SU CUENTA
  @Post()
  crear(@Body() datos: {
    documento?: string;
    nombre: string;
    correo: string;
    telefono?: string;
    cargo?: string;
    direccion?: string;
    fechaIngreso?: string;
    password: string;
  }) {
    return this.trabajadoresService.crear(datos);
  }

// EDITAR TRABAJADOR
@Put(':id')
actualizar(
  @Param('id', ParseIntPipe) id: number,
  @Body() datos: {
    nombre: string;
    correo: string;
    telefono?: string;
    cargo?: string;
    direccion?: string;
    fechaIngreso?: string;
    estado: 'Activo' | 'Inactivo';
  },
) {
  return this.trabajadoresService.actualizar(id, datos);
}
  // CAMBIAR ESTADO
  @Patch(':id/estado')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: { estado: 'Activo' | 'Inactivo' },
  ) {
    return this.trabajadoresService.cambiarEstado(id, datos.estado);
  }

  // ELIMINAR (DESACTIVAR) TRABAJADOR
@Delete(':id')
eliminar(@Param('id', ParseIntPipe) id: number) {
  return this.trabajadoresService.cambiarEstado(id, 'Inactivo');
}
}
