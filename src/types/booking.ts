import { Language } from '../i18n/translations';

export type BookingStatus = 'new' | 'confirmed' | 'seated' | 'done' | 'cancelled';

export interface BookingRecord {
  id: string;
  code: string;
  floor: 1 | 2;
  tableIds: string[];
  tableNumbers: number[];
  name: string;
  phone: string;
  guests: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  preference: string;
  note: string;
  internalNote: string;
  status: BookingStatus;
  language: Language;
  createdAt: string;
  updatedAt: string;
}

export interface BlockedTableRecord {
  id: string;
  floor: 1 | 2;
  tableId: string;
  tableNumber: number;
  date: string; // YYYY-MM-DD
  fromTime: string; // HH:mm
  toTime: string; // HH:mm
  reason: string;
  createdAt: string;
}

export interface AvailabilityResponse {
  date: string;
  time: string;
  durationMinutes: number;
  bookedTableIds: string[];
  blockedTableIds: string[];
}
