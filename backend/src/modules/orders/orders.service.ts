import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, fn, col } from 'sequelize';
import { Order } from '../../database/models/order.model';
import { OrderItem } from '../../database/models/order-item.model';
import { Product } from '../../database/models/product.model';
import { CreateOrderDto } from './dto/create-order.dto';

/**
 * Parâmetros de paginação para histórico de pedidos.
 */
interface PaginationParams {
  page?: number;
  limit?: number;
}

/**
 * Serviço de pedidos.
 * Implementa a criação de pedidos com controle de concorrência no estoque
 * (otimistic locking via versão do produto) e consulta paginada de pedidos do usuário.
 */
@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order) private orderModel: typeof Order,
    @InjectModel(OrderItem) private orderItemModel: typeof OrderItem,
    @InjectModel(Product) private productModel: typeof Product,
  ) {}

  /**
   * Cria um novo pedido para o usuário autenticado.
   * Valida existência dos produtos, disponibilidade de estoque com
   * controle de concorrência e persiste pedido + itens em transação.
   * @param userId ID do usuário
   * @param dto Dados do pedido (lista de itens com productId e quantity)
   * @returns Pedido criado com itens e dados dos produtos
   * @throws BadRequestException se produto não existir ou estoque insuficiente
   * @throws ConflictException se houver concorrência no estoque
   */
  async create(userId: number, dto: CreateOrderDto) {
    const productIds = [...new Set(dto.items.map((i) => i.productId))];
    const products = await this.productModel.findAll({
      where: { id: { [Op.in]: productIds }, deletedAt: null },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Um ou mais produtos não existem');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of dto.items) {
      const product = productMap.get(item.productId)!;
      if (item.quantity > product.stock) {
        throw new BadRequestException(
          `Estoque insuficiente para "${product.name}". Disponível: ${product.stock}`,
        );
      }
    }

    const total = dto.items.reduce((acc, item) => {
      const product = productMap.get(item.productId)!;
      return acc + product.price * item.quantity;
    }, 0);

    const order = await this.orderModel.sequelize!.transaction(async (t) => {
      for (const item of dto.items) {
        const product = productMap.get(item.productId)!;

        const [updated] = await this.productModel.update(
          {
            stock: product.stock - item.quantity,
            version: product.version + 1,
          } as any,
          {
            where: {
              id: item.productId,
              version: product.version,
              stock: { [Op.gte]: item.quantity },
            },
            transaction: t,
          },
        );

        if (updated === 0) {
          throw new ConflictException(
            `Concorrência detectada no produto "${product.name}". Tente novamente.`,
          );
        }
      }

      const o = await this.orderModel.create(
        { userId, total } as any,
        { transaction: t },
      );

      for (const item of dto.items) {
        await this.orderItemModel.create(
          {
            orderId: o.id,
            productId: item.productId,
            quantity: item.quantity,
            price: productMap.get(item.productId)!.price,
          } as any,
          { transaction: t },
        );
      }

      return o;
    });

    return this.orderModel.findByPk(order.id, {
      include: [
        { model: OrderItem, include: [{ model: Product, attributes: ['name'] }] },
      ],
    });
  }

  /**
   * Retorna o histórico de pedidos de um usuário com paginação.
   * @param userId ID do usuário
   * @param pagination.page Número da página (padrão: 1)
   * @param pagination.limit Itens por página (padrão: 10, máximo: 50)
   * @returns Lista paginada de pedidos com itens e metadados
   */
  async findByUser(userId: number, pagination: PaginationParams = {}) {
    const page = Math.max(1, pagination.page || 1);
    const limit = Math.min(50, Math.max(1, pagination.limit || 10));
    const offset = (page - 1) * limit;

    const where = { userId };

    const { count: total, rows: data } = await this.orderModel.findAndCountAll({
      where,
      offset,
      limit,
      include: [
        { model: OrderItem, include: [{ model: Product, attributes: ['name'] }] },
      ],
      order: [['createdAt', 'DESC']],
    });

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Busca um pedido específico pelo ID, verificando se pertence ao usuário.
   * @param id ID do pedido
   * @param userId ID do usuário (para validação de propriedade)
   * @returns Dados do pedido com itens
   * @throws NotFoundException se o pedido não existir ou não pertencer ao usuário
   */
  async findById(id: number, userId: number) {
    const order = await this.orderModel.findOne({
      where: { id, userId },
      include: [
        { model: OrderItem, include: [{ model: Product, attributes: ['name'] }] },
      ],
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    return order;
  }
}
