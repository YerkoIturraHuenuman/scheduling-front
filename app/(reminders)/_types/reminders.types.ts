export interface Reminder {
  id: number;
  position: number;
  appointmentId: string;
  patientId: string;
  appointmentStartsAt: string;
  professional: string;
  specialty: string;
  room: string;
  noShows90d: number;
  noShowRisk: boolean;
  reason: string;
  status: 'pending' | 'sent';
  channel: string | null;
  sentAt: string | null;
  sentBy: string | null;
}

export interface RemindersPage {
  items: Reminder[];
  total: number;
  page: number;
  pageSize: number;
}

export interface GenerationResult {
  centerId: string;
  date: string;
  candidates: number;
  created: number;
  updated: number;
  skippedBySent: number;
}

export type DeliveryFilter = 'pending' | 'sent' | 'all';
