import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ClientSession } from 'mongoose';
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
    const session = await this.duckModel.db.startSession();
    session.startTransaction();

    try {
      const existingDuck = await this.duckModel
        .findOne({
          color: createDuckDto.color,
          size: createDuckDto.size,
          price: createDuckDto.price,
          deleted: false,
        })
        .session(session)
        .exec();

      if (existingDuck) {
        const updatedDuck = await this.duckModel
          .findByIdAndUpdate(
            existingDuck._id,
            { $inc: { quantity: createDuckDto.quantity } },
            { new: true, session }
          )
          .exec();

        await session.commitTransaction();
        return this.toResponseDto(updatedDuck);
      }

      const newDuck = new this.duckModel(createDuckDto);
      const savedDuck = await newDuck.save({ session });

      await session.commitTransaction();
      return this.toResponseDto(savedDuck);
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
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

    const updatedDuck = await this.duckModel
      .findByIdAndUpdate(id, { $set: updateDuckDto }, { new: true })
      .exec();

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
