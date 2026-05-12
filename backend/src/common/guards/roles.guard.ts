import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../database/models/user.model';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Guard de autorização baseado em papéis (roles).
 * Verifica se o usuário autenticado possui um dos papéis exigidos
 * pelo decorator @Roles aplicado ao handler ou à classe.
 * Se nenhum papel for exigido, permite o acesso livremente.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Acesso restrito a administradores');
    }

    return true;
  }
}
