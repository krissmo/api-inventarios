import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoriaDto {
  @ApiProperty({
    example: 'Electrónica',
    description: 'Nombre único de la categoría',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(80)
  nombre: string;

  @ApiPropertyOptional({
    example: 'Dispositivos, cables y accesorios de cómputo',
    description: 'Descripción opcional de la categoría',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  descripcion?: string;
}
