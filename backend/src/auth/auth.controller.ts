
import {
  Controller,
  Post,
  Get,
  Body,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBody,
} from '@nestjs/swagger';

import type { Request } from 'express';
import { AuthService } from './auth.service';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'correo@ejemplo.com' },
        password: { type: 'string', example: 'MiPassword123' },
      },
      required: ['email', 'password'],
    },
  })
  iniciarSesion(
    @Body() datos: { email: string; password: string },
    @Req() request: Request,
  ) {
    const ip = request.ip || 'No disponible';
    const browser = request.headers['user-agent'] || 'No disponible';

    return this.authService.iniciarSesion(
      datos.email,
      datos.password,
      {
        ip,
        browser: String(browser),
      },
    );
  }

  @Post('recuperar')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'correo@ejemplo.com' },
      },
      required: ['email'],
    },
  })
  solicitarRecuperacion(
    @Body() datos: { email: string },
  ) {
    return this.authService.solicitarRecuperacion(
      datos.email,
    );
  }

  @Post('verificar-codigo')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'correo@ejemplo.com' },
        codigo: { type: 'string', example: '123456' },
      },
      required: ['email', 'codigo'],
    },
  })
  verificarCodigo(
    @Body() datos: { email: string; codigo: string },
  ) {
    return this.authService.verificarCodigoRecuperacion(
      datos.email,
      datos.codigo,
    );
  }

  @Post('restablecer')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'correo@ejemplo.com' },
        codigo: { type: 'string', example: '123456' },
        nuevaPassword: { type: 'string', example: 'NuevaPassword123' },
      },
      required: ['email', 'codigo', 'nuevaPassword'],
    },
  })
  restablecerContrasena(
    @Body() datos: {
      email: string;
      codigo: string;
      nuevaPassword: string;
    },
  ) {
    return this.authService.restablecerContrasena(
      datos.email,
      datos.codigo,
      datos.nuevaPassword,
    );
  }

  @Post('logout')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        usuarioId: { type: 'number', example: 1 },
      },
      required: ['usuarioId'],
    },
  })
  cerrarSesion(
    @Body() datos: { usuarioId: number },
    @Req() request: Request,
  ) {
    const ip = request.ip || 'No disponible';
    const browser = request.headers['user-agent'] || 'No disponible';

    return this.authService.registrarSalida(
      Number(datos.usuarioId),
      {
        ip,
        browser: String(browser),
      },
    );
  }

  @Get('logs')
  obtenerLogs() {
    return this.authService.obtenerLogs();
  }
}