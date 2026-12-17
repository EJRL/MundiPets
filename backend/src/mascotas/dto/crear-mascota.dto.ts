
import { Transform } from 'class-transformer';

import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsIn,
  MaxLength,
  Min,
} from 'class-validator';

export class CrearMascotaDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre debe ser un texto.' })
  @IsNotEmpty({ message: 'El nombre de la mascota es obligatorio.' })
  @MaxLength(150, {
    message: 'El nombre no puede superar los 150 caracteres.',
  })
  nombre!: string;

  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined
      ? null
      : Number(value),
  )
  @IsInt({ message: 'El cliente seleccionado no es válido.' })
  @Min(1, {
    message: 'El cliente seleccionado debe ser válido.',
  })
  cliente_id?: number | null;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La especie debe ser un texto.' })
  @MaxLength(50, {
    message: 'La especie no puede superar los 50 caracteres.',
  })
  especie?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La raza debe ser un texto.' })
  @MaxLength(100, {
    message: 'La raza no puede superar los 100 caracteres.',
  })
  raza?: string;

  @IsOptional()
  @Transform(({ value }) =>
    value === null || value === undefined
      ? value
      : String(value).trim(),
  )
  @IsString({ message: 'La edad debe ser un texto o número.' })
  @MaxLength(30, {
    message: 'La edad no puede superar los 30 caracteres.',
  })
  edad?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El sexo debe ser un texto.' })
  @MaxLength(30, {
    message: 'El sexo no puede superar los 30 caracteres.',
  })
  sexo?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La descripción debe ser un texto.' })
  @MaxLength(1000, {
    message: 'La descripción no puede superar los 1000 caracteres.',
  })
  descripcion?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La imagen debe ser un texto.' })
  @MaxLength(2000, {
    message: 'La dirección de la imagen es demasiado larga.',
  })
  imagen?: string;

  @IsString({ message: 'Debes seleccionar un estado válido.' })
  @IsIn(
    ['Disponible', 'Adoptada', 'No disponible'],
    { message: 'El estado de la mascota no es válido.' },
  )
  estado!: string;
}
