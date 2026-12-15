import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WarehouseController } from './warehouse.controller';
import { WarehouseService } from './warehouse.service';
import { Duck, DuckSchema } from './duck.entity';

@Module({
  imports: [MongooseModule.forFeature([{ name: Duck.name, schema: DuckSchema }])],
  controllers: [WarehouseController],
  providers: [WarehouseService],
  exports: [WarehouseService],
})
export class WarehouseModule {}
