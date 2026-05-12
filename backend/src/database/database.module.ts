import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './models/user.model';
import { RefreshToken } from './models/refresh-token.model';
import { Product } from './models/product.model';
import { Order } from './models/order.model';
import { OrderItem } from './models/order-item.model';

/**
 * Módulo de banco de dados.
 * Configura a conexão Sequelize com SQLite de forma assíncrona,
 * registra todos os modelos da aplicação e os exporta para consumo
 * por outros módulos.
 */
@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'sqlite',
        storage: config.get('DATABASE_PATH', './data/shopping-cart.sqlite'),
        autoLoadModels: true,
        synchronize: true,
        logging: false,
      }),
    }),
    SequelizeModule.forFeature([User, RefreshToken, Product, Order, OrderItem]),
  ],
  exports: [SequelizeModule],
})
export class DatabaseModule {}
