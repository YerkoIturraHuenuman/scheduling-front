'use server';

import { createSession, refreshSession } from '@/services/auth.service';
import { toResult } from '@/utils/action-result';

export const createSessionAction = async (code: string) => toResult(createSession(code));

export const refreshSessionAction = async (token: string | null) => toResult(refreshSession(token));
