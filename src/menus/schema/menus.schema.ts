import { z } from 'zod';
import { MENU_CATEGORIES } from '../menus.data.js';

// ต้องประกาศ MENU_CATEGORIES ใน menus.data.ts ด้วย `as const`
export const MenuCategorySchema = z.enum(MENU_CATEGORIES);

// Schema พื้นฐาน (ยังไม่ใส่ .refine เพราะ .partial() ใน Zod 4 ใช้กับ schema ที่มี refine ไม่ได้)
const MenuBaseSchema = z.object({
  name: z.string().trim().min(1, 'ต้องระบุชื่อเมนู').max(120, 'ชื่อเมนูยาวเกิน 120 อักขระ'),
  shop: z.string().trim().min(1, 'ต้องระบุชื่อร้าน').max(60, 'ชื่อร้านยาวเกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z
    .number()
    .int('ราคาต้องเป็นจำนวนเต็ม')
    .min(10, 'ราคาต้องไม่ต่ำกว่า 10')
    .max(500, 'ราคาต้องไม่เกิน 500'),
  spicyLevel: z
    .number()
    .int('spicyLevel ต้องเป็นจำนวนเต็ม')
    .min(0, 'spicyLevel ต้องไม่ต่ำกว่า 0')
    .max(5, 'spicyLevel ต้องไม่เกิน 5'),
});

// กฎข้ามเขตข้อมูล: drink / dessert ต้องมี spicyLevel เป็น 0
// (ถ้า PATCH ไม่ได้ส่ง spicyLevel มา ให้ผ่านไปก่อน)
const noSpicyForDrinkOrDessert = (d: { category?: string; spicyLevel?: number }) =>
  !(d.category === 'drink' || d.category === 'dessert') ||
  d.spicyLevel === undefined ||
  d.spicyLevel === 0;

const spicyRule = {
  message: 'เมนูประเภท drink หรือ dessert ต้องมี spicyLevel เป็น 0',
  path: ['spicyLevel'], // ให้ errors[].field ชี้ไปที่ spicyLevel
};

// POST: ต้องมีครบทุกเขตข้อมูล เขตข้อมูลส่วนเกินถูกตัดทิ้ง
export const CreateMenuSchema = MenuBaseSchema.refine(noSpicyForDrinkOrDessert, spicyRule);

// PATCH: ส่งบางเขตข้อมูลได้ แต่ห้ามมีเขตข้อมูลแปลกปลอม และห้ามส่ง {}
export const UpdateMenuSchema = MenuBaseSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(noSpicyForDrinkOrDessert, spicyRule);

// GET /v1/menus
export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  maxPrice: z.preprocess(
    (v) => (v === '' ? undefined : v), // กัน ?maxPrice= กลายเป็น 0
    z.coerce
      .number()
      .int('maxPrice ต้องเป็นจำนวนเต็ม')
      .min(0, 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
      .optional(),
  ),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .max(50, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .default(10),
});

// GET /v1/menus/search?q=
export const SearchMenusSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;