import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../../../database/models/user.model';

/**
 * Interface que define a estrutura do payload decodificado do JWT.
 */
interface JwtPayload {
  sub: number;
  email: string;
}

/**
 * Estratégia JWT do Passport.
 * Extrai o token do header Authorization (Bearer), valida a assinatura
 * e consulta o usuário no banco. O objeto retornado é injetado em request.user.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectModel(User) private userModel: typeof User,
    config: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET'),
    });
  }

  /**
   * Valida o payload do JWT e retorna os dados do usuário.
   * @param payload Payload decodificado contendo sub (userId) e email
   * @returns Dados públicos do usuário
   * @throws UnauthorizedException se o usuário não existir
   */
  async validate(payload: JwtPayload) {
    const user = await this.userModel.findByPk(payload.sub, {
      attributes: ['id', 'name', 'email', 'role', 'avatar'],
    });

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    return user.get({ plain: true });
  }
}
