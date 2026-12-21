import { http } from './http-client';
import type { Session } from '../types/auth.types';

export const refreshSession = (token?: string | null) => http<Session>('/auth/refresh', { method: 'POST', token });

export const createSession = (code: string) => http<Session>('/auth/session', { method: 'POST', body: { code } });
