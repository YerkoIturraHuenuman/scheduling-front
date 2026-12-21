import { http } from '@/services/http-client';
import type { DashboardSummary, OffersPage, Period, LostAppointmentsPage } from '../_types/dashboard.types';

export const listLostAppointments = (p: Period & { reason: string; search?: string; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<LostAppointmentsPage>('/dashboard/lost', { query: { ...p }, signal });

export const getSummary = (p: Period, signal?: AbortSignal) =>
  http<DashboardSummary>('/dashboard/summary', { query: { ...p }, signal });

export const listPeriodOffers = (p: Period & { response?: string; search?: string; page: number; pageSize: number }, signal?: AbortSignal) =>
  http<OffersPage>('/dashboard/offers', { query: { ...p }, signal });
