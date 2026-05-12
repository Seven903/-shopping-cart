import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { Product } from '../../database/models/product.model';

/**
 * Módulo de produtos.
 * Registra o modelo Product no Sequelize e expõe o controlador
 * e serviço para operações CRUD de produtos.
 */
@Module({
  imports: [SequelizeModule.forFeature([Product])],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
