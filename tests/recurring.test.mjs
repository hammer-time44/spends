import assert from 'node:assert/strict';
import test from 'node:test';
import { postDue } from '../src/lib/recurring.ts';

test('monthly catch-up preserves the original day and never reposts a due entry', () => {
  const store = {
    items: [],
    recurring: [{ next: '2024-01-31', day: 31, a: 100, c: 'needs', n: 'Subscription' }],
  };
  const result = postDue(store, '2024-03-31');
  assert.deepEqual(result.items.map((x) => x.d), ['2024-03-31', '2024-02-29', '2024-01-31']);
  assert.equal(result.recurring[0].next, '2024-04-30');
  assert.equal(postDue(result, '2024-03-31'), result);
  assert.equal(store.items.length, 0);
});

test('future rules wait and due expenses receive unique ids across year boundaries', () => {
  const rule = { next: '2026-12-31', day: 31, a: 50, c: 'needs', n: 'Rent' };
  const store = { items: [{ id: 24 }], recurring: [rule, { ...rule, next: '2027-03-31' }] };
  const result = postDue(store, '2027-02-28');
  assert.deepEqual(result.items.map((x) => x.id), [27, 26, 25, 24]);
  assert.equal(result.items[0].d, '2027-02-28');
  assert.equal(result.recurring[1].next, '2027-03-31');
});
