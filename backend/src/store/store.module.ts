import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';
import { DefaultPackagingStrategy } from './packaging/default-packaging.strategy';
import { DefaultPricingStrategy } from './pricing/default-pricing.strategy';
import { Duck, DuckSchema } from '../warehouse/duck.entity';

@Module({
  imports: [MongooseModule.forFeature([{ name: Duck.name, schema: DuckSchema }])],
  controllers: [StoreController],
  providers: [
    StoreService,
    DefaultPackagingStrategy,
    DefaultPricingStrategy,
  ],
})
export class StoreModule {}
