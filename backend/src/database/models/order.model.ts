import {
  Table,
  Column,
  Model,
  ForeignKey,
  BelongsTo,
  HasMany,
  DataType,
} from 'sequelize-typescript';
import { User } from './user.model';
import { OrderItem } from './order-item.model';

/**
 * Enumeração dos possíveis status de um pedido.
 * - PENDING: aguardando confirmação
 * - CONFIRMED: confirmado
 * - SHIPPED: enviado
 * - DELIVERED: entregue
 * - CANCELLED: cancelado
 */
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

/**
 * Modelo que representa a tabela "orders".
 * Armazena o pedido realizado por um usuário, com valor total,
 * status atual e relacionamento com os itens do pedido.
 */
@Table({ tableName: 'orders', timestamps: true })
export class Order extends Model {
  @ForeignKey(() => User)
  @Column({ allowNull: false })
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column({ type: DataType.FLOAT, allowNull: false })
  total: number;

  @Column({
    type: DataType.ENUM(...Object.values(OrderStatus)),
    defaultValue: OrderStatus.PENDING,
    allowNull: false,
  })
  status: OrderStatus;

  @HasMany(() => OrderItem)
  items: OrderItem[];
}
