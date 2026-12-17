
import { Transform } from 'class-transformer';

import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsUUID,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  ArrayUnique,
} from 'class-validator';

// DATOS PARA REGISTRAR LA CUENTA DEL CLIENTE
export class RegistrarCuentaClienteDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre debe ser un texto.' })
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'El documento debe ser un texto.' })
  documento?: string | null;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString({ message: 'El correo debe ser un texto.' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio.' })
  @IsEmail({}, { message: 'El correo electrónico no es válido.' })
  correo: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser un texto.' })
  telefono?: string | null;

  @IsOptional()
  @IsString({ message: 'La dirección debe ser un texto.' })
  direccion?: string | null;

  @IsString({ message: 'La contraseña debe ser un texto.' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres.',
  })
  password: string;

  @IsUUID('4', {
    message: 'El desafío CAPTCHA no es válido.',
  })
  captchaId: string;
}

// DATOS PARA VALIDAR LAS IMÁGENES DEL CAPTCHA
export class ValidarCaptchaDto {
  @IsUUID('4', {
    message: 'El desafío CAPTCHA no es válido.',
  })
  captchaId: string;

  @IsArray({
    message: 'Debes seleccionar las imágenes del CAPTCHA.',
  })
  @ArrayMinSize(1, {
    message: 'Selecciona las imágenes solicitadas.',
  })
  @ArrayMaxSize(9, {
    message: 'La selección del CAPTCHA no es válida.',
  })
  @ArrayUnique({
    message: 'No puedes seleccionar una imagen repetida.',
  })
  @IsString({
    each: true,
    message: 'La selección contiene imágenes no válidas.',
  })
  captchaSeleccion: string[];
}
