'use server';

import { toResult } from '@/utils/action-result';
import { generateReminders, sendReminder } from '../_services/reminders.service';

export const generateRemindersAction = async (token: string | null, centerId: string, date: string) =>
  toResult(generateReminders(centerId, date, token));

export const sendReminderAction = async (token: string | null, id: number) => toResult(sendReminder(id, token));
