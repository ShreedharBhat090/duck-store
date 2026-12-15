import { Injectable } from '@nestjs/common';
import { PackageType, ShippingMode } from '../enums';
import { PricingStrategy, PricingBreakdown, PricingResult } from './pricing-strategy.interface';

@Injectable()
export class DefaultPricingStrategy implements PricingStrategy {
  calculateTotal(
    baseCost: number,
    quantity: number,
    packageType: PackageType,
    destinationCountry: string,
    shippingMode: ShippingMode,
  ): PricingResult {
    const breakdown: PricingBreakdown[] = [];
    let total = baseCost * quantity;
    const subtotal = total;

    // Quantity discount: more than 100 units → 20% discount
    if (quantity > 100) {
      const discount = total * 0.20;
      total -= discount;
      breakdown.push({
        description: 'Quantity discount (20% for orders > 100 units)',
        amount: discount,
        type: 'discount',
      });
    }

    // Package type adjustments
    switch (packageType) {
      case PackageType.WOOD:
        const woodFee = total * 0.05;
        total += woodFee;
        breakdown.push({
          description: 'Wood package fee (5%)',
          amount: woodFee,
          type: 'increment',
        });
        break;
      case PackageType.PLASTIC:
        const plasticFee = total * 0.10;
        total += plasticFee;
        breakdown.push({
          description: 'Plastic package fee (10%)',
          amount: plasticFee,
          type: 'increment',
        });
        break;
      case PackageType.CARDBOARD:
        const cardboardDiscount = total * 0.01;
        total -= cardboardDiscount;
        breakdown.push({
          description: 'Cardboard package discount (1%)',
          amount: cardboardDiscount,
          type: 'discount',
        });
        break;
    }

    // Destination country adjustments
    const countryRates: Record<string, number> = {
      USA: 0.18,
      Bolivia: 0.13,
      India: 0.19,
    };

    const countryRate = countryRates[destinationCountry] ?? 0.15;
    const countryFee = total * countryRate;
    total += countryFee;
    breakdown.push({
      description: `Destination fee for ${destinationCountry} (${(countryRate * 100).toFixed(0)}%)`,
      amount: countryFee,
      type: 'increment',
    });

    // Shipping mode adjustments
    switch (shippingMode) {
      case ShippingMode.SEA:
        const seaFee = 400;
        total += seaFee;
        breakdown.push({
          description: 'Sea shipment fee ($400)',
          amount: seaFee,
          type: 'increment',
        });
        break;
      case ShippingMode.LAND:
        const landFee = 10 * quantity;
        total += landFee;
        breakdown.push({
          description: `Land shipment fee ($10 per unit)`,
          amount: landFee,
          type: 'increment',
        });
        break;
      case ShippingMode.AIR:
        let airFee = 30 * quantity;
        if (quantity > 1000) {
          const airDiscount = airFee * 0.15;
          airFee -= airDiscount;
          breakdown.push({
            description: 'Air shipment discount (15% for orders > 1000 units)',
            amount: airDiscount,
            type: 'discount',
          });
        }
        total += airFee;
        breakdown.push({
          description: `Air shipment fee ($30 per unit)`,
          amount: airFee,
          type: 'increment',
        });
        break;
    }

    // Round to 2 decimal places for monetary precision
    total = Math.round(total * 100) / 100;

    return {
      subtotal,
      total,
      breakdown,
    };
  }
}
