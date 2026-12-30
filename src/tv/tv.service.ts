import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { CreateTvDto } from './dto/create-tv.dto';
import { QueryTvDto } from './dto/query-tv.dto';
import { UpdateTvDto } from './dto/update-tv.dto';
import { Tv, TvDocument } from './entities/tv.entity';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class TvService {
  constructor(@InjectModel(Tv.name) private readonly tvModel: Model<TvDocument>) {}

  async create(dto: CreateTvDto): Promise<TvDocument> {
    const tv = new this.tvModel(dto);
    return tv.save();
  }

  async findAll(query: QueryTvDto) {
    const {
      page = 1,
      limit = 10,
      brand,
      resolution,
      panelType,
      smartTv,
      minPrice,
      maxPrice,
      search,
    } = query;

    const filter: Record<string, any> = {};

    if (brand) {
      filter.brand = new RegExp(`^${escapeRegex(brand)}$`, 'i');
    }
    if (resolution) {
      filter.resolution = resolution;
    }
    if (panelType) {
      filter.panelType = panelType;
    }
    if (smartTv !== undefined) {
      filter.smartTv = smartTv;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {
        ...(minPrice !== undefined && { $gte: minPrice }),
        ...(maxPrice !== undefined && { $lte: maxPrice }),
      };
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { model: regex }];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.tvModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.tvModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<TvDocument> {
    this.assertValidId(id);

    const tv = await this.tvModel.findById(id).exec();
    if (!tv) {
      throw new NotFoundException(`TV not found: ${id}`);
    }
    return tv;
  }

  async update(id: string, dto: UpdateTvDto): Promise<TvDocument> {
    this.assertValidId(id);

    const tv = await this.tvModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
    if (!tv) {
      throw new NotFoundException(`TV not found: ${id}`);
    }
    return tv;
  }

  async remove(id: string): Promise<TvDocument> {
    this.assertValidId(id);

    const tv = await this.tvModel.findByIdAndDelete(id).exec();
    if (!tv) {
      throw new NotFoundException(`TV not found: ${id}`);
    }
    return tv;
  }

  private assertValidId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Invalid id: ${id}`);
    }
  }
}
