import { IsEmail, IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para requisição de cadastro de novo usuário.
 * Valida nome, e-mail e senha (mín. 8 caracteres, deve conter letras e números).
 */
export class RegisterDto {
  @ApiProperty({ example: 'João Silva' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'joao@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Senha1234' })
  @IsString()
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  @Matches(/(?=.*[a-zA-Z])(?=.*[0-9])/, {
    message: 'Senha deve conter letras e números',
  })
  password: string;
}
