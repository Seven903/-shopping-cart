import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from '../../database/models/user.model';

/**
 * Módulo de usuários.
 * Registra o modelo User no Sequelize e expõe o controlador e serviço
 * para atualização de perfil e upload de avatar.
 */
@Module({
  imports: [SequelizeModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
