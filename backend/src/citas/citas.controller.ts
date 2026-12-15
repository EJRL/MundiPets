
import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { CitasService } from './citas.service';

@Controller('citas')
export class CitasController {
  constructor(private readonly citasService: CitasService) {}

  @Get()
  obtenerTodas() {
    return this.citasService.obtenerTodas();
  }

  @Get('opciones')
  obtenerOpciones() {
    return this.citasService.obtenerOpciones();
  }

  @Get(':id')
  obtenerUna(@Param('id', ParseIntPipe) id: number) {
    return this.citasService.obtenerUna(id);
  }

  @Post()
  crear(@Body() datos: any) {
    return this.citasService.crear(datos);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: any,
  ) {
    return this.citasService.actualizar(id, datos);
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number) {
    return this.citasService.cancelar(id);
  }
}
