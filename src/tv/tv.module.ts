import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TvController } from './tv.controller';
import { Tv, TvSchema } from './entities/tv.entity';
import { TvService } from './tv.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Tv.name, schema: TvSchema }])],
  controllers: [TvController],
  providers: [TvService],
  exports: [TvService],
})
export class TvModule {}
