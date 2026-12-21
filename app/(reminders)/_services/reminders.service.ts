import { http } from '@/services/http-client';
import type { Reminder, RemindersPage, GenerationResult, DeliveryFilter } from '../_types/reminders.types';

export const listReminders = (p: { centerId: string; date: string; status: DeliveryFilter; search?: string; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<RemindersPage>('/reminders', { query: { ...p, status: p.status === 'all' ? undefined : p.status }, signal });

export const generateReminders = (centerId: string, date: string) =>
  http<GenerationResult>('/reminders/generate', { method: 'POST', body: { centerId, date } });

export const sendReminder = (id: number) => http<Reminder>(`/reminders/${id}/send`, { method: 'POST' });
