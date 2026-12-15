import { Injectable } from '@nestjs/common';
import { DuckSize, ShippingMode, PackageType, ProtectionType } from '../enums';
import { PackagingStrategy } from './package-strategy.interface';

@Injectable()
export class DefaultPackagingStrategy implements PackagingStrategy {
  determinePackageType(size: DuckSize): PackageType {
    switch (size) {
      case DuckSize.XLARGE:
      case DuckSize.LARGE:
        return PackageType.WOOD;
      case DuckSize.MEDIUM:
        return PackageType.CARDBOARD;
      case DuckSize.SMALL:
      case DuckSize.XSMALL:
        return PackageType.PLASTIC;
      default:
        throw new Error(`Unknown size: ${size}`);
    }
  }

  determineProtections(packageType: PackageType, shippingMode: ShippingMode): ProtectionType[] {
    const protections: ProtectionType[] = [];

    switch (shippingMode) {
      case ShippingMode.AIR:
        if (packageType === PackageType.WOOD || packageType === PackageType.CARDBOARD) {
          protections.push(ProtectionType.POLYSTYRENE_BALLS);
        } else if (packageType === PackageType.PLASTIC) {
          protections.push(ProtectionType.BUBBLE_WRAP_BAGS);
        }
        break;

      case ShippingMode.LAND:
        protections.push(ProtectionType.POLYSTYRENE_BALLS);
        break;

      case ShippingMode.SEA:
        protections.push(ProtectionType.MOISTURE_ABSORBING_BEADS);
        protections.push(ProtectionType.BUBBLE_WRAP_BAGS);
        break;

      default:
        throw new Error(`Unknown shipping mode: ${shippingMode}`);
    }

    return protections;
  }
}
