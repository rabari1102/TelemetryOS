import { generateApiKey, hashApiKey, verifyApiKey, signWebhookPayload } from '../../packages/shared-auth/src';

describe('shared-auth utilities', () => {
  it('generateApiKey should return 64-char hex string', () => {
    const key = generateApiKey();
    expect(key).toHaveLength(64);
    expect(key).toMatch(/^[a-f0-9]{64}$/);
  });

  it('generateApiKey should produce unique keys', () => {
    const keys = new Set(Array.from({ length: 100 }, generateApiKey));
    expect(keys.size).toBe(100);
  });

  it('hashApiKey should return 64-char SHA-256 hex', () => {
    const hash = hashApiKey('test-api-key');
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('verifyApiKey should return true for correct key', () => {
    const key = generateApiKey();
    const hash = hashApiKey(key);
    expect(verifyApiKey(key, hash)).toBe(true);
  });

  it('verifyApiKey should return false for wrong key', () => {
    const hash = hashApiKey('correct-key');
    expect(verifyApiKey('wrong-key', hash)).toBe(false);
  });

  it('signWebhookPayload should produce consistent HMAC', () => {
    const payload = JSON.stringify({ alertId: 'test-123' });
    const sig1 = signWebhookPayload(payload, 'secret');
    const sig2 = signWebhookPayload(payload, 'secret');
    expect(sig1).toBe(sig2);
  });

  it('signWebhookPayload should differ with different secrets', () => {
    const payload = 'test';
    expect(signWebhookPayload(payload, 'secret1')).not.toBe(signWebhookPayload(payload, 'secret2'));
  });
});
