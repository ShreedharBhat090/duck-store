import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { WarehouseService } from './warehouse.service';
import { Duck, DuckColor, DuckSize } from './duck.entity';
import { CreateDuckDto } from './dto/create-duck.dto';
import { Model } from 'mongoose';

describe('WarehouseService (concurrent merge tests)', () => {
  let service: WarehouseService;
  let duckModel: Model<Duck>;

  const mockSession = {
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    abortTransaction: jest.fn(),
    endSession: jest.fn(),
  };

  const mockDuckModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    db: {
      startSession: jest.fn().mockResolvedValue(mockSession),
    },
  };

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

  describe('concurrent create operations', () => {
    it('should handle concurrent add requests for the same duck correctly', async () => {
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

      // Mock the session to return the same duck for both requests
      mockDuckModel.findOne.mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(existingDuck),
        }),
      });

      // Mock findByIdAndUpdate to return updated duck with incremented quantity
      let updateCount = 0;
      mockDuckModel.findByIdAndUpdate.mockImplementation(() => {
        updateCount++;
        return {
          session: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              ...existingDuck,
              quantity: 100 + (updateCount * 50),
            }),
          }),
        };
      });

      // Simulate concurrent requests
      const promises = [
        service.create(createDuckDto),
        service.create(createDuckDto),
        service.create(createDuckDto),
      ];

      const results = await Promise.all(promises);

      // Verify all requests succeeded
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result.color).toBe(DuckColor.RED);
        expect(result.size).toBe(DuckSize.LARGE);
      });

      // Verify transaction handling
      expect(mockSession.startTransaction).toHaveBeenCalledTimes(3);
      expect(mockSession.commitTransaction).toHaveBeenCalledTimes(3);
      expect(mockSession.endSession).toHaveBeenCalledTimes(3);
    });

    it('should create new duck when no existing duck is found (concurrent)', async () => {
      const createDuckDto: CreateDuckDto = {
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 50,
      };

      mockDuckModel.findOne.mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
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

      mockDuckModel.create = jest.fn().mockResolvedValue(newDuck);

      const result = await service.create(createDuckDto);

      expect(result.quantity).toBe(50);
      expect(mockDuckModel.create).toHaveBeenCalled();
    });

    it('should abort transaction on error during concurrent operation', async () => {
      const createDuckDto: CreateDuckDto = {
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 50,
      };

      mockDuckModel.findOne.mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockRejectedValue(new Error('Database error')),
        }),
      });

      await expect(service.create(createDuckDto)).rejects.toThrow('Database error');
      expect(mockSession.abortTransaction).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
    });
  });
});
