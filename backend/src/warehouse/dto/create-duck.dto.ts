import { IsEnum, IsNumber, IsNotEmpty, Min } from 'class-validator';
import { DuckColor, DuckSize } from '../duck.entity';

export class CreateDuckDto {
  @IsEnum(DuckColor, { message: 'Color must be one of: Red, Green, Yellow, Black' })
  @IsNotEmpty()
  color: DuckColor;

  @IsEnum(DuckSize, { message: 'Size must be one of: XLarge, Large, Medium, Small, XSmall' })
  @IsNotEmpty()
  size: DuckSize;

  @IsNumber({}, { message: 'Price must be a number' })
  @IsNotEmpty()
  @Min(0, { message: 'Price must be non-negative' })
  price: number;

  @IsNumber({}, { message: 'Quantity must be a number' })
  @IsNotEmpty()
  @Min(0, { message: 'Quantity must be non-negative' })
  quantity: number;
}
