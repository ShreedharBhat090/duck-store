import { PackageType, ProtectionType } from '../enums';
import { PricingBreakdown } from '../pricing/pricing-strategy.interface';

export class OrderResponseDto {
  packageType: PackageType;
  protections: ProtectionType[];
  totalToPay: number;
  breakdown: PricingBreakdown[];
}
