import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export enum DuckColor {
  RED = 'Red',
  GREEN = 'Green',
  YELLOW = 'Yellow',
  BLACK = 'Black',
}

export enum DuckSize {
  XLARGE = 'XLarge',
  LARGE = 'Large',
  MEDIUM = 'Medium',
  SMALL = 'Small',
  XSMALL = 'XSmall',
}

@Schema({ timestamps: true })
export class Duck extends Document {
  @Prop({ required: true, enum: DuckColor })
  color: DuckColor;

  @Prop({ required: true, enum: DuckSize })
  size: DuckSize;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ required: true, type: Number, min: 0 })
  quantity: number;

  @Prop({ required: true, default: false, index: true })
  deleted: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const DuckSchema = SchemaFactory.createForClass(Duck);

DuckSchema.index({ color: 1, size: 1, price: 1, deleted: 1 }, { unique: true, partialFilterExpression: { deleted: false } });
