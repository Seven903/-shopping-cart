import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO interno para representar um item na resposta do pedido.
 */
class OrderItemResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  productId: number;

  @ApiProperty()
  productName: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  price: number;
}

/**
 * DTO para a resposta padronizada de um pedido.
 * Inclui id, userId, total, status, createdAt e a lista de itens.
 */
export class OrderResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  status: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: [OrderItemResponse] })
  items: OrderItemResponse[];
}
