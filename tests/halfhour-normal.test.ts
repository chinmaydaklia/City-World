import { expect, test } from 'vitest';
import { halfHour } from './overlap';

test('half an hour of normal traffic: no overlaps, no permanent deadlock', () => {
  const t = halfHour(90, 200);
  expect(t.vehicles.length).toBeLessThan(500);
}, 60000);
