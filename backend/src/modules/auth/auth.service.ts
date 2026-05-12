import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Op } from 'sequelize';
import { User } from '../../database/models/user.model';
import { RefreshToken } from '../../database/models/refresh-token.model';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

/**
 * Serviço de autenticação.
 * Gerencia o ciclo completo de identidade: registro, login, renovação
 * de tokens (refresh), logout e consulta de dados do usuário autenticado.
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User) private userModel: typeof User,
    @InjectModel(RefreshToken) private refreshTokenModel: typeof RefreshToken,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  /**
   * Cadastra um novo usuário.
   * @param dto Dados de registro (nome, e-mail, senha)
   * @returns Usuário criado com tokens de acesso e refresh
   * @throws ConflictException se o e-mail já estiver cadastrado
   */
  async register(dto: RegisterDto) {
    const exists = await this.userModel.findOne({
      where: { email: dto.email },
    });
    if (exists) {
      throw new ConflictException('Email já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.userModel.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });

    const tokens = await this.generateTokens(user.id, user.email);

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
      ...tokens,
    };
  }

  /**
   * Realiza o login do usuário.
   * @param dto Credenciais (e-mail e senha)
   * @returns Dados do usuário com tokens de acesso e refresh
   * @throws UnauthorizedException se as credenciais forem inválidas
   */
  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Email ou senha inválidos');
    }

    const tokens = await this.generateTokens(user.id, user.email);

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
      ...tokens,
    };
  }

  /**
   * Renova o access token usando um refresh token válido.
   * @param dto Objeto contendo o refresh token
   * @returns Novo par de tokens (access + refresh)
   * @throws UnauthorizedException se o refresh token for inválido ou expirado
   */
  async refresh(dto: RefreshDto) {
    const stored = await this.refreshTokenModel.findOne({
      where: { token: dto.refreshToken },
      include: [{ model: User, attributes: ['id', 'email'] }],
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    await stored.destroy();

    return this.generateTokens(stored.user.id, stored.user.email);
  }

  /**
   * Invalida todos os refresh tokens de um usuário (logout).
   * @param userId ID do usuário
   */
  async logout(userId: number) {
    await this.refreshTokenModel.destroy({ where: { userId } });
    return { message: 'Sessão encerrada' };
  }

  /**
   * Retorna os dados do usuário autenticado.
   * @param userId ID do usuário
   * @returns Dados do usuário (id, nome, e-mail, papel, avatar, createdAt)
   * @throws UnauthorizedException se o usuário não for encontrado
   */
  async me(userId: number) {
    const user = await this.userModel.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'avatar', 'createdAt'],
    });

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    return user;
  }

  /**
   * Gera um par de tokens (access + refresh) para o usuário.
   * @param userId ID do usuário
   * @param email E-mail do usuário
   * @returns Objeto contendo accessToken e refreshToken
   */
  private async generateTokens(userId: number, email: string) {
    const accessToken = this.jwt.sign({ sub: userId, email });

    const refreshToken = crypto.randomBytes(48).toString('hex');
    const refreshExpiresIn = this.config.get('JWT_REFRESH_EXPIRATION', '7d');

    const match = refreshExpiresIn.match(/^(\d+)([dhms])$/);
    let ms = 7 * 24 * 60 * 60 * 1000;
    if (match) {
      const n = parseInt(match[1], 10);
      const unit = match[2];
      const multipliers: Record<string, number> = {
        d: 24 * 60 * 60 * 1000,
        h: 60 * 60 * 1000,
        m: 60 * 1000,
        s: 1000,
      };
      ms = n * (multipliers[unit] || ms);
    }

    await this.refreshTokenModel.create({
      token: refreshToken,
      userId,
      expiresAt: new Date(Date.now() + ms),
    });

    return { accessToken, refreshToken };
  }
}
