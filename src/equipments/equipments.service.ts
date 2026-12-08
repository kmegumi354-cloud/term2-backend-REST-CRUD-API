import { Injectable, NotFoundException } from '@nestjs/common';
import { Equipment, equipments } from './equipments.data.js';

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = [...equipments];
  private nextId = 11;

  findAll(
    type: Equipment['type'] | undefined,
    status: Equipment['status'] | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (e) =>
        (type === undefined || e.type === type) &&
        (status === undefined || e.status === status),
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

  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((e) => e.name.toLowerCase().includes(k));
  }

  findOne(id: number): Equipment {
    const item = this.items.find((e) => e.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<Equipment, 'id'>): Equipment {
    // วาง id หลัง ...input เป็นด่านป้องกันชั้นที่สอง (Zod ตัด id ทิ้งอยู่แล้ว)
    const item: Equipment = { ...input, id: this.nextId++ };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: Partial<Omit<Equipment, 'id'>>): Equipment {
    const item = this.findOne(id);
    Object.assign(item, changes);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
