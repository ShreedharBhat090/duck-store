import { DuckColor, DuckSize } from '../duck.entity';

export class DuckResponseDto {
  id: string;
  color: DuckColor;
  size: DuckSize;
  price: number;
  quantity: number;
  deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
