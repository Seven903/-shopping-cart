import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../database/models/user.model';

/** Chave usada pelo Reflector para acessar os metadados de papéis. */
export const ROLES_KEY = 'roles';

/**
 * Decorator que marca um handler ou classe com os papéis necessários para acesso.
 * Uso: @Roles(UserRole.ADMIN)
 * @param roles Lista de papéis permitidos
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
