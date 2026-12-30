import { plainToInstance } from 'class-transformer';
import { validate, ValidatorOptions } from 'class-validator';
import { CreateTvDto } from './create-tv.dto';
import { QueryTvDto } from './query-tv.dto';
import { UpdateTvDto } from './update-tv.dto';

const validCreate = {
  name: 'Samsung 55 Crystal UHD',
  brand: 'Samsung',
  model: 'UE55AU7100',
  screenSize: 55,
  resolution: '4K',
  panelType: 'LED',
  smartTv: true,
  price: 4500000,
  stock: 12,
  description: 'Wi-Fi, HDR10+',
  imageUrl: 'https://example.com/tv.jpg',
};

/** Returns the names of properties that fail validation. */
async function failingProps<T extends object>(
  cls: new () => T,
  plain: Record<string, unknown>,
  options?: ValidatorOptions,
): Promise<string[]> {
  const errors = await validate(plainToInstance(cls, plain), options);
  return errors.map((e) => e.property);
}

describe('CreateTvDto validation', () => {
  it('accepts a fully valid payload', async () => {
    expect(await failingProps(CreateTvDto, validCreate)).toEqual([]);
  });

  it('accepts a minimal payload with only required fields', async () => {
    const minimal = {
      name: 'Xiaomi TV A2',
      brand: 'Xiaomi',
      model: 'L43M7',
      screenSize: 43,
      resolution: 'FHD',
      price: 2100000,
    };
    expect(await failingProps(CreateTvDto, minimal)).toEqual([]);
  });

  describe('required fields', () => {
    it.each(['name', 'brand', 'model', 'screenSize', 'resolution', 'price'])(
      'rejects a missing %s',
      async (field) => {
        const payload: Record<string, unknown> = { ...validCreate };
        delete payload[field];
        expect(await failingProps(CreateTvDto, payload)).toContain(field);
      },
    );

    it('rejects an empty name', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, name: '' })).toContain('name');
    });

    it('rejects an empty brand', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, brand: '' })).toContain('brand');
    });

    it('rejects a name longer than 150 characters', async () => {
      const name = 'a'.repeat(151);
      expect(await failingProps(CreateTvDto, { ...validCreate, name })).toContain('name');
    });

    it('accepts a name of exactly 150 characters', async () => {
      const name = 'a'.repeat(150);
      expect(await failingProps(CreateTvDto, { ...validCreate, name })).not.toContain('name');
    });

    it('rejects a brand longer than 100 characters', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, brand: 'b'.repeat(101) })).toContain('brand');
    });

    it('rejects a model longer than 100 characters', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, model: 'm'.repeat(101) })).toContain('model');
    });
  });

  describe('screenSize', () => {
    it.each([10, 55, 150])('accepts boundary/valid value %p', async (screenSize) => {
      expect(await failingProps(CreateTvDto, { ...validCreate, screenSize })).not.toContain('screenSize');
    });

    it('accepts one decimal place', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, screenSize: 55.5 })).not.toContain('screenSize');
    });

    it.each([9, 9.9, 0, -5])('rejects too small value %p', async (screenSize) => {
      expect(await failingProps(CreateTvDto, { ...validCreate, screenSize })).toContain('screenSize');
    });

    it.each([150.1, 151, 1000])('rejects too large value %p', async (screenSize) => {
      expect(await failingProps(CreateTvDto, { ...validCreate, screenSize })).toContain('screenSize');
    });

    it('rejects more than one decimal place', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, screenSize: 55.55 })).toContain('screenSize');
    });

    it('rejects a numeric string (no implicit conversion for body DTOs)', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, screenSize: '55' })).toContain('screenSize');
    });
  });

  describe('resolution / panelType', () => {
    it.each(['HD', 'FHD', '4K', '8K'])('accepts resolution %s', async (resolution) => {
      expect(await failingProps(CreateTvDto, { ...validCreate, resolution })).not.toContain('resolution');
    });

    it('rejects an unknown resolution', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, resolution: '2K' })).toContain('resolution');
    });

    it('rejects a lowercase resolution (enum is case-sensitive)', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, resolution: '4k' })).toContain('resolution');
    });

    it('accepts an omitted panelType (schema default applies)', async () => {
      const { panelType, ...rest } = validCreate;
      expect(await failingProps(CreateTvDto, rest)).toEqual([]);
    });

    it('rejects an unknown panelType', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, panelType: 'PLASMA' })).toContain('panelType');
    });
  });

  describe('smartTv', () => {
    it('rejects a non-boolean string', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, smartTv: 'yes' })).toContain('smartTv');
    });

    it('accepts an omitted smartTv', async () => {
      const { smartTv, ...rest } = validCreate;
      expect(await failingProps(CreateTvDto, rest)).toEqual([]);
    });
  });

  describe('price', () => {
    it('accepts price 0', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, price: 0 })).not.toContain('price');
    });

    it('accepts decimal price with 2 places', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, price: 99.99 })).not.toContain('price');
    });

    it('rejects a negative price', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, price: -1 })).toContain('price');
    });

    it('rejects a price with more than 2 decimal places', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, price: 1.005 })).toContain('price');
    });

    it('rejects a price sent as a string', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, price: '4500000' })).toContain('price');
    });
  });

  describe('stock', () => {
    it('accepts stock 0', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, stock: 0 })).not.toContain('stock');
    });

    it('rejects a negative stock', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, stock: -1 })).toContain('stock');
    });

    it('rejects a non-integer stock', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, stock: 1.5 })).toContain('stock');
    });
  });

  describe('optional text fields', () => {
    it('accepts a description of exactly 2000 characters', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, description: 'x'.repeat(2000) })).not.toContain('description');
    });

    it('rejects a description longer than 2000 characters', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, description: 'x'.repeat(2001) })).toContain('description');
    });

    it('rejects an invalid imageUrl', async () => {
      expect(await failingProps(CreateTvDto, { ...validCreate, imageUrl: 'not a url' })).toContain('imageUrl');
    });

    it('accepts an omitted description and imageUrl', async () => {
      const { description, imageUrl, ...rest } = validCreate;
      expect(await failingProps(CreateTvDto, rest)).toEqual([]);
    });
  });

  it('rejects unknown properties when whitelist + forbidNonWhitelisted are on (as in ValidationPipe)', async () => {
    const props = await failingProps(
      CreateTvDto,
      { ...validCreate, hackerField: 'x' },
      { whitelist: true, forbidNonWhitelisted: true },
    );
    expect(props).toContain('hackerField');
  });

  it('reports multiple errors at once', async () => {
    const props = await failingProps(CreateTvDto, { name: '', screenSize: 1, resolution: 'X', price: -1 });
    expect(props).toEqual(expect.arrayContaining(['name', 'screenSize', 'resolution', 'price', 'brand', 'model']));
  });
});

