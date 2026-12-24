import { parseDay } from './travel-math.js';
import { umrahPriceSamples, priceReviewDate, priceMaxAgeDays } from '../data/umrah-prices.js';

const whole = (value, min, max) => value !== '' && Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max;
export function validateUmrahPlan(plan) {
  if (plan.budget !== '' && (!Number.isFinite(Number(plan.budget)) || Number(plan.budget) < 0)) return 'Enter a non-negative group budget or leave it blank.';
  if (plan.month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(plan.month)) return 'Choose a valid departure month.';
  if (plan.day && (!plan.month || parseDay(`${plan.month}-${String(plan.day).padStart(2, '0')}`) === null)) return 'Choose a departure month and a valid day within it.';
  if (!whole(plan.adults, 1, 20) || !whole(plan.children, 0, 20) || !whole(plan.infants, 0, 20)) return 'Enter at least one adult and whole-number traveller counts (up to 20 in each group).';
  if (!whole(plan.makkah, 1, 60) || !whole(plan.madinah, 0, 60)) return 'Enter 1–60 Makkah nights and 0–60 Madinah nights.';
  if (!whole(plan.rooms, 1, 20)) return 'Enter the number of rooms you want (1–20).';
  if (plan.childAges.length !== Number(plan.children) || plan.childAges.some(age => !whole(age, 2, 11))) return 'Enter each child’s age from 2 to 11. These are planning groups; airline and hotel age rules may differ.';
  if (!whole(plan.capacity, 1, 4)) return 'Choose a room size.';
  if (plan.privateRooms && Number(plan.rooms) * Number(plan.capacity) < Number(plan.adults) + Number(plan.children)) return 'Add rooms or choose a larger room size for the adults and children. Confirm infant and extra-bed rules with the hotel.';
  return null;
}

export function publishedUmrahMean(plan, today) {
  const checked = parseDay(priceReviewDate), now = parseDay(today);
  if (now === null || now < checked || now - checked > priceMaxAgeDays) return { reason: 'The price sample needs a fresh review. Enter a supplier quote instead.' };
  if (validateUmrahPlan(plan)) return { reason: 'Complete the traveller and room details first.' };
  if (plan.origin === 'Land only' || plan.season !== 'standard') return { reason: 'Land-only, Ramadan, peak and uncertain dates need a fresh quote; no surcharge or flight deduction is invented.' };
  if (Number(plan.children) || Number(plan.infants)) return { reason: 'This sample is adult-only. Request child and infant prices for your family.' };
  if (plan.privateRooms && Number(plan.adults) !== Number(plan.rooms) * Number(plan.capacity)) return { reason: 'The published per-person rates assume full room occupancy. A partially occupied private room needs its own quote.' };
  const sample = umrahPriceSamples.find(row => row.nights === Number(plan.makkah) + Number(plan.madinah) && row.tier === plan.tier && row.cities.includes(plan.origin));
  if (!sample) return { reason: 'No comparable published sample for this city, number of nights and hotel category. Use your own quote.' };
  const values = sample.offers.map(offer => offer.prices[plan.capacity]);
  if (values.length < 2 || values.some(value => !Number.isFinite(value))) return { reason: 'There are too few comparable prices for this room type.' };
  return { sample, mean: values.reduce((a, b) => a + b, 0) / values.length, min: Math.min(...values), max: Math.max(...values), count: values.length };
}

