import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { WarehouseService } from './warehouse.service';
import { CreateDuckDto } from './dto/create-duck.dto';
import { UpdateDuckDto } from './dto/update-duck.dto';
import { DuckResponseDto } from './dto/duck-response.dto';

@Controller('warehouse/ducks')
export class WarehouseController {
  constructor(private readonly warehouseService: WarehouseService) {}

  @Get()
  async findAll(): Promise<DuckResponseDto[]> {
    return this.warehouseService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<DuckResponseDto> {
    return this.warehouseService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createDuckDto: CreateDuckDto): Promise<DuckResponseDto> {
    return this.warehouseService.create(createDuckDto);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDuckDto: UpdateDuckDto,
  ): Promise<DuckResponseDto> {
    return this.warehouseService.update(id, updateDuckDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.warehouseService.remove(id);
  }
}
