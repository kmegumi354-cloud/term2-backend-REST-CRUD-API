export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;
export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export type Menu = {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  { id: 1, name: 'ข้าวมันไก่', shop: 'ร้านป้าแดง', category: 'rice', price: 40, spicyLevel: 0 },
  { id: 2, name: 'ก๋วยเตี๋ยวเรือ', shop: 'ร้านลุงชาติ', category: 'noodle', price: 45, spicyLevel: 2 },
  { id: 3, name: 'ข้าวผัดกะเพราหมูสับ', shop: 'ร้านป้าแดง', category: 'rice', price: 50, spicyLevel: 4 },
  { id: 4, name: 'ชาเย็น', shop: 'Cafe Mju', category: 'drink', price: 30, spicyLevel: 0 },
  { id: 5, name: 'ขนมครก', shop: 'ร้านน้ำใจ', category: 'dessert', price: 25, spicyLevel: 0 },
  { id: 6, name: 'ผัดไทยกุ้งสด', shop: 'ร้านลุงชาติ', category: 'noodle', price: 60, spicyLevel: 1 },
  { id: 7, name: 'ข้าวขาหมู', shop: 'ร้านป้าแดง', category: 'rice', price: 55, spicyLevel: 0 },
  { id: 8, name: 'ต้มยำเส้นเล็ก', shop: 'ร้านลุงชาติ', category: 'noodle', price: 50, spicyLevel: 5 },
  { id: 9, name: 'กาแฟเย็น', shop: 'Cafe Mju', category: 'drink', price: 40, spicyLevel: 0 },
  { id: 10, name: 'บัวลอยไข่หวาน', shop: 'ร้านน้ำใจ', category: 'dessert', price: 35, spicyLevel: 0 },
];
