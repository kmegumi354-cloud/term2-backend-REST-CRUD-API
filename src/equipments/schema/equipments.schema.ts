import { z } from 'zod';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../equipments.data.js';

export const EquipmentTypeSchema = z.enum(EQUIPMENT_TYPES);
export const EquipmentStatusSchema = z.enum(EQUIPMENT_STATUSES);

// Schema พื้นฐาน (ยังไม่ใส่ .refine เพราะ .partial() ใน Zod 4 ใช้กับ schema ที่มี refine ไม่ได้)
const EquipmentBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่ออุปกรณ์')
    .max(120, 'ชื่ออุปกรณ์ยาวเกิน 120 อักขระ'),
  type: EquipmentTypeSchema,
  status: EquipmentStatusSchema,
  pricePerDay: z
    .number()
    .int('pricePerDay ต้องเป็นจำนวนเต็ม')
    .min(0, 'pricePerDay ต้องไม่ต่ำกว่า 0')
    .max(5000, 'pricePerDay ต้องไม่เกิน 5000'),
  year: z
    .number()
    .int('year ต้องเป็นจำนวนเต็ม')
    .min(2550, 'year ต้องตั้งแต่ 2550 ขึ้นไป')
    .max(2569, 'year ต้องไม่เกิน 2569'),
});

// กฎข้ามเขตข้อมูล: หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น
// (ถ้า PATCH ไม่ได้ส่ง status และ pricePerDay มาพร้อมกัน ให้ผ่านไปก่อน)
const zeroPriceWhenRepair = (d: { status?: string; pricePerDay?: number }) =>
  d.status !== 'repair' || d.pricePerDay === undefined || d.pricePerDay === 0;

const repairPriceRule = {
  message: 'อุปกรณ์ที่อยู่ในสถานะ repair ต้องมี pricePerDay เป็น 0 เท่านั้น',
  path: ['pricePerDay'],
};

// POST: ต้องมีครบทุกเขตข้อมูล เขตข้อมูลส่วนเกินถูกตัดทิ้ง
export const CreateEquipmentSchema = EquipmentBaseSchema.refine(
  zeroPriceWhenRepair,
  repairPriceRule,
);

// PATCH: ส่งบางเขตข้อมูลได้ แต่ห้ามมีเขตข้อมูลแปลกปลอม และห้ามส่ง {}
export const UpdateEquipmentSchema = EquipmentBaseSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(zeroPriceWhenRepair, repairPriceRule);

// GET /v1/equipments
export const QueryEquipmentsSchema = z.object({
  type: EquipmentTypeSchema.optional(),
  status: EquipmentStatusSchema.optional(),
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

// GET /v1/equipments/search?q=
export const SearchEquipmentsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;