describe('UpdateTvDto validation (PartialType of CreateTvDto)', () => {
  it('accepts an empty object (nothing to update)', async () => {
    expect(await failingProps(UpdateTvDto, {})).toEqual([]);
  });

  it('accepts a single valid field', async () => {
    expect(await failingProps(UpdateTvDto, { price: 0 })).toEqual([]);
  });

  it('still enforces rules on provided fields', async () => {
    expect(await failingProps(UpdateTvDto, { price: -10 })).toContain('price');
    expect(await failingProps(UpdateTvDto, { resolution: 'bad' })).toContain('resolution');
    expect(await failingProps(UpdateTvDto, { screenSize: 999 })).toContain('screenSize');
  });

  it('does not require previously required fields', async () => {
    expect(await failingProps(UpdateTvDto, { stock: 3 })).toEqual([]);
  });
});

describe('QueryTvDto validation and transformation', () => {
  it('uses default page=1 and limit=10 when not provided', () => {
    const dto = plainToInstance(QueryTvDto, {});
    expect(dto.page).toBe(1);
    expect(dto.limit).toBe(10);
  });

  it('converts numeric query strings to numbers', async () => {
    const dto = plainToInstance(QueryTvDto, { page: '2', limit: '5', minPrice: '100', maxPrice: '500' });
    expect(await validate(dto)).toEqual([]);
    expect(dto.page).toBe(2);
    expect(dto.limit).toBe(5);
    expect(dto.minPrice).toBe(100);
    expect(dto.maxPrice).toBe(500);
  });

  it('converts smartTv "true" and "false" strings to booleans', () => {
    expect(plainToInstance(QueryTvDto, { smartTv: 'true' }).smartTv).toBe(true);
    expect(plainToInstance(QueryTvDto, { smartTv: 'false' }).smartTv).toBe(false);
  });

  it('leaves an invalid smartTv string so validation rejects it', async () => {
    expect(await failingProps(QueryTvDto, { smartTv: 'maybe' })).toContain('smartTv');
  });

  it.each([0, -1])('rejects page %p (must be >= 1)', async (page) => {
    expect(await failingProps(QueryTvDto, { page })).toContain('page');
  });

  it('rejects a non-numeric page', async () => {
    expect(await failingProps(QueryTvDto, { page: 'abc' })).toContain('page');
  });

  it('rejects a decimal page', async () => {
    expect(await failingProps(QueryTvDto, { page: '1.5' })).toContain('page');
  });

  it('accepts limit at boundaries 1 and 100', async () => {
    expect(await failingProps(QueryTvDto, { limit: '1' })).not.toContain('limit');
    expect(await failingProps(QueryTvDto, { limit: '100' })).not.toContain('limit');
  });

  it.each(['0', '101', 'abc'])('rejects limit "%s"', async (limit) => {
    expect(await failingProps(QueryTvDto, { limit })).toContain('limit');
  });

  it('rejects a negative minPrice or maxPrice', async () => {
    expect(await failingProps(QueryTvDto, { minPrice: '-1' })).toContain('minPrice');
    expect(await failingProps(QueryTvDto, { maxPrice: '-1' })).toContain('maxPrice');
  });

  it('accepts minPrice 0', async () => {
    expect(await failingProps(QueryTvDto, { minPrice: '0' })).toEqual([]);
  });

  it('rejects an invalid resolution or panelType filter', async () => {
    expect(await failingProps(QueryTvDto, { resolution: '2K' })).toContain('resolution');
    expect(await failingProps(QueryTvDto, { panelType: 'PLASMA' })).toContain('panelType');
  });

  it('accepts valid enum filters', async () => {
    expect(await failingProps(QueryTvDto, { resolution: '8K', panelType: 'OLED' })).toEqual([]);
  });

  it('rejects a search string longer than 100 characters', async () => {
    expect(await failingProps(QueryTvDto, { search: 's'.repeat(101) })).toContain('search');
  });

  it('rejects a brand filter longer than 100 characters', async () => {
    expect(await failingProps(QueryTvDto, { brand: 'b'.repeat(101) })).toContain('brand');
  });
});
