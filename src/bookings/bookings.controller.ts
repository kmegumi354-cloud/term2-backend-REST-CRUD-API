import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { ROOMS, Booking } from './bookings.data.js';

type BookingInput = Partial<Omit<Booking, 'id'>>;

const isInt = (v: unknown, min: number, max: number): boolean =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

// รูปแบบ YYYY-MM-DD และต้องเป็นวันที่ที่มีอยู่จริง (เช่น 2026-02-30 ไม่ผ่าน)
function isValidDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function assertRoom(value: string): void {
  if (!(ROOMS as readonly string[]).includes(value)) {
    throw new BadRequestException(`room ต้องเป็นหนึ่งใน ${ROOMS.join(', ')}`);
  }
}

function assertDate(value: string): void {
  if (!isValidDate(value)) {
    throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD และเป็นวันที่ที่มีอยู่จริง');
  }
}

/**
 * ตรวจ Body ของ POST (requireAll = true) และ PATCH (requireAll = false)
 * เลือกเฉพาะเขตข้อมูลที่อนุญาต จึงไม่รับ id จากผู้เรียกใช้
 */
function validateBooking(body: unknown, requireAll: boolean): BookingInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Body ต้องเป็นอ็อบเจกต์ JSON');
  }
  const b = body as Record<string, unknown>;
  const errors: string[] = [];
  const out: BookingInput = {};
  const has = (k: string) => b[k] !== undefined;

  if (has('room')) {
    if (typeof b.room === 'string' && (ROOMS as readonly string[]).includes(b.room)) {
      out.room = b.room as Booking['room'];
    } else errors.push(`room ต้องเป็นหนึ่งใน ${ROOMS.join(', ')}`);
  } else if (requireAll) errors.push('ต้องระบุ room');

  if (has('bookedBy')) {
    if (typeof b.bookedBy === 'string' && b.bookedBy.length >= 1 && b.bookedBy.length <= 80) {
      out.bookedBy = b.bookedBy;
    } else errors.push('bookedBy ต้องเป็นข้อความยาว 1 ถึง 80 อักขระ');
  } else if (requireAll) errors.push('ต้องระบุ bookedBy');

  if (has('date')) {
    if (isValidDate(b.date)) out.date = b.date as string;
    else errors.push('date ต้องอยู่ในรูปแบบ YYYY-MM-DD และเป็นวันที่ที่มีอยู่จริง');
  } else if (requireAll) errors.push('ต้องระบุ date');

  if (has('startHour')) {
    if (isInt(b.startHour, 8, 18)) out.startHour = b.startHour as number;
    else errors.push('startHour ต้องเป็นจำนวนเต็มระหว่าง 8 ถึง 18');
  } else if (requireAll) errors.push('ต้องระบุ startHour');

  if (has('hours')) {
    if (isInt(b.hours, 1, 4)) out.hours = b.hours as number;
    else errors.push('hours ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 4');
  } else if (requireAll) errors.push('ต้องระบุ hours');

  if (errors.length > 0) throw new BadRequestException(errors.join(', '));
  if (!requireAll && Object.keys(out).length === 0) {
    throw new BadRequestException('ต้องส่งอย่างน้อยหนึ่งเขตข้อมูลที่ต้องการแก้');
  }
  return out;
}

const MAX_LIMIT = 50;

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    if (room !== undefined) assertRoom(room);
    if (date !== undefined) assertDate(date);

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.bookingsService.findAll(room, date, pageNumber, limitNumber);
  }

  // ต้องอยู่ก่อน ':id' เสมอ
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.bookingsService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBookingDto) {
    const input = validateBooking(dto, true);
    return this.bookingsService.create(input as Required<typeof input>);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookingDto) {
    const changes = validateBooking(dto, false);
    return this.bookingsService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookingsService.remove(id);
  }
}
