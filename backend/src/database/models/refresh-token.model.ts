import {
  Table,
  Column,
  Model,
  ForeignKey,
  BelongsTo,
  DataType,
} from 'sequelize-typescript';
import { User } from './user.model';

/**
 * Modelo que representa a tabela "refresh_tokens".
 * Armazena tokens de atualização JWT associados a um usuário,
 * permitindo renovar o access token sem reautenticação.
 */
@Table({ tableName: 'refresh_tokens', timestamps: true })
export class RefreshToken extends Model {
  @Column({ unique: true, allowNull: false })
  token: string;

  @ForeignKey(() => User)
  @Column({ unique: true, allowNull: false })
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column({ type: DataType.DATE, allowNull: false })
  expiresAt: Date;
}
