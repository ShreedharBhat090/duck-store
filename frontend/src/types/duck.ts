export enum DuckColor {
  RED = 'Red',
  GREEN = 'Green',
  YELLOW = 'Yellow',
  BLACK = 'Black',
}

export enum DuckSize {
  XLARGE = 'XLarge',
  LARGE = 'Large',
  MEDIUM = 'Medium',
  SMALL = 'Small',
  XSMALL = 'XSmall',
}

export interface Duck {
  id: string;
  color: DuckColor;
  size: DuckSize;
  price: number;
  quantity: number;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDuckDto {
  color: DuckColor;
  size: DuckSize;
  price: number;
  quantity: number;
}

export interface UpdateDuckDto {
  price?: number;
  quantity?: number;
}
