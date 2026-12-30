import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TvPanelType, TvResolution } from '../enums/tv.enums';

export class QueryTvDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({ description: 'Brend bo‘yicha filter (aniq moslik, katta-kichik harf farqsiz)' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  brand?: string;

  @ApiPropertyOptional({ enum: TvResolution, enumName: 'TvResolution' })
  @IsOptional()
  @IsEnum(TvResolution)
  resolution?: TvResolution;

  @ApiPropertyOptional({ enum: TvPanelType, enumName: 'TvPanelType' })
  @IsOptional()
  @IsEnum(TvPanelType)
  panelType?: TvPanelType;

  @ApiPropertyOptional({ description: 'Smart TV bo‘yicha filter' })
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  smartTv?: boolean;

  @ApiPropertyOptional({ description: 'Minimal narx' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Maksimal narx' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Nom yoki model bo‘yicha qidiruv (qisman moslik)' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
