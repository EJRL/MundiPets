
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CrearClienteDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre debe ser un texto.' })
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  nombre: string;

  @IsOptional()
  @IsString({ message: 'El documento debe ser un texto.' })
  documento?: string | null;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'El correo electrónico no es válido.' })
  correo?: string | null;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser un texto.' })
  telefono?: string | null;

  @IsOptional()
  @IsString({ message: 'La dirección debe ser un texto.' })
  direccion?: string | null;
}
