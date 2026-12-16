import { IsNumber, Min, IsOptional } from 'class-validator';

export class UpdateDuckDto {
  @IsNumber({}, { message: 'Price must be a number' })
  @IsOptional()
  @Min(0, { message: 'Price must be non-negative' })
  price?: number;

  @IsNumber({}, { message: 'Quantity must be a number' })
  @IsOptional()
  @Min(0, { message: 'Quantity must be non-negative' })
  quantity?: number;
}
