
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

import { MascotasService } from './mascotas.service';
import { CrearMascotaDto } from './dto/crear-mascota.dto';

@Controller('mascotas')
export class MascotasController {
  constructor(
    private readonly mascotasService: MascotasService,
  ) {}

  @Get()
  obtenerTodas() {
    return this.mascotasService.obtenerTodas();
  }

  @Get(':id')
  obtenerUna(@Param('id', ParseIntPipe) id: number) {
    return this.mascotasService.obtenerUna(id);
  }

  @Post()
  crear(@Body() datos: CrearMascotaDto) {
    return this.mascotasService.crear(datos);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: CrearMascotaDto,
  ) {
    return this.mascotasService.actualizar(id, datos);
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.mascotasService.eliminar(id);
  }
}
