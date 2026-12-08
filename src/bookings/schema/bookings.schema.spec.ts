import { BadRequestException } from '@nestjs/common';
import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import {
  CreateBookingSchema,
  QueryBookingsSchema,
  SearchBookingsSchema,
  UpdateBookingSchema,
} from './bookings.schema.js';

describe('Bookings Zod Schemas', () => {
  beforeAll(() => {
    z.config(z.locales.th());
  });

  it('strips extra id on CreateBookingSchema and trims bookedBy', () => {
    const pipe = new ZodValidationPipe(CreateBookingSchema);
    const result = pipe.transform({
      id: 1,
      room: 'R301',
      bookedBy: '  สมชาย ใจดี  ',
      date: '2026-12-01',
      startHour: 9,
      hours: 2,
    });
    expect(result).toEqual({
      room: 'R301',
      bookedBy: 'สมชาย ใจดี',
      date: '2026-12-01',
      startHour: 9,
      hours: 2,
    });
  });

  it('rejects non-existent calendar date on CreateBookingSchema', () => {
    const pipe = new ZodValidationPipe(CreateBookingSchema);
    try {
      pipe.transform({
        room: 'R301',
        bookedBy: 'สมชาย',
        date: '2026-02-31',
        startHour: 9,
        hours: 2,
      });
      expect.unreachable('should throw BadRequestException');
    } catch (err) {
      expect(err).toBeInstanceOf(BadRequestException);
      const res = (err as BadRequestException).getResponse() as {
        statusCode: number;
        errors: Array<{ field: string; message: string }>;
      };
      expect(res.statusCode).toBe(400);
      expect(res.errors).toEqual([
        { field: 'date', message: 'ไม่มีวันที่นี้อยู่จริงในปฏิทิน' },
      ]);
    }
  });

  it('rejects booking ending after 20:00 on CreateBookingSchema', () => {
    const pipe = new ZodValidationPipe(CreateBookingSchema);
    try {
      pipe.transform({
        room: 'R302',
        bookedBy: 'Suda',
        date: '2026-12-01',
        startHour: 18,
        hours: 3,
      });
      expect.unreachable('should throw BadRequestException');
    } catch (err) {
      expect(err).toBeInstanceOf(BadRequestException);
      const res = (err as BadRequestException).getResponse() as {
        errors: Array<{ field: string; message: string }>;
      };
      expect(res.errors[0].field).toBe('hours');
    }
  });

  it('rejects empty object and unknown keys on UpdateBookingSchema', () => {
    const pipe = new ZodValidationPipe(UpdateBookingSchema);
    expect(() => pipe.transform({})).toThrow(BadRequestException);
    expect(() => pipe.transform({ id: 99 })).toThrow(BadRequestException);
    expect(() =>
      pipe.transform({ startHour: 17, hours: 4 }),
    ).toThrow(BadRequestException);
    expect(pipe.transform({ bookedBy: '  Nattapong  ' })).toEqual({
      bookedBy: 'Nattapong',
    });
  });

  it('coerces defaults and validates query/search schemas', () => {
    const queryPipe = new ZodValidationPipe(QueryBookingsSchema);
    expect(queryPipe.transform({})).toEqual({ page: 1, limit: 10 });
    expect(
      queryPipe.transform({ room: 'R401', date: '2026-12-02', page: '2', limit: '5' }),
    ).toEqual({
      room: 'R401',
      date: '2026-12-02',
      page: 2,
      limit: 5,
    });
    expect(() => queryPipe.transform({ date: '2026-02-30' })).toThrow(
      BadRequestException,
    );
    expect(() => queryPipe.transform({ page: '0' })).toThrow(
      BadRequestException,
    );
    expect(() => queryPipe.transform({ limit: '51' })).toThrow(
      BadRequestException,
    );

    const searchPipe = new ZodValidationPipe(SearchBookingsSchema);
    expect(searchPipe.transform({ q: '  R301  ' })).toEqual({ q: 'R301' });
    expect(() => searchPipe.transform({ q: '   ' })).toThrow(
      BadRequestException,
    );
  });
});
