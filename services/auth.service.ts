import { http } from './http-client';
import type { Session } from '../types/auth.types';

export const refreshSession = () => http<Session>('/auth/refresh', { method: 'POST' });

export const createSession = (code: string) => http<Session>('/auth/session', { method: 'POST', body: { code } });
