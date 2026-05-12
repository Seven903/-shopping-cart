import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Product } from '../../database/models/product.model';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

/**
 * Parâmetros de paginação e filtro para listagem de produtos.
 */
interface FindAllParams {
  page?: number;
  limit?: number;
  category?: string;
}

/**
 * Serviço de produtos.
 * Implementa as operações de CRUD com suporte a paginação,
 * filtro por categoria e soft delete (exclusão lógica).
 */
@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product) private productModel: typeof Product,
  ) {}

  /**
   * Lista produtos com paginação e filtro opcional por categoria.
   * @param params.page Número da página (padrão: 1)
   * @param params.limit Itens por página (padrão: 12, máximo: 100)
   * @param params.category Filtro por categoria (opcional)
   * @returns Lista paginada de produtos com metadados
   */
  async findAll(params: FindAllParams = {}) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 12));
    const offset = (page - 1) * limit;

    const where: any = { deletedAt: null };
    if (params.category) {
      where.category = params.category;
    }

    const { count: total, rows: data } = await this.productModel.findAndCountAll({
      where,
      offset,
      limit,
      order: [['id', 'ASC']],
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Busca um produto pelo ID (excluindo soft-deleted).
   * @param id ID do produto
   * @returns Dados do produto
   * @throws NotFoundException se o produto não existir
   */
  async findById(id: number) {
    const product = await this.productModel.findOne({
      where: { id, deletedAt: null },
    });
    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }
    return product;
  }

  /**
   * Cria um novo produto.
   * @param dto Dados do produto
   * @returns Produto criado
   */
  async create(dto: CreateProductDto) {
    return this.productModel.create(dto as any);
  }

  /**
   * Atualiza um produto existente.
   * @param id ID do produto
   * @param dto Dados parciais para atualização
   * @returns Produto atualizado
   * @throws NotFoundException se o produto não existir
   */
  async update(id: number, dto: UpdateProductDto) {
    await this.findById(id);
    await this.productModel.update(dto as any, { where: { id } });
    return this.findById(id);
  }

  /**
   * Remove um produto logicamente (soft delete).
   * @param id ID do produto
   * @throws NotFoundException se o produto não existir
   */
  async softRemove(id: number) {
    await this.findById(id);
    await this.productModel.update(
      { deletedAt: new Date() } as any,
      { where: { id } },
    );
    return { message: 'Produto removido' };
  }
}
