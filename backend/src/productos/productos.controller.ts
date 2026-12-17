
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

import { ProductosService } from './productos.service';
import { CrearProductoDto } from './dto/crear-producto.dto';

@Controller('productos')
export class ProductosController {
  constructor(
    private readonly productosService: ProductosService,
  ) {}

  // OBTENER TODOS LOS PRODUCTOS
  @Get()
  obtenerTodos() {
    return this.productosService.obtenerTodos();
  }

  // OBTENER UN PRODUCTO POR ID
  @Get(':id')
  obtenerUno(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.productosService.obtenerUno(id);
  }

  // REGISTRAR UN PRODUCTO
  @Post()
  crear(
    @Body() datos: CrearProductoDto,
  ) {
    return this.productosService.crear(datos);
  }

  // ACTUALIZAR UN PRODUCTO
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: CrearProductoDto,
  ) {
    return this.productosService.actualizar(id, datos);
  }

  // ELIMINAR UN PRODUCTO
  @Delete(':id')
  eliminar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.productosService.eliminar(id);
  }
}
