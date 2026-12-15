import { DefaultPackagingStrategy } from './default-packaging.strategy';
import { DuckSize, ShippingMode, PackageType, ProtectionType } from '../enums';

describe('DefaultPackagingStrategy', () => {
  let strategy: DefaultPackagingStrategy;

  beforeEach(() => {
    strategy = new DefaultPackagingStrategy();
  });

  describe('determinePackageType', () => {
    it('should return wood for XLarge ducks', () => {
      expect(strategy.determinePackageType(DuckSize.XLARGE)).toBe(PackageType.WOOD);
    });

    it('should return wood for Large ducks', () => {
      expect(strategy.determinePackageType(DuckSize.LARGE)).toBe(PackageType.WOOD);
    });

    it('should return cardboard for Medium ducks', () => {
      expect(strategy.determinePackageType(DuckSize.MEDIUM)).toBe(PackageType.CARDBOARD);
    });

    it('should return plastic for Small ducks', () => {
      expect(strategy.determinePackageType(DuckSize.SMALL)).toBe(PackageType.PLASTIC);
    });

    it('should return plastic for XSmall ducks', () => {
      expect(strategy.determinePackageType(DuckSize.XSMALL)).toBe(PackageType.PLASTIC);
    });
  });

  describe('determineProtections', () => {
    it('should add polystyrene balls for air shipment with wood package', () => {
      const protections = strategy.determineProtections(PackageType.WOOD, ShippingMode.AIR);
      expect(protections).toContain(ProtectionType.POLYSTYRENE_BALLS);
      expect(protections).toHaveLength(1);
    });

    it('should add polystyrene balls for air shipment with cardboard package', () => {
      const protections = strategy.determineProtections(PackageType.CARDBOARD, ShippingMode.AIR);
      expect(protections).toContain(ProtectionType.POLYSTYRENE_BALLS);
      expect(protections).toHaveLength(1);
    });

    it('should add bubble-wrap bags for air shipment with plastic package', () => {
      const protections = strategy.determineProtections(PackageType.PLASTIC, ShippingMode.AIR);
      expect(protections).toContain(ProtectionType.BUBBLE_WRAP_BAGS);
      expect(protections).toHaveLength(1);
    });

    it('should add polystyrene balls for land shipment with any package', () => {
      const protections = strategy.determineProtections(PackageType.WOOD, ShippingMode.LAND);
      expect(protections).toContain(ProtectionType.POLYSTYRENE_BALLS);
      expect(protections).toHaveLength(1);
    });

    it('should add moisture-absorbing beads and bubble-wrap bags for sea shipment', () => {
      const protections = strategy.determineProtections(PackageType.WOOD, ShippingMode.SEA);
      expect(protections).toContain(ProtectionType.MOISTURE_ABSORBING_BEADS);
      expect(protections).toContain(ProtectionType.BUBBLE_WRAP_BAGS);
      expect(protections).toHaveLength(2);
    });
  });
});
