import { ApiProperty } from '@nestjs/swagger';
import { Tv } from '../entities/tv.entity';

export class TvListMeta {
  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 5 })
  totalPages: number;
}

export class TvListResponseDto {
  @ApiProperty({ type: () => [Tv] })
  data: Tv[];

  @ApiProperty({ type: () => TvListMeta })
  meta: TvListMeta;
}
