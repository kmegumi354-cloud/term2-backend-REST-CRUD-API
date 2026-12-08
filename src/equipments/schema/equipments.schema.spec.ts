import { BadRequestException } from '@nestjs/common';
import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import {
  CreateEquipmentSchema,
  QueryEquipmentsSchema,
  SearchEquipmentsSchema,
  UpdateEquipmentSchema,
} from './equipments.schema.js';

describe('Equipments Zod Schemas', () => {
  beforeAll(() => {
    z.config(z.locales.th());
  });

  it('strips extra id on CreateEquipmentSchema and trims name', () => {
    const pipe = new ZodValidationPipe(CreateEquipmentSchema);
    const result = pipe.transform({
      id: 1,
      name: '  Canon EOS R50  ',
      type: 'camera',
      status: 'available',
      pricePerDay: 300,
      year: 2566,
    });
    expect(result).toEqual({
      name: 'Canon EOS R50',
      type: 'camera',
      status: 'available',
      pricePerDay: 300,
      year: 2566,
    });
  });

  it('rejects non-zero pricePerDay when status is repair', () => {
    const pipe = new ZodValidationPipe(CreateEquipmentSchema);
    try {
      pipe.transform({
        name: 'Sony ZV-E10',
        type: 'camera',
        status: 'repair',
        pricePerDay: 350,
        year: 2566,
      });
      expect.unreachable('should throw BadRequestException');
    } catch (err) {
      expect(err).toBeInstanceOf(BadRequestException);
      const res = (err as BadRequestException).getResponse() as {
        statusCode: number;
        errors: Array<{ field: string; message: string }>;
      };
      expect(res.statusCode).toBe(400);
      expect(res.errors[0].field).toBe('pricePerDay');
    }

    expect(
      pipe.transform({
        name: 'Sony ZV-E10',
        type: 'camera',
        status: 'repair',
        pricePerDay: 0,
        year: 2566,
      }),
    ).toMatchObject({ status: 'repair', pricePerDay: 0 });
  });

  it('rejects empty object, unknown keys, and invalid repair price on UpdateEquipmentSchema', () => {
    const pipe = new ZodValidationPipe(UpdateEquipmentSchema);
    expect(() => pipe.transform({})).toThrow(BadRequestException);
    expect(() => pipe.transform({ id: 99 })).toThrow(BadRequestException);
    expect(() =>
      pipe.transform({ status: 'repair', pricePerDay: 100 }),
    ).toThrow(BadRequestException);
    expect(pipe.transform({ name: '  MacBook Air M2  ' })).toEqual({
      name: 'MacBook Air M2',
    });
  });

  it('coerces defaults and validates query/search schemas', () => {
    const queryPipe = new ZodValidationPipe(QueryEquipmentsSchema);
    expect(queryPipe.transform({})).toEqual({ page: 1, limit: 10 });
    expect(
      queryPipe.transform({
        type: 'camera',
        status: 'available',
        page: '2',
        limit: '5',
      }),
    ).toEqual({
      type: 'camera',
      status: 'available',
      page: 2,
      limit: 5,
    });
    expect(() => queryPipe.transform({ type: 'unknown' })).toThrow(
      BadRequestException,
    );
    expect(() => queryPipe.transform({ status: 'unknown' })).toThrow(
      BadRequestException,
    );
    expect(() => queryPipe.transform({ page: '0' })).toThrow(
      BadRequestException,
    );
    expect(() => queryPipe.transform({ limit: '100' })).toThrow(
      BadRequestException,
    );

    const searchPipe = new ZodValidationPipe(SearchEquipmentsSchema);
    expect(searchPipe.transform({ q: '  Canon  ' })).toEqual({ q: 'Canon' });
    expect(() => searchPipe.transform({ q: '' })).toThrow(BadRequestException);
  });
});
