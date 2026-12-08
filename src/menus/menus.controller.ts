import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { MenusService } from './menus.service.js';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';
import { MENU_CATEGORIES, Menu } from './menus.data.js';

type MenuInput = Partial<Omit<Menu, 'id'>>;

const isInt = (v: unknown, min: number, max: number): boolean =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

const isText = (v: unknown, min: number, max: number): boolean =>
  typeof v === 'string' && v.length >= min && v.length <= max;

// maxPrice จาก Query String เป็นข้อความ ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป
function parseMaxPrice(value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
  }
  return Number(value);
}

/**
 * ตรวจ Body ของ POST (requireAll = true) และ PATCH (requireAll = false)
 * เลือกเฉพาะเขตข้อมูลที่อนุญาต จึงไม่รับ id จากผู้เรียกใช้
 */
function validateMenu(body: unknown, requireAll: boolean): MenuInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BadRequestException('Body ต้องเป็นอ็อบเจกต์ JSON');
  }
  const b = body as Record<string, unknown>;
  const errors: string[] = [];
  const out: MenuInput = {};
  const has = (k: string) => b[k] !== undefined;

  if (has('name')) {
    if (isText(b.name, 1, 120)) out.name = b.name as string;
    else errors.push('name ต้องเป็นข้อความยาว 1 ถึง 120 อักขระ');
  } else if (requireAll) errors.push('ต้องระบุ name');

  if (has('shop')) {
    if (isText(b.shop, 1, 60)) out.shop = b.shop as string;
    else errors.push('shop ต้องเป็นข้อความยาว 1 ถึง 60 อักขระ');
  } else if (requireAll) errors.push('ต้องระบุ shop');

  if (has('category')) {
    if (typeof b.category === 'string' && (MENU_CATEGORIES as readonly string[]).includes(b.category)) {
      out.category = b.category as Menu['category'];
    } else errors.push(`category ต้องเป็นหนึ่งใน ${MENU_CATEGORIES.join(', ')}`);
  } else if (requireAll) errors.push('ต้องระบุ category');

  if (has('price')) {
    if (isInt(b.price, 10, 500)) out.price = b.price as number;
    else errors.push('price ต้องเป็นจำนวนเต็มระหว่าง 10 ถึง 500');
  } else if (requireAll) errors.push('ต้องระบุ price');

  if (has('spicyLevel')) {
    if (isInt(b.spicyLevel, 0, 5)) out.spicyLevel = b.spicyLevel as number;
    else errors.push('spicyLevel ต้องเป็นจำนวนเต็มระหว่าง 0 ถึง 5');
  } else if (requireAll) errors.push('ต้องระบุ spicyLevel');

  if (errors.length > 0) throw new BadRequestException(errors.join(', '));
  if (!requireAll && Object.keys(out).length === 0) {
    throw new BadRequestException('ต้องส่งอย่างน้อยหนึ่งเขตข้อมูลที่ต้องการแก้');
  }
  return out;
}

const MAX_LIMIT = 50;

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const maxPriceNumber =
      maxPrice === undefined ? undefined : parseMaxPrice(maxPrice);

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.menusService.findAll(shop, maxPriceNumber, pageNumber, limitNumber);
  }

  // ต้องอยู่ก่อน ':id' เสมอ
  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.menusService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    const input = validateMenu(dto, true);
    return this.menusService.create(input as Required<typeof input>);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    const changes = validateMenu(dto, false);
    return this.menusService.update(id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }
}
