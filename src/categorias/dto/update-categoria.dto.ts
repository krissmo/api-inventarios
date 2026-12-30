import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateCategoriaDto {
  @ApiPropertyOptional({ example: 'Periféricos' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  nombre?: string;

  @ApiPropertyOptional({ example: 'Teclados, mouse y monitores' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  descripcion?: string;
}
