import { changeRecords } from '@/lib/store';
import { createHash } from 'node:crypto';

/** Reserve an attempt before checking a password, including concurrent attempts. */
export async function reserveLoginAttempt(caller: string): Promise<boolean> {
  const key = createHash('sha256').update(caller.slice(0, 200)).digest('hex');
  return changeRecords<{ key: string; at: number }[], boolean>('login-attempts.json', [], (all) => {
    const recent = all.filter((attempt) => attempt.at > Date.now() - 15 * 60_000).slice(-2000);
    return recent.filter((attempt) => attempt.key === key).length >= 10
      ? { value: recent, result: false }
      : { value: [...recent, { key, at: Date.now() }], result: true };
  });
}
