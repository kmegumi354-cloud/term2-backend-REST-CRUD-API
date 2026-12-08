import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES, Equipment } from './equipments.data.js';

type EquipmentInput = Partial<Omit<Equipment, 'id'>>;

const isInt = (v: unknown, min: number, max: number): boolean =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

// ตรวจ type ที่ส่งมาทาง Query String หรือ Body
function assertType(value: string): void {
  if (!(EQUIPMENT_TYPES as readonly string[]).includes(value)) {
    throw new BadRequestException(
      `type ต้องเป็นหนึ่งใน ${EQUIPMENT_TYPES.join(', ')}`,
    );
  }
}

// ตรวจ status ที่ส่งมาทาง Query String หรือ Body
function assertStatus(value: string): void {
  if (!(EQUIPMENT_STATUSES as readonly string[]).includes(value)) {
    throw new BadRequestException(
      `status ต้องเป็นหนึ่งใน ${EQUIPMENT_STATUSES.join(', ')}`,
    );
  }
}

/**
 * ตรวจ Body ของ POST (requireAll = true) และ PATCH (requireAll = false)
 * เลือกเฉพาะเขตข้อมูลที่อนุญาต จึงไม่รับ id หรือเขตข้อมูลแปลกปลอมจากผู้เรียกใช้
 */
function validateEquipment(body: unknown, requireAll: boolean): EquipmentInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Body ต้องเป็นอ็อบเจกต์ JSON');
  }
  const b = body as Record<string, unknown>;
  const errors: string[] = [];
  const out: EquipmentInput = {};

  const has = (k: string) => b[k] !== undefined;

  if (has('name')) {
    if (typeof b.name === 'string' && b.name.length >= 1 && b.name.length <= 120) {
      out.name = b.name;
    } else errors.push('name ต้องเป็นข้อความยาว 1 ถึง 120 อักขระ');
  } else if (requireAll) errors.push('ต้องระบุ name');

  if (has('type')) {
    if (typeof b.type === 'string' && (EQUIPMENT_TYPES as readonly string[]).includes(b.type)) {
      out.type = b.type as Equipment['type'];
    } else errors.push(`type ต้องเป็นหนึ่งใน ${EQUIPMENT_TYPES.join(', ')}`);
  } else if (requireAll) errors.push('ต้องระบุ type');

  if (has('status')) {
    if (typeof b.status === 'string' && (EQUIPMENT_STATUSES as readonly string[]).includes(b.status)) {
      out.status = b.status as Equipment['status'];
    } else errors.push(`status ต้องเป็นหนึ่งใน ${EQUIPMENT_STATUSES.join(', ')}`);
  } else if (requireAll) errors.push('ต้องระบุ status');

  if (has('pricePerDay')) {
    if (isInt(b.pricePerDay, 0, 5000)) out.pricePerDay = b.pricePerDay as number;
    else errors.push('pricePerDay ต้องเป็นจำนวนเต็มระหว่าง 0 ถึง 5000');
  } else if (requireAll) errors.push('ต้องระบุ pricePerDay');

  if (has('year')) {
    if (isInt(b.year, 2550, 2569)) out.year = b.year as number;
    else errors.push('year ต้องเป็นจำนวนเต็มระหว่าง 2550 ถึง 2569');
  } else if (requireAll) errors.push('ต้องระบุ year');

  if (errors.length > 0) {
    throw new BadRequestException(errors.join(', '));
  }
  if (!requireAll && Object.keys(out).length === 0) {
    throw new BadRequestException('ต้องส่งอย่างน้อยหนึ่งเขตข้อมูลที่ต้องการแก้');
  }
  return out;
}

const MAX_LIMIT = 50;

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    if (type !== undefined) assertType(type);
    if (status !== undefined) assertStatus(status);

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.equipmentsService.findAll(type, status, pageNumber, limitNumber);
  }

  // ต้องอยู่ก่อน ':id' เสมอ
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.equipmentsService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    const input = validateEquipment(dto, true);
    return this.equipmentsService.create(input as Required<typeof input>);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEquipmentDto,
  ) {
    const changes = validateEquipment(dto, false);
    return this.equipmentsService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }
}
