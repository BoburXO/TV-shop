import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TvPanelType, TvResolution } from '../enums/tv.enums';

export class CreateTvDto {
  @ApiProperty({ example: 'Samsung 55" Crystal UHD', maxLength: 150 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({ example: 'Samsung', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  brand: string;

  @ApiProperty({ example: 'UE55AU7100', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  model: string;

  @ApiProperty({ example: 55, minimum: 10, maximum: 150, description: 'Ekran diagonali (dyuym)' })
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(10)
  @Max(150)
  screenSize: number;

  @ApiProperty({ enum: TvResolution, enumName: 'TvResolution', example: TvResolution.UHD_4K })
  @IsEnum(TvResolution)
  resolution: TvResolution;

  @ApiPropertyOptional({ enum: TvPanelType, enumName: 'TvPanelType', default: TvPanelType.LED })
  @IsOptional()
  @IsEnum(TvPanelType)
  panelType?: TvPanelType;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  smartTv?: boolean;

  @ApiProperty({ example: 4500000, minimum: 0, description: 'Narx (so‘m)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 12, minimum: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({ example: 'Wi-Fi, Bluetooth, HDR10+', maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/images/tv.jpg' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
