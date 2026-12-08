import { z } from 'zod';
import { ROOMS } from '../bookings.data.js';

export const RoomSchema = z.enum(ROOMS);

// ตรวจสอบรูปแบบ YYYY-MM-DD และต้องเป็นวันที่ที่มีอยู่จริงตามปฏิทิน
export const DateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, 'ไม่มีวันที่นี้อยู่จริงในปฏิทิน');

// Schema พื้นฐาน (ยังไม่ใส่ .refine เพราะ .partial() ใน Zod 4 ใช้กับ schema ที่มี refine ไม่ได้)
const BookingBaseSchema = z.object({
  room: RoomSchema,
  bookedBy: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(80, 'ชื่อผู้จองยาวเกิน 80 อักขระ'),
  date: DateStringSchema,
  startHour: z
    .number()
    .int('startHour ต้องเป็นจำนวนเต็ม')
    .min(8, 'startHour ต้องตั้งแต่ 8 ขึ้นไป')
    .max(18, 'startHour ต้องไม่เกิน 18'),
  hours: z
    .number()
    .int('hours ต้องเป็นจำนวนเต็ม')
    .min(1, 'hours ต้องตั้งแต่ 1 ขึ้นไป')
    .max(4, 'hours ต้องไม่เกิน 4'),
});

// กฎข้ามเขตข้อมูล: เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา
// (ถ้า PATCH ไม่ได้ส่ง startHour และ hours มาพร้อมกัน ให้ผ่านไปก่อน)
const validEndTime = (d: { startHour?: number; hours?: number }) =>
  d.startHour === undefined ||
  d.hours === undefined ||
  d.startHour + d.hours <= 20;

const endTimeRule = {
  message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
  path: ['hours'],
};

// POST: ต้องมีครบทุกเขตข้อมูล เขตข้อมูลส่วนเกินถูกตัดทิ้ง
export const CreateBookingSchema = BookingBaseSchema.refine(
  validEndTime,
  endTimeRule,
);

// PATCH: ส่งบางเขตข้อมูลได้ แต่ห้ามมีเขตข้อมูลแปลกปลอม และห้ามส่ง {}
export const UpdateBookingSchema = BookingBaseSchema.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(validEndTime, endTimeRule);

// GET /v1/bookings
export const QueryBookingsSchema = z.object({
  room: RoomSchema.optional(),
  date: DateStringSchema.optional(),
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

// GET /v1/bookings/search?q=
export const SearchBookingsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
