import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { WarehouseService } from './warehouse.service';
import { Duck, DuckColor, DuckSize } from './duck.entity';
import { CreateDuckDto } from './dto/create-duck.dto';
import { UpdateDuckDto } from './dto/update-duck.dto';
import { Model } from 'mongoose';

describe('WarehouseService', () => {
  let service: WarehouseService;
  let duckModel: Model<Duck>;

  const mockDuck = {
    _id: '1',
    color: DuckColor.RED,
    size: DuckSize.LARGE,
    price: 10,
    quantity: 100,
    deleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    save: jest.fn(),
  };

  const mockDuckModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    db: {
      startSession: jest.fn(),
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

  describe('findAll', () => {
    it('should return all non-deleted ducks sorted by quantity descending', async () => {
      mockDuckModel.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([mockDuck]),
      });

      const result = await service.findAll();

      expect(mockDuckModel.find).toHaveBeenCalledWith({ deleted: false });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });
  });

  describe('findOne', () => {
    it('should return a duck by id', async () => {
      mockDuckModel.findOne.mockResolvedValue(mockDuck);

      const result = await service.findOne('1');

      expect(mockDuckModel.findOne).toHaveBeenCalledWith({ _id: '1', deleted: false });
      expect(result.id).toBe('1');
    });

    it('should throw NotFoundException if duck not found', async () => {
      mockDuckModel.findOne.mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new duck if no matching duck exists', async () => {
      const createDuckDto: CreateDuckDto = {
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 100,
      };

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };

      mockDuckModel.db.startSession.mockResolvedValue(mockSession);
      mockDuckModel.findOne.mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
      });

      const newDuck = { ...mockDuck, _id: '2' };
      mockDuckModel.create = jest.fn().mockResolvedValue(newDuck);

      const result = await service.create(createDuckDto);

      expect(mockSession.startTransaction).toHaveBeenCalled();
      expect(mockSession.commitTransaction).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
    });

    it('should merge quantities if matching duck exists', async () => {
      const createDuckDto: CreateDuckDto = {
        color: DuckColor.RED,
        size: DuckSize.LARGE,
        price: 10,
        quantity: 50,
      };

      const mockSession = {
        startTransaction: jest.fn(),
        commitTransaction: jest.fn(),
        abortTransaction: jest.fn(),
        endSession: jest.fn(),
      };

      mockDuckModel.db.startSession.mockResolvedValue(mockSession);
      mockDuckModel.findOne.mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockDuck),
        }),
      });

      const updatedDuck = { ...mockDuck, quantity: 150 };
      mockDuckModel.findByIdAndUpdate.mockReturnValue({
        session: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(updatedDuck),
        }),
      });

      const result = await service.create(createDuckDto);

      expect(mockDuckModel.findByIdAndUpdate).toHaveBeenCalledWith(
        mockDuck._id,
        { $inc: { quantity: 50 } },
        { new: true, session: mockSession },
      );
      expect(result.quantity).toBe(150);
    });
  });

  describe('update', () => {
    it('should update duck price and quantity', async () => {
      const updateDuckDto: UpdateDuckDto = {
        price: 15,
        quantity: 200,
      };

      mockDuckModel.findOne.mockResolvedValue(mockDuck);
      mockDuckModel.findByIdAndUpdate.mockResolvedValue({
        ...mockDuck,
        price: 15,
        quantity: 200,
      });

      const result = await service.update('1', updateDuckDto);

      expect(mockDuckModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '1',
        { $set: updateDuckDto },
        { new: true },
      );
      expect(result.price).toBe(15);
      expect(result.quantity).toBe(200);
    });

    it('should throw NotFoundException if duck not found', async () => {
      mockDuckModel.findOne.mockResolvedValue(null);

      await expect(service.update('999', { price: 15 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should logically delete a duck', async () => {
      mockDuckModel.findOne.mockResolvedValue(mockDuck);
      mockDuckModel.findByIdAndUpdate.mockResolvedValue({ ...mockDuck, deleted: true });

      await service.remove('1');

      expect(mockDuckModel.findByIdAndUpdate).toHaveBeenCalledWith('1', { deleted: true });
    });

    it('should throw NotFoundException if duck not found', async () => {
      mockDuckModel.findOne.mockResolvedValue(null);

      await expect(service.remove('999')).rejects.toThrow(NotFoundException);
    });
  });
});
