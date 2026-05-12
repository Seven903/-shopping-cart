import {
  Table,
  Column,
  Model,
  HasMany,
  DataType,
} from 'sequelize-typescript';
import { OrderItem } from './order-item.model';

/**
 * Modelo que representa a tabela "products".
 * Contém informações do produto: nome, preço, descrição, imagem,
 * categoria, estoque, versão (para controle de concorrência) e
 * suporte a soft delete via campo deletedAt.
 */
@Table({ tableName: 'products', timestamps: true })
export class Product extends Model {
  @Column({ allowNull: false })
  name: string;

  @Column({ type: DataType.FLOAT, allowNull: false })
  price: number;

  @Column({ type: DataType.TEXT, allowNull: false })
  description: string;

  @Column({ allowNull: false })
  image: string;

  @Column({ allowNull: false })
  category: string;

  @Column({ type: DataType.INTEGER, defaultValue: 0, allowNull: false })
  stock: number;

  @Column({ type: DataType.INTEGER, defaultValue: 1, allowNull: false })
  version: number;

  @Column({ type: DataType.DATE, allowNull: true })
  deletedAt: Date;

  @HasMany(() => OrderItem)
  orderItems: OrderItem[];
}
