import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { Order } from '../../database/models/order.model';
import { OrderItem } from '../../database/models/order-item.model';
import { Product } from '../../database/models/product.model';

/**
 * Módulo de pedidos.
 * Registra os modelos Order, OrderItem e Product no Sequelize
 * e expõe o controlador e serviço para criação e consulta de pedidos.
 */
@Module({
  imports: [SequelizeModule.forFeature([Order, OrderItem, Product])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
