import {
  IsString,
  IsNumber,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO para criação de um novo produto.
 * Valida todos os campos obrigatórios (nome, preço, descrição, imagem, categoria)
 * e opcionais (estoque).
 */
export class CreateProductDto {
  @ApiProperty({ example: 'Teclado Mecânico' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ example: 399.9 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'Descrição do produto...' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'https://picsum.photos/seed/keyboard/400/400' })
  @IsString()
  image: string;

  @ApiProperty({ example: 'Periféricos' })
  @IsString()
  category: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;
}
