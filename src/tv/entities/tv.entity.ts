import { ApiProperty } from '@nestjs/swagger';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { TvPanelType, TvResolution } from '../enums/tv.enums';

export type TvDocument = HydratedDocument<Tv>;

@Schema({
  collection: 'tvs',
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform: (_doc, ret: Record<string, any>) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  },
})
export class Tv {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1' })
  id: string;

  @ApiProperty({ example: 'Samsung 55" Crystal UHD' })
  @Prop({ type: String, required: true, trim: true, maxlength: 150 })
  name: string;

  @ApiProperty({ example: 'Samsung' })
  @Prop({ type: String, required: true, trim: true, maxlength: 100, index: true })
  brand: string;

  @ApiProperty({ example: 'UE55AU7100' })
  @Prop({ type: String, required: true, trim: true, maxlength: 100 })
  model: string;

  @ApiProperty({ example: 55, description: 'Ekran diagonali (dyuym)' })
  @Prop({ type: Number, required: true, min: 10, max: 150 })
  screenSize: number;

  @ApiProperty({ enum: TvResolution, enumName: 'TvResolution', example: TvResolution.UHD_4K })
  @Prop({ type: String, enum: TvResolution, required: true })
  resolution: TvResolution;

  @ApiProperty({ enum: TvPanelType, enumName: 'TvPanelType', example: TvPanelType.LED })
  @Prop({ type: String, enum: TvPanelType, default: TvPanelType.LED })
  panelType: TvPanelType;

  @ApiProperty({ example: true })
  @Prop({ type: Boolean, default: true })
  smartTv: boolean;

  @ApiProperty({ example: 4500000, description: 'Narx (so‘m)' })
  @Prop({ type: Number, required: true, min: 0 })
  price: number;

  @ApiProperty({ example: 12, description: 'Omborda mavjud soni' })
  @Prop({ type: Number, default: 0, min: 0 })
  stock: number;

  @ApiProperty({ example: 'Wi-Fi, Bluetooth, HDR10+', required: false })
  @Prop({ type: String, trim: true, maxlength: 2000 })
  description?: string;

  @ApiProperty({ example: 'https://example.com/images/tv.jpg', required: false })
  @Prop({ type: String, trim: true })
  imageUrl?: string;

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  updatedAt: Date;
}

export const TvSchema = SchemaFactory.createForClass(Tv);
