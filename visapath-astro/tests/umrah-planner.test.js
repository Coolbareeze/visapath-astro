import test from 'node:test';
import assert from 'node:assert/strict';
import { validateUmrahPlan, publishedUmrahMean, umrahBudget, umrahEnquiry } from '../src/lib/umrah-planner.js';
const plan = { origin: 'Lahore', adults: '2', children: '0', infants: '0', childAges: [], makkah: '8', madinah: '6', capacity: '2', rooms: '1', privateRooms: true, tier: 'Economy', season: 'standard', month: '', day: '', budget: '', transport: 'Shared coach', ziyarat: true, makkahAccess: 'Shuttle acceptable', madinahAccess: 'Please advise' };
const quotes = { adult: '300000', extras: '0', contingency: '0' };
test('Umrah quotes distinguish package places, per-room nights and group costs', () => {
  assert.equal(umrahBudget(plan, 'plan', {}).total, null);
  assert.equal(umrahBudget(plan, 'package', { ...quotes, extras: '20000' }).total, 620000);
  const individual = { adultFlight: '100000', makkahRoom: '8000', madinahRoom: '6000', services: '40000', transfers: '20000', extras: '0', contingency: '0' };
  assert.equal(umrahBudget(plan, 'itemised', individual).total, 360000);
  assert.equal(umrahBudget({ ...plan, origin: 'Land only' }, 'itemised', individual).total, 160000);
  assert.match(umrahBudget({ ...plan, privateRooms: false }, 'itemised', individual).error, /shared places/);
  assert.equal(umrahBudget({ ...plan, rooms: '2' }, 'itemised', individual).total, 460000);
});
test('unknown prices and family prices never silently become zero or adult percentages', () => {
  const family = { ...plan, children: '1', childAges: ['7'], infants: '1', rooms: '2' };
  assert.match(umrahBudget(family, 'package', quotes).error, /every applicable/);
  assert.equal(umrahBudget(family, 'package', { ...quotes, child: '200000', infant: '50000' }).total, 850000);
  assert.match(umrahBudget(plan, 'package', { ...quotes, adult: '' }).error, /unknown price/);
  assert.match(umrahBudget(plan, 'package', { ...quotes, adult: '-1' }).error, /every applicable/);
  assert.equal(umrahBudget(plan, 'package', { ...quotes, adult: '0' }).total, 0);
});
test('plan validation handles dates, ages, room capacity and optional Madinah', () => {
  assert.equal(validateUmrahPlan(plan), null);
  assert.match(validateUmrahPlan({ ...plan, adults: '' }), /adult/);
  assert.match(validateUmrahPlan({ ...plan, children: '1', childAges: [''] }), /age/);
  assert.match(validateUmrahPlan({ ...plan, adults: '3' }), /Add rooms/);
  assert.equal(validateUmrahPlan({ ...plan, infants: '1' }), null); // no invented infant-bed policy
  assert.equal(validateUmrahPlan({ ...plan, madinah: '0' }), null);
  assert.match(validateUmrahPlan({ ...plan, month: '2027-02', day: '30' }), /valid day/);
  assert.match(validateUmrahPlan({ ...plan, day: '1' }), /month/);
  assert.match(validateUmrahPlan({ ...plan, budget: '-1' }), /budget/);
});
test('published mean uses matching samples and expires; no interpolation or peak discount', () => {
  const reference = publishedUmrahMean(plan, '2026-12-24');
  assert.equal(reference.count, 2);
  assert.equal(reference.mean, (335000 + 297999) / 2);
  assert.equal(reference.min, 297999);
  assert.equal(reference.max, 335000);
  const long = { ...plan, makkah: '13', madinah: '7', tier: '3-star', adults: '4', capacity: '4' };
  assert.equal(publishedUmrahMean(long, '2026-12-24').mean, 374000);
  for (const patch of [{ origin: 'Karachi' }, { tier: '5-star' }, { season: 'peak' }, { season: 'unsure' }, { origin: 'Land only' }, { adults: '1' }, { infants: '1' }, { makkah: '9' }]) assert.ok(publishedUmrahMean({ ...plan, ...patch }, '2026-12-24').reason);
  assert.ok(publishedUmrahMean(plan, '2027-01-24').reason);
  assert.ok(publishedUmrahMean(plan, '2026-12-23').reason);
});
test('enquiry carries family ages, land-only scope and provenance rather than a booking promise', () => {
  const family = { ...plan, origin: 'Land only', children: '1', childAges: ['7'], rooms: '2', month: '2027-01', day: '15' };
  const message = umrahEnquiry(family, { total: 500000 }, true);
  assert.match(message, /exclude flights/);
  assert.match(message, /ages 7/);
  assert.match(message, /2027-01-15/);
  assert.match(message, /Historical-sample/);
  assert.match(message, /No booking has been made/);
});
