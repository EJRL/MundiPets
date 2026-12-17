
import { Transform, Type } from 'class-transformer';

import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CrearProductoDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre debe ser un texto.' })
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio.' })
  @MaxLength(150, {
    message: 'El nombre no puede superar los 150 caracteres.',
  })
  nombre!: string;

  @Type(() => Number)
  @IsInt({ message: 'La categoría debe ser un número entero.' })
  @Min(1, { message: 'Debes seleccionar una categoría válida.' })
  categoria_id!: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El precio debe ser un número válido.' },
  )
  @Min(0, { message: 'El precio no puede ser negativo.' })
  precio!: number;

  @Type(() => Number)
  @IsInt({ message: 'El stock debe ser un número entero.' })
  @Min(0, { message: 'El stock no puede ser negativo.' })
  stock!: number;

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
  @MaxLength(500, {
    message: 'La dirección de la imagen es demasiado larga.',
  })
  imagen?: string;
}
