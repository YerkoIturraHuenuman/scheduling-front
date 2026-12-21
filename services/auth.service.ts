import { http } from './http-client';
import type { User } from './catalogs.service';

export interface Session {
  token: string;
  expiresIn: number;
  user: User;
}

export const refreshSession = () => http<Session>('/auth/refresh', { method: 'POST' });

export const createSession = (code: string) => http<Session>('/auth/session', { method: 'POST', body: { code } });
