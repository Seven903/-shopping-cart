import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO para atualização do perfil do usuário.
 * Ambos os campos (name e avatar) são opcionais,
 * permitindo atualização parcial.
 */
export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'João Souza' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: 'data:image/png;base64,...' })
  @IsOptional()
  @IsString()
  avatar?: string;
}
