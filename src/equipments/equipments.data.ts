export const EQUIPMENT_TYPES = ['camera', 'laptop', 'sensor', 'projector'] as const;
export const EQUIPMENT_STATUSES = ['available', 'borrowed', 'repair'] as const;

export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export type Equipment = {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Canon EOS R50', type: 'camera', status: 'available', pricePerDay: 300, year: 2566 },
  { id: 2, name: 'Dell Latitude 5440', type: 'laptop', status: 'borrowed', pricePerDay: 250, year: 2567 },
  { id: 3, name: 'Epson EB-X49', type: 'projector', status: 'available', pricePerDay: 400, year: 2565 },
  { id: 4, name: 'Arduino Sensor Kit', type: 'sensor', status: 'available', pricePerDay: 80, year: 2566 },
  { id: 5, name: 'Sony ZV-E10', type: 'camera', status: 'repair', pricePerDay: 350, year: 2564 },
  { id: 6, name: 'MacBook Air M2', type: 'laptop', status: 'available', pricePerDay: 500, year: 2567 },
  { id: 7, name: 'Raspberry Pi Sensor Hub', type: 'sensor', status: 'borrowed', pricePerDay: 100, year: 2568 },
  { id: 8, name: 'BenQ MX550', type: 'projector', status: 'repair', pricePerDay: 380, year: 2562 },
  { id: 9, name: 'Lenovo ThinkPad T14', type: 'laptop', status: 'available', pricePerDay: 280, year: 2566 },
  { id: 10, name: 'DHT22 Temperature Sensor', type: 'sensor', status: 'available', pricePerDay: 30, year: 2563 },
];
