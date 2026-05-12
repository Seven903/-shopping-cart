import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para renovação do access token.
 * Recebe o refresh token armazenado pelo cliente.
 */
export class RefreshDto {
  @ApiProperty({ example: 'abc123...' })
  @IsString()
  refreshToken: string;
}
