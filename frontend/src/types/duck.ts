export const DuckColor = {
  RED: 'Red',
  GREEN: 'Green',
  YELLOW: 'Yellow',
  BLACK: 'Black',
} as const;

export type DuckColor = typeof DuckColor[keyof typeof DuckColor];

export const DuckSize = {
  XLARGE: 'XLarge',
  LARGE: 'Large',
  MEDIUM: 'Medium',
  SMALL: 'Small',
  XSMALL: 'XSmall',
} as const;

export type DuckSize = typeof DuckSize[keyof typeof DuckSize];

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
