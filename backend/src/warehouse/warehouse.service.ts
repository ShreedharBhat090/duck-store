import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Duck, DuckColor, DuckSize } from './duck.entity';
import { CreateDuckDto } from './dto/create-duck.dto';
import { UpdateDuckDto } from './dto/update-duck.dto';
import { DuckResponseDto } from './dto/duck-response.dto';

@Injectable()
export class WarehouseService {
  constructor(
    @InjectModel(Duck.name) private duckModel: Model<Duck>,
  ) {}

  async findAll(): Promise<DuckResponseDto[]> {
    const ducks = await this.duckModel
      .find({ deleted: false })
      .sort({ quantity: -1 })
      .exec();

    return ducks.map(duck => this.toResponseDto(duck));
  }

  async findOne(id: string): Promise<DuckResponseDto> {
    const duck = await this.duckModel.findOne({ _id: id, deleted: false }).exec();
    if (!duck) {
      throw new NotFoundException(`Duck with ID ${id} not found`);
    }
    return this.toResponseDto(duck);
  }

  async create(createDuckDto: CreateDuckDto): Promise<DuckResponseDto> {
    // Use findOneAndUpdate with upsert for atomic merge operation
    // This handles the merge rule at the database level
    const updatedDuck = await this.duckModel.findOneAndUpdate(
      {
        color: createDuckDto.color,
        size: createDuckDto.size,
        price: createDuckDto.price,
        deleted: false,
      },
      { $inc: { quantity: createDuckDto.quantity } },
      { new: true }
    ).exec();

    if (updatedDuck) {
      // Existing duck found and quantity merged
      return this.toResponseDto(updatedDuck);
    }

    // No existing duck, create new one
    const newDuck = new this.duckModel(createDuckDto);
    const savedDuck = await newDuck.save();
    return this.toResponseDto(savedDuck);
  }

  async update(id: string, updateDuckDto: UpdateDuckDto): Promise<DuckResponseDto> {
    const duck = await this.duckModel.findOne({ _id: id, deleted: false }).exec();
    if (!duck) {
      throw new NotFoundException(`Duck with ID ${id} not found`);
    }

    const allowedUpdates: (keyof UpdateDuckDto)[] = ['price', 'quantity'];
    const updates = Object.keys(updateDuckDto).filter(
      key => allowedUpdates.includes(key as keyof UpdateDuckDto)
    );

    if (updates.length === 0) {
      return this.toResponseDto(duck);
    }

    const filteredUpdate: Record<string, any> = {};
    updates.forEach(key => {
      const value = updateDuckDto[key as keyof UpdateDuckDto];
      if (value !== undefined && typeof value === 'number') {
        filteredUpdate[key] = value;
      }
    });

    const updatedDuck = await this.duckModel
      .findByIdAndUpdate(id, { $set: filteredUpdate }, { new: true })
      .exec();

    if (!updatedDuck) {
      throw new NotFoundException('Failed to update duck');
    }

    return this.toResponseDto(updatedDuck);
  }

  async remove(id: string): Promise<void> {
    const duck = await this.duckModel.findOne({ _id: id, deleted: false }).exec();
    if (!duck) {
      throw new NotFoundException(`Duck with ID ${id} not found`);
    }

    await this.duckModel.findByIdAndUpdate(id, { deleted: true }).exec();
  }

  private toResponseDto(duck: Duck): DuckResponseDto {
    return {
      id: duck._id.toString(),
      color: duck.color,
      size: duck.size,
      price: duck.price,
      quantity: duck.quantity,
      deleted: duck.deleted,
      createdAt: duck.createdAt,
      updatedAt: duck.updatedAt,
    };
  }
}
