import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard de autenticação JWT.
 * Estende o AuthGuard do Passport com a estratégia 'jwt'.
 * Sobrescreve handleRequest para lançar uma exceção padronizada
 * quando o token é inválido, ausente ou expirado.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Token inválido ou expirado');
    }
    return user;
  }
}
