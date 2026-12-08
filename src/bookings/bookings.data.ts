export const ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;
export type Room = (typeof ROOMS)[number];

export type Booking = {
  id: number;
  room: Room;
  bookedBy: string;
  date: string; // YYYY-MM-DD
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'สมชาย ใจดี', date: '2026-12-01', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookedBy: 'Nattapong Wong', date: '2026-12-01', startHour: 13, hours: 3 },
  { id: 3, room: 'R301', bookedBy: 'Suda Rakdee', date: '2026-12-02', startHour: 8, hours: 1 },
  { id: 4, room: 'R401', bookedBy: 'สมชาย ใจดี', date: '2026-12-02', startHour: 10, hours: 4 },
  { id: 5, room: 'R402', bookedBy: 'Malee Suksan', date: '2026-12-03', startHour: 14, hours: 2 },
  { id: 6, room: 'R301', bookedBy: 'Nattapong Wong', date: '2026-12-01', startHour: 14, hours: 2 },
  { id: 7, room: 'R302', bookedBy: 'Kanya Boonma', date: '2026-12-02', startHour: 9, hours: 3 },
  { id: 8, room: 'R401', bookedBy: 'Suda Rakdee', date: '2026-12-03', startHour: 16, hours: 2 },
  { id: 9, room: 'R402', bookedBy: 'Malee Suksan', date: '2026-12-01', startHour: 11, hours: 1 },
  { id: 10, room: 'R301', bookedBy: 'Kanya Boonma', date: '2026-12-03', startHour: 18, hours: 1 },
];
