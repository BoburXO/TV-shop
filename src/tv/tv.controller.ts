import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTvDto } from './dto/create-tv.dto';
import { QueryTvDto } from './dto/query-tv.dto';
import { TvListResponseDto } from './dto/tv-list-response.dto';
import { UpdateTvDto } from './dto/update-tv.dto';
import { Tv } from './entities/tv.entity';
import { TvService } from './tv.service';

@ApiTags('TVs')
@Controller('tvs')
export class TvController {
  constructor(private readonly tvService: TvService) {}

  @Post()
  @ApiOperation({ summary: 'Yangi TV qo‘shish' })
  @ApiCreatedResponse({ type: Tv, description: 'TV yaratildi' })
  @ApiBadRequestResponse({ description: 'Validatsiya xatosi' })
  create(@Body() dto: CreateTvDto) {
    return this.tvService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'TVlar ro‘yxati (pagination, filter, qidiruv)' })
  @ApiOkResponse({ type: TvListResponseDto })
  findAll(@Query() query: QueryTvDto) {
    return this.tvService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta TVni ID bo‘yicha olish' })
  @ApiParam({ name: 'id', description: 'TV ObjectId', example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @ApiOkResponse({ type: Tv })
  @ApiBadRequestResponse({ description: 'ID noto‘g‘ri formatda' })
  @ApiNotFoundResponse({ description: 'TV topilmadi' })
  findOne(@Param('id') id: string) {
    return this.tvService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'TVni qisman yangilash' })
  @ApiParam({ name: 'id', description: 'TV ObjectId', example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @ApiOkResponse({ type: Tv, description: 'TV yangilandi' })
  @ApiBadRequestResponse({ description: 'Validatsiya yoki ID xatosi' })
  @ApiNotFoundResponse({ description: 'TV topilmadi' })
  update(@Param('id') id: string, @Body() dto: UpdateTvDto) {
    return this.tvService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'TVni o‘chirish' })
  @ApiParam({ name: 'id', description: 'TV ObjectId', example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  @ApiOkResponse({ type: Tv, description: 'O‘chirilgan TV' })
  @ApiBadRequestResponse({ description: 'ID noto‘g‘ri formatda' })
  @ApiNotFoundResponse({ description: 'TV topilmadi' })
  remove(@Param('id') id: string) {
    return this.tvService.remove(id);
  }
}
