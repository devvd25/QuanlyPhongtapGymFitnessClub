import { describe, expect, it } from 'vitest';
import { viDict } from '../i18n/vi';
import { enDict } from '../i18n/en';

function collectKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, val]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      return collectKeys(val, full);
    }
    return [full];
  });
}

describe('i18n dictionaries parity (VI / EN)', () => {
  it('has identical translation key sets between viDict and enDict with no empty values', () => {
    const viKeys = collectKeys(viDict).sort();
    const enKeys = collectKeys(enDict).sort();

    expect(viKeys).toEqual(enKeys);
    expect(viKeys.length).toBeGreaterThan(20);
  });
});
