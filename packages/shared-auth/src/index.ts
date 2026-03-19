import * as crypto from 'crypto';
export const generateApiKey = (): string => crypto.randomBytes(32).toString('hex');
export const hashApiKey = (k: string): string => crypto.createHash('sha256').update(k).digest('hex');
export const verifyApiKey = (raw: string, hash: string): boolean => hashApiKey(raw) === hash;
export const signWebhookPayload = (payload: string, secret: string): string => crypto.createHmac('sha256', secret).update(payload).digest('hex');
