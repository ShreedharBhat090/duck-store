import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { WarehouseService } from './warehouse.service';
import { Duck, DuckColor, DuckSize } from './duck.entity';
import { CreateDuckDto } from './dto/create-duck.dto';
import { Model } from 'mongoose';

describe('WarehouseService (concurrent merge tests)', () => {
  let service: WarehouseService;
  let duckModel: Model<Duck>;

  const mockDuckModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findById: jest.fn(),
  };

  let mockDuckInstance: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WarehouseService,
        {
          provide: getModelToken(Duck.name),
          useValue: mockDuckModel,
        },
      ],
    }).compile();

    service = module.get<WarehouseService>(WarehouseService);
    duckModel = module.get<Model<Duck>>(getModelToken(Duck.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('merge operations', () => {
    it('should merge quantities when existing duck is found', async () => {
      const createDuckDto: CreateDuckDto = {
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 50,
      };

      const existingDuck = {
        _id: '1',
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 100,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockDuckModel.findOneAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(existingDuck),
      });

      const result = await service.create(createDuckDto);

      expect(mockDuckModel.findOneAndUpdate).toHaveBeenCalledWith(
        {
          color: DuckColor.RED,
          size: DuckSize.LARGE,
          price: 10,
          deleted: false,
        },
        { $inc: { quantity: 50 } },
        { new: true }
      );
      expect(result).toBeDefined();
    });

    it('should create new duck when no existing duck is found', async () => {
      const createDuckDto: CreateDuckDto = {
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 50,
      };

      mockDuckModel.findOneAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const newDuck = {
        _id: '2',
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 50,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Override the model to return our mock instance
      (duckModel as any).prototype.save = jest.fn().mockResolvedValue(newDuck);

      const result = await service.create(createDuckDto);

      expect(result.quantity).toBe(50);
    });
  });
});
