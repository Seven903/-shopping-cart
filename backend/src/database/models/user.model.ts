import {
  Table,
  Column,
  Model,
  HasMany,
  HasOne,
  DataType,
} from 'sequelize-typescript';
import { Order } from './order.model';
import { RefreshToken } from './refresh-token.model';

/**
 * Enumeração dos papéis (roles) de usuário do sistema.
 * - USER: usuário comum
 * - ADMIN: administrador com acesso a rotas restritas
 */
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

/**
 * Modelo que representa a tabela "users".
 * Contém dados cadastrais do usuário: nome, e-mail, senha hashizada,
 * papel (role), avatar e relacionamentos com pedidos e refresh tokens.
 */
@Table({ tableName: 'users', timestamps: true })
export class User extends Model {
  @Column({ allowNull: false })
  name: string;

  @Column({ unique: true, allowNull: false })
  email: string;

  @Column({ allowNull: false })
  password: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserRole)),
    defaultValue: UserRole.USER,
    allowNull: false,
  })
  role: UserRole;

  @Column({ allowNull: true })
  avatar: string;

  @HasMany(() => Order)
  orders: Order[];

  @HasOne(() => RefreshToken)
  refreshToken: RefreshToken;
}