export function umrahBudget(plan, mode, quotes) {
  const error = validateUmrahPlan(plan);
  if (error) return { error };
  if (mode === 'plan') return { lines: [], total: null };
  const lines = [];
  const add = (key, label, quantity = 1) => {
    const raw = quotes[key];
    if (raw === '' || raw == null || !Number.isFinite(Number(raw)) || Number(raw) < 0) return false;
    lines.push({ label, amount: Number(raw) * quantity });
    return true;
  };
  const required = [];
  if (mode === 'package') {
    required.push(add('adult', 'Adult package places', Number(plan.adults)));
    if (Number(plan.children)) required.push(add('child', 'Child package places', Number(plan.children)));
    if (Number(plan.infants)) required.push(add('infant', 'Infant package places', Number(plan.infants)));
  } else if (mode === 'itemised') {
    if (!plan.privateRooms) return { error: 'For shared places with other pilgrims, use the per-person package method. Room-night calculations price whole rooms for your group.' };
    if (plan.origin !== 'Land only') {
      required.push(add('adultFlight', 'Adult return flights', Number(plan.adults)));
      if (Number(plan.children)) required.push(add('childFlight', 'Child return flights', Number(plan.children)));
      if (Number(plan.infants)) required.push(add('infantFlight', 'Infant return flights', Number(plan.infants)));
    }
    required.push(add('makkahRoom', 'Makkah rooms', Number(plan.rooms) * Number(plan.makkah)));
    if (Number(plan.madinah)) required.push(add('madinahRoom', 'Madinah rooms', Number(plan.rooms) * Number(plan.madinah)));
    required.push(add('services', 'Visa, insurance and service costs — group'), add('transfers', 'Transport — group'));
  } else return { error: 'Choose a budget method.' };
  required.push(add('extras', 'Meals and other costs — group'), add('contingency', 'Extra budget kept aside — group'));
  if (required.some(ok => !ok)) return { error: 'Enter every applicable PKR quote. Use 0 only for a cost confirmed included or not needed; a blank is an unknown price.' };
  const total = lines.reduce((sum, row) => sum + row.amount, 0);
  if (!Number.isFinite(total)) return { error: 'The amounts are too large to calculate.' };
  return { lines, total, average: total / (Number(plan.adults) + Number(plan.children) + Number(plan.infants)) };
}

export function umrahEnquiry(plan, budget, allowance = false) {
  const money = value => `PKR ${Math.round(value).toLocaleString('en-PK')}`;
  const dates = plan.month ? `${plan.month}${plan.day ? `-${String(plan.day).padStart(2, '0')}` : ' (any day)'}` : 'Dates flexible / to confirm';
  return [
    'Assalamu alaikum, please quote for this Umrah plan.',
    plan.origin === 'Land only' ? 'Land only — please exclude flights.' : `Departure: ${plan.origin}, Pakistan`,
    `Preferred departure: ${dates}${plan.flexible ? '; flexible dates' : ''}`,
    `Adults: ${plan.adults}; children: ${plan.children}${Number(plan.children) ? ` (ages ${plan.childAges.join(', ')})` : ''}; infants under 2: ${plan.infants}`,
    `Makkah: ${plan.makkah} nights; Madinah: ${plan.madinah} nights; ${Number(plan.makkah) + Number(plan.madinah)} hotel nights total.`,
    `${plan.privateRooms ? 'Private rooms' : 'Shared places (other pilgrims may share)'}: ${plan.rooms} requested room(s), ${plan.capacity}-person room preference. Confirm occupancy and infant rules.`,
    `Hotel preference: ${plan.tier}. Makkah: ${plan.makkahAccess}; Madinah: ${plan.madinahAccess}.`,
    `Transport preference: ${plan.transport}; ziyarat: ${plan.ziyarat ? 'requested' : 'not requested'}. Season: ${plan.season}.`,
    plan.budget !== '' ? `Group budget: ${money(Number(plan.budget))}.` : 'Group budget: to discuss.',
    budget.total != null ? `${allowance ? 'Historical-sample planning allowance' : 'Entered-cost budget'}: ${money(budget.total)} total; subject to confirmation.` : 'Please provide a full itemised group quote.',
    'Please confirm actual dates, flights/baggage, named hotels and room arrangements, visa/insurance, transport, meals, exclusions, cancellation terms and quote expiry. No booking has been made.',
  ].join('\n');
}
