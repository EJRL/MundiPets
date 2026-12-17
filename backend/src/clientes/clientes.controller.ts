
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

import { CrearClienteDto } from './dto/crear-cliente.dto';
import {
  RegistrarCuentaClienteDto,
  ValidarCaptchaDto,
} from './dto/registrar-cuenta-cliente.dto';

@Controller('clientes')
export class ClientesController {
  constructor(
    private readonly clientesService: ClientesService,
  ) {}

  // OBTENER TODOS LOS CLIENTES
  @Get()
  obtenerTodos() {
    return this.clientesService.obtenerTodos();
  }

  // GENERAR DESAFÍO CAPTCHA
  @Get('captcha/desafio')
  obtenerDesafioCaptcha() {
    return this.clientesService.obtenerDesafioCaptcha();
  }

  // VALIDAR SELECCIÓN DEL CAPTCHA
  @Post('captcha/validar')
  validarCaptcha(
    @Body() datos: ValidarCaptchaDto,
  ) {
    return this.clientesService.validarDesafioCaptcha(
      datos.captchaId,
      datos.captchaSeleccion,
    );
  }

  // OBTENER UN CLIENTE
  @Get(':id')
  obtenerUno(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.obtenerUno(id);
  }

  // REGISTRAR CLIENTE NORMAL
  @Post()
  crear(@Body() datos: CrearClienteDto) {
    return this.clientesService.crear(datos);
  }

  // REGISTRAR CLIENTE CON CUENTA Y CAPTCHA
  @Post('registrar-cuenta')
  registrarCuenta(
    @Body() datos: RegistrarCuentaClienteDto,
  ) {
    return this.clientesService.registrarCuenta(datos);
  }

  // ACTUALIZAR CLIENTE
  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: CrearClienteDto,
  ) {
    return this.clientesService.actualizar(id, datos);
  }

  // ELIMINAR CLIENTE
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.eliminar(id);
  }
}
