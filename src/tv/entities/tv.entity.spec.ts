import { model } from 'mongoose';
import { TvPanelType, TvResolution } from '../enums/tv.enums';
import { TvSchema } from './tv.entity';

// Model is built only to validate documents locally; no DB connection is needed.
const TvModel = model('TvEntitySpec', TvSchema);

const validFields = {
  name: '  Samsung 55 Crystal UHD  ',
  brand: 'Samsung',
  model: 'UE55AU7100',
  screenSize: 55,
  resolution: TvResolution.UHD_4K,
  price: 4500000,
};

/** Returns the paths that fail schema validation (empty array when valid). */
async function validationErrorPaths(fields: Record<string, unknown>): Promise<string[]> {
  try {
    await new TvModel(fields).validate();
    return [];
  } catch (error: any) {
    return Object.keys(error.errors);
  }
}

describe('Tv entity (mongoose schema)', () => {
  describe('required fields', () => {
    it('is valid with all required fields', async () => {
      expect(await validationErrorPaths(validFields)).toEqual([]);
    });

    it.each(['name', 'brand', 'model', 'screenSize', 'resolution', 'price'])(
      'requires %s',
      async (field) => {
        const fields: Record<string, unknown> = { ...validFields };
        delete fields[field];
        expect(await validationErrorPaths(fields)).toContain(field);
      },
    );
  });

  describe('defaults', () => {
    it('defaults panelType to LED, smartTv to true and stock to 0', () => {
      const tv = new TvModel(validFields);

      expect(tv.panelType).toBe(TvPanelType.LED);
      expect(tv.smartTv).toBe(true);
      expect(tv.stock).toBe(0);
    });

    it('keeps explicitly provided values instead of defaults', () => {
      const tv = new TvModel({
        ...validFields,
        panelType: TvPanelType.OLED,
        smartTv: false,
        stock: 7,
      });

      expect(tv.panelType).toBe(TvPanelType.OLED);
      expect(tv.smartTv).toBe(false);
      expect(tv.stock).toBe(7);
    });
  });

  describe('constraints', () => {
    it('trims name', () => {
      expect(new TvModel(validFields).name).toBe('Samsung 55 Crystal UHD');
    });

    it('rejects screenSize below 10 and above 150', async () => {
      expect(await validationErrorPaths({ ...validFields, screenSize: 9 })).toContain('screenSize');
      expect(await validationErrorPaths({ ...validFields, screenSize: 151 })).toContain('screenSize');
    });

    it('accepts screenSize at the boundaries 10 and 150', async () => {
      expect(await validationErrorPaths({ ...validFields, screenSize: 10 })).toEqual([]);
      expect(await validationErrorPaths({ ...validFields, screenSize: 150 })).toEqual([]);
    });

    it('rejects a negative price', async () => {
      expect(await validationErrorPaths({ ...validFields, price: -1 })).toContain('price');
    });

    it('rejects a negative stock', async () => {
      expect(await validationErrorPaths({ ...validFields, stock: -1 })).toContain('stock');
    });

    it('rejects an unknown resolution', async () => {
      expect(await validationErrorPaths({ ...validFields, resolution: '2K' })).toContain('resolution');
    });

    it('rejects an unknown panelType', async () => {
      expect(await validationErrorPaths({ ...validFields, panelType: 'PLASMA' })).toContain('panelType');
    });

    it('rejects a name longer than 150 characters', async () => {
      expect(await validationErrorPaths({ ...validFields, name: 'a'.repeat(151) })).toContain('name');
    });
  });

  describe('toJSON transform', () => {
    it('exposes _id as a string id and removes _id and __v', () => {
      const tv = new TvModel(validFields);
      const json = tv.toJSON() as unknown as Record<string, unknown>;

      expect(json.id).toBe(String(tv._id));
      expect(typeof json.id).toBe('string');
      expect(json).not.toHaveProperty('_id');
      expect(json).not.toHaveProperty('__v');
    });
  });
});
