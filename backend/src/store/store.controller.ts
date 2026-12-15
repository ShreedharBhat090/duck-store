import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { StoreService } from './store.service';
import { CreateOrderDto } from './dto/order.dto';
import { OrderResponseDto } from './dto/order-response.dto';

@Controller('store/orders')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Post('price')
  @HttpCode(HttpStatus.OK)
  async calculatePrice(@Body() createOrderDto: CreateOrderDto): Promise<OrderResponseDto> {
    return this.storeService.calculateOrderPrice(createOrderDto);
  }
}
