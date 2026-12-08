import { Injectable, NotFoundException } from '@nestjs/common';
import { Booking, bookings } from './bookings.data.js';

@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings];
  private nextId = 11;

  findAll(
    room: Booking['room'] | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (b) =>
        (room === undefined || b.room === room) &&
        (date === undefined || b.date === date),
    );
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  // ค้นจากชื่อผู้จอง ไม่แยกตัวพิมพ์ใหญ่เล็ก
  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((b) => b.bookedBy.toLowerCase().includes(k));
  }

  findOne(id: number): Booking {
    const item = this.items.find((b) => b.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Booking, 'id'>): Booking {
    // วาง id หลัง ...input เป็นด่านป้องกันชั้นที่สอง (Zod ตัด id ทิ้งอยู่แล้ว)
    const item: Booking = { ...input, id: this.nextId++ };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    const item = this.findOne(id);
    Object.assign(item, changes);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
