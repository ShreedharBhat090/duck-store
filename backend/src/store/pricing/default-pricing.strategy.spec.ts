import { DefaultPricingStrategy } from './default-pricing.strategy';
import { PackageType, ShippingMode } from '../enums';

describe('DefaultPricingStrategy', () => {
  let strategy: DefaultPricingStrategy;

  beforeEach(() => {
    strategy = new DefaultPricingStrategy();
  });

  describe('calculateTotal', () => {
    it('should calculate total without any discounts or increments', () => {
      const result = strategy.calculateTotal(10, 50, PackageType.CARDBOARD, 'Canada', ShippingMode.LAND);
      
      expect(result.subtotal).toBe(500);
      expect(result.breakdown).toHaveLength(2); // destination fee + land shipment fee
    });

    it('should apply 20% discount for orders over 100 units', () => {
      const result = strategy.calculateTotal(10, 150, PackageType.CARDBOARD, 'Canada', ShippingMode.LAND);
      
      const discount = result.breakdown.find(b => b.description.includes('Quantity discount'));
      expect(discount).toBeDefined();
      expect(discount?.amount).toBe(300); // 500 * 0.20
      expect(discount?.type).toBe('discount');
    });

    it('should not apply quantity discount for orders of 100 units or less', () => {
      const result = strategy.calculateTotal(10, 100, PackageType.CARDBOARD, 'Canada', ShippingMode.LAND);
      
      const discount = result.breakdown.find(b => b.description.includes('Quantity discount'));
      expect(discount).toBeUndefined();
    });

    it('should add 5% for wood package', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.WOOD, 'Canada', ShippingMode.LAND);
      
      const woodFee = result.breakdown.find(b => b.description.includes('Wood package'));
      expect(woodFee).toBeDefined();
      expect(woodFee?.amount).toBe(50); // 1000 * 0.05
      expect(woodFee?.type).toBe('increment');
    });

    it('should add 10% for plastic package', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.PLASTIC, 'Canada', ShippingMode.LAND);
      
      const plasticFee = result.breakdown.find(b => b.description.includes('Plastic package'));
      expect(plasticFee).toBeDefined();
      expect(plasticFee?.amount).toBe(100); // 1000 * 0.10
      expect(plasticFee?.type).toBe('increment');
    });

    it('should apply 1% discount for cardboard package', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'Canada', ShippingMode.LAND);
      
      const cardboardDiscount = result.breakdown.find(b => b.description.includes('Cardboard package'));
      expect(cardboardDiscount).toBeDefined();
      expect(cardboardDiscount?.amount).toBe(10); // 1000 * 0.01
      expect(cardboardDiscount?.type).toBe('discount');
    });

    it('should add 18% for USA destination', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'USA', ShippingMode.LAND);
      
      const countryFee = result.breakdown.find(b => b.description.includes('USA'));
      expect(countryFee).toBeDefined();
      expect(countryFee?.amount).toBe(180); // 1000 * 0.18
    });

    it('should add 13% for Bolivia destination', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'Bolivia', ShippingMode.LAND);
      
      const countryFee = result.breakdown.find(b => b.description.includes('Bolivia'));
      expect(countryFee).toBeDefined();
      expect(countryFee?.amount).toBe(130); // 1000 * 0.13
    });

    it('should add 19% for India destination', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'India', ShippingMode.LAND);
      
      const countryFee = result.breakdown.find(b => b.description.includes('India'));
      expect(countryFee).toBeDefined();
      expect(countryFee?.amount).toBe(190); // 1000 * 0.19
    });

    it('should add 15% for other destinations', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'France', ShippingMode.LAND);
      
      const countryFee = result.breakdown.find(b => b.description.includes('France'));
      expect(countryFee).toBeDefined();
      expect(countryFee?.amount).toBe(150); // 1000 * 0.15
    });

    it('should add $400 for sea shipment', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'Canada', ShippingMode.SEA);
      
      const seaFee = result.breakdown.find(b => b.description.includes('Sea shipment'));
      expect(seaFee).toBeDefined();
      expect(seaFee?.amount).toBe(400);
    });

    it('should add $10 per unit for land shipment', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'Canada', ShippingMode.LAND);
      
      const landFee = result.breakdown.find(b => b.description.includes('Land shipment'));
      expect(landFee).toBeDefined();
      expect(landFee?.amount).toBe(100); // 10 * 10
    });

    it('should add $30 per unit for air shipment', () => {
      const result = strategy.calculateTotal(100, 10, PackageType.CARDBOARD, 'Canada', ShippingMode.AIR);
      
      const airFee = result.breakdown.find(b => b.description.includes('Air shipment fee'));
      expect(airFee).toBeDefined();
      expect(airFee?.amount).toBe(300); // 30 * 10
    });

    it('should apply 15% discount on air fee for orders over 1000 units', () => {
      const result = strategy.calculateTotal(100, 1100, PackageType.CARDBOARD, 'Canada', ShippingMode.AIR);
      
      const airDiscount = result.breakdown.find(b => b.description.includes('Air shipment discount'));
      expect(airDiscount).toBeDefined();
      expect(airDiscount?.amount).toBe(4950); // (30 * 1100) * 0.15
      expect(airDiscount?.type).toBe('discount');
    });

    it('should not apply air discount for orders of 1000 units or less', () => {
      const result = strategy.calculateTotal(100, 1000, PackageType.CARDBOARD, 'Canada', ShippingMode.AIR);
      
      const airDiscount = result.breakdown.find(b => b.description.includes('Air shipment discount'));
      expect(airDiscount).toBeUndefined();
    });

    it('should round total to 2 decimal places', () => {
      const result = strategy.calculateTotal(10.99, 1, PackageType.CARDBOARD, 'Canada', ShippingMode.LAND);
      
      expect(result.total).toBeCloseTo(10.99 * 1.15 + 10, 2);
    });

    it('should correctly calculate complex scenario with multiple rules', () => {
      // Scenario: 200 units at $10 each, wood package, USA, air shipment
      const result = strategy.calculateTotal(10, 200, PackageType.WOOD, 'USA', ShippingMode.AIR);
      
      // Base: 200 * 10 = 2000
      // Quantity discount: 2000 * 0.20 = 400
      // After discount: 1600
      // Wood fee: 1600 * 0.05 = 80
      // After wood: 1680
      // USA fee: 1680 * 0.18 = 302.4
      // After USA: 1982.4
      // Air fee: 200 * 30 = 6000
      // Total: 7982.4
      
      expect(result.subtotal).toBe(2000);
      expect(result.total).toBeCloseTo(7982.4, 2);
    });
  });
});
