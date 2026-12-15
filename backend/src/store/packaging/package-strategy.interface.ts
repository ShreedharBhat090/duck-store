import { DuckSize, ShippingMode, PackageType, ProtectionType } from '../enums';

export interface PackagingStrategy {
  determinePackageType(size: DuckSize): PackageType;
  determineProtections(packageType: PackageType, shippingMode: ShippingMode): ProtectionType[];
}
