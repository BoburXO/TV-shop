import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateTvDto } from './dto/create-tv.dto';
import { QueryTvDto } from './dto/query-tv.dto';
import { UpdateTvDto } from './dto/update-tv.dto';
import { Tv } from './entities/tv.entity';
import { TvPanelType, TvResolution } from './enums/tv.enums';
import { TvService } from './tv.service';

const VALID_ID = '65f1a2b3c4d5e6f7a8b9c0d1';
const INVALID_ID = 'not-an-object-id';

const createDto: CreateTvDto = {
  name: 'Samsung 55 Crystal UHD',
  brand: 'Samsung',
  model: 'UE55AU7100',
  screenSize: 55,
  resolution: TvResolution.UHD_4K,
  panelType: TvPanelType.LED,
  smartTv: true,
  price: 4500000,
  stock: 12,
  description: 'Wi-Fi, HDR10+',
  imageUrl: 'https://example.com/tv.jpg',
};

const tvDoc = { id: VALID_ID, ...createDto };

/** Mongoose query: awaitable via `exec()` */
function execOnly(result: unknown, error?: Error) {
  return {
    exec: error
      ? jest.fn().mockRejectedValue(error)
      : jest.fn().mockResolvedValue(result),
  };
}

/** Mongoose chainable query: find().sort().skip().limit().exec() */
function chainQuery(result: unknown, error?: Error) {
  const chain: any = {
    sort: jest.fn(),
    skip: jest.fn(),
    limit: jest.fn(),
    exec: error
      ? jest.fn().mockRejectedValue(error)
      : jest.fn().mockResolvedValue(result),
  };
  chain.sort.mockReturnValue(chain);
  chain.skip.mockReturnValue(chain);
  chain.limit.mockReturnValue(chain);
  return chain;
}

