import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { User } from '../../database/models/user.model';
import { UpdateProfileDto } from './dto/update-profile.dto';
import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Serviço de usuários.
 * Gerencia atualização de perfil (nome, avatar base64) e
 * processamento de upload de foto com redimensionamento via Sharp.
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User) private userModel: typeof User,
    private config: ConfigService,
  ) {}

  /**
   * Atualiza nome e/ou avatar do usuário.
   * @param userId ID do usuário
   * @param dto Dados opcionais de nome e avatar (base64)
   * @returns Dados atualizados do usuário
   * @throws NotFoundException se o usuário não existir
   */
  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const updates: any = {};
    if (dto.name !== undefined) updates.name = dto.name;
    if (dto.avatar !== undefined) updates.avatar = dto.avatar;

    await this.userModel.update(updates, { where: { id: userId } });

    return this.userModel.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'avatar'],
    });
  }

  /**
   * Atualiza apenas o campo avatar do usuário (após upload de arquivo).
   * @param userId ID do usuário
   * @param avatarUrl URL pública do avatar
   * @returns Dados atualizados do usuário
   */
  async updateAvatar(userId: number, avatarUrl: string) {
    await this.userModel.update(
      { avatar: avatarUrl } as any,
      { where: { id: userId } },
    );

    return this.userModel.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'avatar'],
    });
  }

  /**
   * Processa e salva o avatar redimensionando para 256x256 e convertendo para WebP.
   * @param userId ID do usuário (usado no nome do arquivo)
   * @param file Arquivo enviado via multer
   * @returns URL pública do avatar processado
   */
  async processAndSaveAvatar(userId: number, file: Express.Multer.File): Promise<string> {
    const uploadDir = this.config.get('UPLOAD_DIR', './uploads');
    const filename = `avatar-${userId}-${Date.now()}.webp`;
    const outputPath = path.join(uploadDir, filename);

    await sharp(file.path)
      .resize(256, 256, { fit: 'cover', position: 'center' })
      .webp({ quality: 80 })
      .toFile(outputPath);

    fs.unlink(file.path, () => {});

    return `/uploads/${filename}`;
  }
}
