import { Tv } from '../entities/tv.entity';
import { TvListMeta, TvListResponseDto } from './tv-list-response.dto';

// Metadata key used by @nestjs/swagger for @ApiProperty (not exported on a public path).
const API_MODEL_PROPERTIES_KEY = 'swagger/apiModelProperties';

/** Swagger stores lazy property types as metadata; resolve them to check the schema wiring. */
function swaggerTypeOf(target: object, property: string): unknown {
  const meta = Reflect.getMetadata(API_MODEL_PROPERTIES_KEY, target, property);
  return meta?.type?.();
}

describe('TvListResponseDto (Swagger schema)', () => {
  it('documents data as an array of Tv', () => {
    expect(swaggerTypeOf(TvListResponseDto.prototype, 'data')).toEqual([Tv]);
  });

  it('documents meta as TvListMeta', () => {
    expect(swaggerTypeOf(TvListResponseDto.prototype, 'meta')).toBe(TvListMeta);
  });
});