describe('TvService', () => {
  let service: TvService;
  let saveMock: jest.Mock;
  let model: any;

  beforeEach(async () => {
    saveMock = jest.fn();

    // `new this.tvModel(dto)` -> object with save()
    const ctor = jest
      .fn()
      .mockImplementation((data: object) => ({ ...data, save: saveMock }));

    model = Object.assign(ctor, {
      find: jest.fn(),
      countDocuments: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TvService,
        { provide: getModelToken(Tv.name), useValue: model },
      ],
    }).compile();

    service = module.get<TvService>(TvService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ---------------------------------------------------------------- create
  describe('create', () => {
    it('saves a new TV and returns the saved document', async () => {
      saveMock.mockResolvedValue(tvDoc);

      const result = await service.create(createDto);

      expect(model).toHaveBeenCalledWith(createDto);
      expect(saveMock).toHaveBeenCalledTimes(1);
      expect(result).toEqual(tvDoc);
    });

    it('accepts a minimal DTO with only required fields', async () => {
      const minimal: CreateTvDto = {
        name: 'Xiaomi TV A2',
        brand: 'Xiaomi',
        model: 'L43M7',
        screenSize: 43,
        resolution: TvResolution.FHD,
        price: 2100000,
      };
      saveMock.mockResolvedValue({ ...minimal, id: VALID_ID });

      const result = await service.create(minimal);

      expect(model).toHaveBeenCalledWith(minimal);
      expect(result).toMatchObject({ name: 'Xiaomi TV A2' });
    });

    it('accepts price 0 (free) as a valid value', async () => {
      const dto = { ...createDto, price: 0 };
      saveMock.mockResolvedValue({ ...dto, id: VALID_ID });

      await expect(service.create(dto)).resolves.toMatchObject({ price: 0 });
    });

    it('propagates database errors from save()', async () => {
      saveMock.mockRejectedValue(new Error('MongoNetworkError: connection lost'));

      await expect(service.create(createDto)).rejects.toThrow(
        'MongoNetworkError: connection lost',
      );
    });

    it('propagates mongoose validation errors from save()', async () => {
      const validationError = new Error('Tv validation failed: price: Path `price` is required.');
      validationError.name = 'ValidationError';
      saveMock.mockRejectedValue(validationError);

      await expect(service.create(createDto)).rejects.toBe(validationError);
    });
  });

  // --------------------------------------------------------------- findAll
  describe('findAll', () => {
    it('returns data and meta with default page=1 and limit=10 when no query is given', async () => {
      const chain = chainQuery([tvDoc]);
      model.find.mockReturnValue(chain);
      model.countDocuments.mockReturnValue(execOnly(1));

      const result = await service.findAll({} as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({});
      expect(chain.sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(chain.skip).toHaveBeenCalledWith(0);
      expect(chain.limit).toHaveBeenCalledWith(10);
      expect(model.countDocuments).toHaveBeenCalledWith({});
      expect(result).toEqual({
        data: [tvDoc],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });
    });

    it('applies defaults when page and limit are explicitly undefined', async () => {
      const chain = chainQuery([]);
      model.find.mockReturnValue(chain);
      model.countDocuments.mockReturnValue(execOnly(0));

      const result = await service.findAll({ page: undefined, limit: undefined } as QueryTvDto);

      expect(chain.skip).toHaveBeenCalledWith(0);
      expect(chain.limit).toHaveBeenCalledWith(10);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });

    it('calculates skip and totalPages for page 3 with limit 2 and total 5', async () => {
      const chain = chainQuery([tvDoc]);
      model.find.mockReturnValue(chain);
      model.countDocuments.mockReturnValue(execOnly(5));

      const result = await service.findAll({ page: 3, limit: 2 } as QueryTvDto);

      expect(chain.skip).toHaveBeenCalledWith(4);
      expect(chain.limit).toHaveBeenCalledWith(2);
      expect(result.meta).toEqual({ total: 5, page: 3, limit: 2, totalPages: 3 });
    });

    it('returns totalPages equal to exact division when total is a multiple of limit', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(4));

      const result = await service.findAll({ page: 1, limit: 2 } as QueryTvDto);

      expect(result.meta.totalPages).toBe(2);
    });

    it('returns empty data and totalPages 0 when there are no TVs', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      const result = await service.findAll({} as QueryTvDto);

      expect(result).toEqual({
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
      });
    });

    it('returns an empty page (not an error) when page is beyond the last page', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(3));

      const result = await service.findAll({ page: 99, limit: 10 } as QueryTvDto);

      expect(result.data).toEqual([]);
      expect(result.meta.totalPages).toBe(1);
    });

    it('filters brand case-insensitively with an anchored regex', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ brand: 'lg' } as QueryTvDto);

      const filter = model.find.mock.calls[0][0];
      expect(filter.brand).toBeInstanceOf(RegExp);
      expect(filter.brand.test('LG')).toBe(true);
      expect(filter.brand.test('lg')).toBe(true);
      expect(filter.brand.test('LG Electronics')).toBe(false);
    });

    it('escapes regex special characters in brand so they are matched literally', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ brand: 'A.B*(c)' } as QueryTvDto);

      const filter = model.find.mock.calls[0][0];
      expect(filter.brand.test('A.B*(c)')).toBe(true);
      expect(filter.brand.test('AXBc')).toBe(false);
    });

    it('filters by resolution and panelType', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({
        resolution: TvResolution.UHD_8K,
        panelType: TvPanelType.OLED,
      } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({
        resolution: TvResolution.UHD_8K,
        panelType: TvPanelType.OLED,
      });
    });

    it('filters smartTv=true', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ smartTv: true } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({ smartTv: true });
    });

    it('filters smartTv=false (falsy value must still be applied)', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ smartTv: false } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({ smartTv: false });
    });

    it('applies only minPrice as $gte', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ minPrice: 1000000 } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({ price: { $gte: 1000000 } });
    });

    it('applies only maxPrice as $lte', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ maxPrice: 5000000 } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({ price: { $lte: 5000000 } });
    });

    it('applies both minPrice and maxPrice as a range', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ minPrice: 1000000, maxPrice: 5000000 } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({
        price: { $gte: 1000000, $lte: 5000000 },
      });
    });

    it('treats minPrice=0 as a real bound, not as "no filter"', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ minPrice: 0 } as QueryTvDto);

      expect(model.find).toHaveBeenCalledWith({ price: { $gte: 0 } });
    });

    it('does not add a price filter when no price bounds are given', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({} as QueryTvDto);

      expect(model.find.mock.calls[0][0]).not.toHaveProperty('price');
    });

    it('searches name and model with an escaped, case-insensitive $or', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({ search: 'oled+' } as QueryTvDto);

      const filter = model.find.mock.calls[0][0];
      expect(filter.$or).toHaveLength(2);
      expect(filter.$or[0].name.test('LG OLED+ C3')).toBe(true);
      expect(filter.$or[1].model.test('oled+55')).toBe(true);
      expect(filter.$or[0].name.test('oledd')).toBe(false);
    });

    it('combines all filters together and uses the same filter for count', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0));

      await service.findAll({
        brand: 'Samsung',
        resolution: TvResolution.UHD_4K,
        panelType: TvPanelType.QLED,
        smartTv: true,
        minPrice: 1000000,
        maxPrice: 9000000,
        search: 'UE',
        page: 2,
        limit: 5,
      } as QueryTvDto);

      const findFilter = model.find.mock.calls[0][0];
      const countFilter = model.countDocuments.mock.calls[0][0];
      expect(findFilter).toEqual(countFilter);
      expect(findFilter.brand).toBeInstanceOf(RegExp);
      expect(findFilter.resolution).toBe(TvResolution.UHD_4K);
      expect(findFilter.panelType).toBe(TvPanelType.QLED);
      expect(findFilter.smartTv).toBe(true);
      expect(findFilter.price).toEqual({ $gte: 1000000, $lte: 9000000 });
      expect(findFilter.$or).toHaveLength(2);
    });

    it('propagates errors from find()', async () => {
      model.find.mockReturnValue(chainQuery(null, new Error('find failed')));
      model.countDocuments.mockReturnValue(execOnly(0));

      await expect(service.findAll({} as QueryTvDto)).rejects.toThrow('find failed');
    });

    it('propagates errors from countDocuments()', async () => {
      model.find.mockReturnValue(chainQuery([]));
      model.countDocuments.mockReturnValue(execOnly(0, new Error('count failed')));

      await expect(service.findAll({} as QueryTvDto)).rejects.toThrow('count failed');
    });
  });

  // --------------------------------------------------------------- findOne
  describe('findOne', () => {
    it('returns the TV when the id exists', async () => {
      model.findById.mockReturnValue(execOnly(tvDoc));

      const result = await service.findOne(VALID_ID);

      expect(model.findById).toHaveBeenCalledWith(VALID_ID);
      expect(result).toEqual(tvDoc);
    });

    it('throws BadRequestException for a malformed id and does not query the DB', async () => {
      await expect(service.findOne(INVALID_ID)).rejects.toThrow(BadRequestException);
      await expect(service.findOne(INVALID_ID)).rejects.toThrow(`Invalid id: ${INVALID_ID}`);

      expect(model.findById).not.toHaveBeenCalled();
    });

    it('throws BadRequestException for an empty id', async () => {
      await expect(service.findOne('')).rejects.toThrow(BadRequestException);
      expect(model.findById).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when no TV matches the id', async () => {
      model.findById.mockReturnValue(execOnly(null));

      await expect(service.findOne(VALID_ID)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(VALID_ID)).rejects.toThrow(`TV not found: ${VALID_ID}`);
    });

    it('propagates database errors', async () => {
      model.findById.mockReturnValue(execOnly(null, new Error('db timeout')));

      await expect(service.findOne(VALID_ID)).rejects.toThrow('db timeout');
    });
  });

  // ---------------------------------------------------------------- update
  describe('update', () => {
    const updateDto: UpdateTvDto = { price: 4300000, stock: 10 };

    it('updates with $set, returns new doc, and runs validators', async () => {
      const updated = { ...tvDoc, ...updateDto };
      model.findByIdAndUpdate.mockReturnValue(execOnly(updated));

      const result = await service.update(VALID_ID, updateDto);

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        VALID_ID,
        { $set: updateDto },
        { new: true, runValidators: true },
      );
      expect(result).toEqual(updated);
    });

    it('allows setting price to 0', async () => {
      model.findByIdAndUpdate.mockReturnValue(execOnly({ ...tvDoc, price: 0 }));

      const result = await service.update(VALID_ID, { price: 0 });

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        VALID_ID,
        { $set: { price: 0 } },
        expect.any(Object),
      );
      expect(result.price).toBe(0);
    });

    it('passes an empty DTO through as an empty $set (no-op update)', async () => {
      model.findByIdAndUpdate.mockReturnValue(execOnly(tvDoc));

      const result = await service.update(VALID_ID, {});

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        VALID_ID,
        { $set: {} },
        expect.any(Object),
      );
      expect(result).toEqual(tvDoc);
    });

    it('throws BadRequestException for a malformed id without touching the DB', async () => {
      await expect(service.update(INVALID_ID, updateDto)).rejects.toThrow(BadRequestException);
      expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when no TV matches the id', async () => {
      model.findByIdAndUpdate.mockReturnValue(execOnly(null));

      await expect(service.update(VALID_ID, updateDto)).rejects.toThrow(NotFoundException);
      await expect(service.update(VALID_ID, updateDto)).rejects.toThrow(`TV not found: ${VALID_ID}`);
    });

    it('propagates validation errors from findByIdAndUpdate', async () => {
      model.findByIdAndUpdate.mockReturnValue(
        execOnly(null, new Error('Validation failed: price: Path `price` must be >= 0')),
      );

      await expect(service.update(VALID_ID, { price: -1 })).rejects.toThrow(
        'Validation failed',
      );
    });
  });

  // ---------------------------------------------------------------- remove
  describe('remove', () => {
    it('deletes the TV and returns the deleted document', async () => {
      model.findByIdAndDelete.mockReturnValue(execOnly(tvDoc));

      const result = await service.remove(VALID_ID);

      expect(model.findByIdAndDelete).toHaveBeenCalledWith(VALID_ID);
      expect(result).toEqual(tvDoc);
    });

    it('throws BadRequestException for a malformed id without touching the DB', async () => {
      await expect(service.remove(INVALID_ID)).rejects.toThrow(BadRequestException);
      expect(model.findByIdAndDelete).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the TV does not exist (or was already deleted)', async () => {
      model.findByIdAndDelete.mockReturnValue(execOnly(null));

      await expect(service.remove(VALID_ID)).rejects.toThrow(NotFoundException);
      await expect(service.remove(VALID_ID)).rejects.toThrow(`TV not found: ${VALID_ID}`);
    });

    it('propagates database errors', async () => {
      model.findByIdAndDelete.mockReturnValue(execOnly(null, new Error('delete failed')));

      await expect(service.remove(VALID_ID)).rejects.toThrow('delete failed');
    });
  });
});
