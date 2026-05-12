import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator de parâmetro que extrai o usuário autenticado da requisição.
 * Uso: @CurrentUser() user ou @CurrentUser('id') userId.
 * Se uma string for passada, retorna apenas a propriedade correspondente.
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
