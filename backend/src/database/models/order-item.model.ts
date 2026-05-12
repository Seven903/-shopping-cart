import {
  Table,
  Column,
  Model,
  ForeignKey,
  BelongsTo,
  DataType,
} from 'sequelize-typescript';
import { Order } from './order.model';
import { Product } from './product.model';

/**
 * Modelo que representa a tabela "order_items" (itens do pedido).
 * Associa um produto a um pedido, registrando a quantidade comprada
 * e o preço praticado no momento da venda.
 */
@Table({ tableName: 'order_items', timestamps: true })
export class OrderItem extends Model {
  @ForeignKey(() => Order)
  @Column({ allowNull: false })
  orderId: number;

  @BelongsTo(() => Order)
  order: Order;

  @ForeignKey(() => Product)
  @Column({ allowNull: false })
  productId: number;

  @BelongsTo(() => Product)
  product: Product;

  @Column({ type: DataType.INTEGER, allowNull: false })
  quantity: number;

  @Column({ type: DataType.FLOAT, allowNull: false })
  price: number;
}
