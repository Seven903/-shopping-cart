import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

/**
 * DTO para atualização parcial de um produto.
 * Todos os campos são opcionais, herdando as validações de CreateProductDto.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
