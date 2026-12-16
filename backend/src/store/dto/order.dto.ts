import { IsEnum, IsString, IsNumber, IsNotEmpty, Min, ArrayNotEmpty } from 'class-validator';
import { DuckColor, DuckSize } from '../../warehouse/duck.entity';
import { ShippingMode } from '../enums';

export class OrderItemDto {
  @IsEnum(DuckColor, { message: 'Color must be one of: Red, Green, Yellow, Black' })
  @IsNotEmpty()
  color: DuckColor;

  @IsEnum(DuckSize, { message: 'Size must be one of: XLarge, Large, Medium, Small, XSmall' })
  @IsNotEmpty()
  size: DuckSize;

  @IsNumber({}, { message: 'Quantity must be a number' })
  @IsNotEmpty()
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}

export class CreateOrderDto {
  @ArrayNotEmpty()
  items: OrderItemDto[];

  @IsString()
  @IsNotEmpty()
  destinationCountry: string;

  @IsEnum(ShippingMode, { message: 'Shipping mode must be one of: Land, Air, Sea' })
  @IsNotEmpty()
  shippingMode: ShippingMode;
}
