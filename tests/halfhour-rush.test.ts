import { expect, test } from 'vitest';
import { halfHour } from './overlap';

test('half an hour of rush traffic: no overlaps, no permanent deadlock', () => {
  const t = halfHour(260, 400);
  expect(t.failed).toBeLessThan(t.arrived * 0.05);
}, 60000);
