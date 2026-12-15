import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Duck, DuckColor, DuckSize } from '../warehouse/duck.entity';
import { CreateOrderDto, OrderItemDto } from './dto/order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { DefaultPackagingStrategy } from './packaging/default-packaging.strategy';
import { DefaultPricingStrategy } from './pricing/default-pricing.strategy';
import { PackagingStrategy } from './packaging/package-strategy.interface';
import { PricingStrategy } from './pricing/pricing-strategy.interface';

@Injectable()
export class StoreService {
  constructor(
    @InjectModel(Duck.name) private duckModel: Model<Duck>,
    private packagingStrategy: PackagingStrategy = new DefaultPackagingStrategy(),
    private pricingStrategy: PricingStrategy = new DefaultPricingStrategy(),
  ) {}

  async calculateOrderPrice(createOrderDto: CreateOrderDto): Promise<OrderResponseDto> {
    // Design decision: When multiple prices exist for the same color and size,
    // we use the lowest price as it benefits the customer and is the most competitive offering.
    // This is documented in the README.

    let totalBaseCost = 0;
    let totalQuantity = 0;
    let packageType: string | null = null;
    const allProtections: Set<string> = new Set();

    for (const item of createOrderDto.items) {
      // Find available ducks with matching color and size
      const availableDucks = await this.duckModel
        .find({
          color: item.color,
          size: item.size,
          deleted: false,
          quantity: { $gte: item.quantity },
        })
        .sort({ price: 1 })
        .exec();

      if (availableDucks.length === 0) {
        throw new BadRequestException(
          `Insufficient stock for ${item.color} ${item.size} ducks. Requested: ${item.quantity}`
        );
      }

      // Use the lowest price available
      const selectedDuck = availableDucks[0];
      const itemCost = selectedDuck.price * item.quantity;
      totalBaseCost += itemCost;
      totalQuantity += item.quantity;

      // Determine package type based on size
      const currentPackageType = this.packagingStrategy.determinePackageType(item.size);
      if (packageType === null) {
        packageType = currentPackageType;
      } else if (packageType !== currentPackageType) {
        // Design decision: If the order contains ducks of different sizes that require
        // different package types, we use the "largest" package type (Wood > Cardboard > Plastic)
        // to ensure all items are properly protected.
        packageType = this.getLargerPackageType(packageType, currentPackageType);
      }

      // Determine protections for this item
      const protections = this.packagingStrategy.determineProtections(
        currentPackageType,
        createOrderDto.shippingMode,
      );
      protections.forEach(p => allProtections.add(p));
    }

    // Calculate pricing
    const pricingResult = this.pricingStrategy.calculateTotal(
      totalBaseCost,
      totalQuantity,
      packageType!,
      createOrderDto.destinationCountry,
      createOrderDto.shippingMode,
    );

    return {
      packageType: packageType as any,
      protections: Array.from(allProtections) as any,
      totalToPay: pricingResult.total,
      breakdown: pricingResult.breakdown,
    };
  }

  private getLargerPackageType(type1: string, type2: string): string {
    const typeOrder = ['plastic', 'cardboard', 'wood'];
    const index1 = typeOrder.indexOf(type1);
    const index2 = typeOrder.indexOf(type2);
    return typeOrder[Math.max(index1, index2)];
  }
}
