import { PackageType, ShippingMode } from '../enums';

export interface PricingBreakdown {
  description: string;
  amount: number;
  type: 'discount' | 'increment';
}

export interface PricingResult {
  subtotal: number;
  total: number;
  breakdown: PricingBreakdown[];
}

export interface PricingStrategy {
  calculateTotal(
    baseCost: number,
    quantity: number,
    packageType: PackageType,
    destinationCountry: string,
    shippingMode: ShippingMode,
  ): PricingResult;
}
