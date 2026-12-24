import { useEffect, useState } from 'react';
import { validateUmrahPlan, publishedUmrahMean, umrahBudget, umrahEnquiry } from '../../lib/umrah-planner.js';
import { priceReviewLabel } from '../../data/umrah-prices.js';
import '../../styles/umrah-planner.css';

const money = value => `PKR ${Math.round(value).toLocaleString('en-PK')}`;
const initialQuotes = { adult: '', child: '', infant: '', adultFlight: '', childFlight: '', infantFlight: '', makkahRoom: '', madinahRoom: '', services: '', transfers: '', extras: '0', contingency: '0' };
const initialPlan = { origin: 'Lahore', month: '', day: '', flexible: true, adults: '2', children: '0', infants: '0', childAges: [], makkah: '8', madinah: '6', capacity: '2', rooms: '1', privateRooms: true, tier: 'Economy', makkahAccess: 'Please advise', madinahAccess: 'Please advise', transport: 'Shared coach', ziyarat: true, season: 'unsure', budget: '' };
const cities = ['Lahore', 'Karachi', 'Islamabad', 'Multan', 'Peshawar', 'Faisalabad', 'Sialkot', 'Other Pakistan airport', 'Land only'];
function NumberField({ label, value, onChange, min = 0, max, step = 1, help }) {
  return <label className="up-field"><span>{label}</span><input type="number" min={min} max={max} step={step} value={value} onChange={event => onChange(event.target.value)} />{help && <small>{help}</small>}</label>;
}
function SelectField({ label, value, onChange, options }) {
  return <label className="up-field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>)}</select></label>;
}
export default function UmrahCostCalculator() {
  const [plan, setPlan] = useState(initialPlan), [quotes, setQuotes] = useState(initialQuotes);
  const [mode, setMode] = useState('plan'), [allowance, setAllowance] = useState(false);
  const [today, setToday] = useState(''), [showEnquiry, setShowEnquiry] = useState(false), [copyStatus, setCopyStatus] = useState('');
  useEffect(() => { const d = new Date(); setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }, []);
  function change(patch) {
    setPlan(previous => ({ ...previous, ...patch }));
    if (patch.origin && patch.origin !== plan.origin) { setQuotes(initialQuotes); setAllowance(false); }
    else if (allowance && Object.keys(patch).some(key => key !== 'budget')) { setQuotes(previous => ({ ...previous, adult: '' })); setAllowance(false); }
    setCopyStatus('');
  }
  function changeChildren(value) {
    const count = Number(value);
    change({ children: value, childAges: Number.isInteger(count) && count >= 0 && count <= 20 ? Array.from({ length: count }, (_, i) => plan.childAges[i] ?? '') : [] });
  }
  function quote(key, value) { setQuotes(previous => ({ ...previous, [key]: value })); if (key === 'adult') setAllowance(false); setCopyStatus(''); }
  const planError = validateUmrahPlan(plan), result = umrahBudget(plan, mode, quotes), reference = publishedUmrahMean(plan, today);
  const enquiry = umrahEnquiry(plan, result, allowance);
  const totalNights = Number(plan.makkah) + Number(plan.madinah), people = Number(plan.adults) + Number(plan.children) + Number(plan.infants);
  const daysInMonth = /^\d{4}-\d{2}$/.test(plan.month) ? new Date(Number(plan.month.slice(0, 4)), Number(plan.month.slice(5)), 0).getDate() : 31;
  const costField = (key, label, help) => <NumberField key={key} label={label} value={quotes[key]} step="0.01" onChange={value => quote(key, value)} help={help} />;
  async function copy() {
    try { await navigator.clipboard.writeText(enquiry); setCopyStatus('Message copied. Paste it into a chat with your chosen agent.'); }
    catch { setCopyStatus('Copy was unavailable. Select and copy the preview text below.'); }
  }
  return <div className="umrah-planner"><div className="up-layout"><div className="up-form">
    <section className="up-card" aria-labelledby="up-trip">
      <p className="up-eyebrow">01 / Your journey · Aap ka safar</p><h2 id="up-trip">Start with your trip</h2>
      <div className="up-grid">
        <SelectField label="Departure airport" value={plan.origin} options={cities} onChange={origin => change({ origin })} />
        <label className="up-field"><span>Preferred departure month (optional)</span><input type="month" min={today.slice(0, 7) || undefined} value={plan.month} onChange={event => change({ month: event.target.value, day: '' })} /></label>
        <SelectField label="Preferred departure day" value={plan.day} options={[{ value: '', label: 'Any day / to confirm' }, ...Array.from({ length: daysInMonth }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))]} onChange={day => change({ day })} />
        <SelectField label="Travel period" value={plan.season} options={[{ value: 'unsure', label: 'Not sure — please advise' }, { value: 'standard', label: 'Standard dates (not Ramadan / peak)' }, { value: 'peak', label: 'Ramadan / school holidays / peak dates' }]} onChange={season => change({ season })} />
      </div>
      <label className="up-check"><input type="checkbox" checked={plan.flexible} onChange={event => change({ flexible: event.target.checked })} />My dates are flexible</label>
      <p className="up-help" lang="ur-Latn">Apna shehar aur safar ka mahina chunain. Ticket pehle se hai to “Land only” chunain. Flights aur travel dates agent se confirm hon gi.</p>
    </section>
    <section className="up-card" aria-labelledby="up-family">
      <p className="up-eyebrow">02 / Your family · Kitne log?</p><h2 id="up-family">Who is travelling?</h2>
      <div className="up-grid up-three"><NumberField label="Adults (12+)" value={plan.adults} min={1} max={20} onChange={adults => change({ adults })} /><NumberField label="Children (2–11)" value={plan.children} max={20} onChange={changeChildren} /><NumberField label="Infants (under 2)" value={plan.infants} max={20} onChange={infants => change({ infants })} /></div>
      {plan.childAges.length > 0 && <div className="up-grid">{plan.childAges.map((age, i) => <NumberField key={i} label={`Child ${i + 1} age at travel`} value={age} min={2} max={11} onChange={value => change({ childAges: plan.childAges.map((old, index) => index === i ? value : old) })} />)}</div>}
      <p className="up-help">These age groups organise your enquiry. Each airline and hotel confirms its own child, infant and bed pricing.</p>
    </section>
    <section className="up-card" aria-labelledby="up-stay">
      <p className="up-eyebrow">03 / Your stay · Hotel aur raatain</p><h2 id="up-stay">Make time for both cities</h2>
      <div className="up-presets" aria-label="Hotel-night presets">{[[7, 4, 3], [10, 6, 4], [14, 8, 6], [20, 13, 7], [21, 14, 7]].map(([nights, makkah, madinah]) => <button key={nights} type="button" aria-pressed={Number(plan.makkah) === makkah && Number(plan.madinah) === madinah} onClick={() => change({ makkah: String(makkah), madinah: String(madinah) })}>{nights} nights</button>)}</div>
      <div className="up-grid">
        <NumberField label="Makkah hotel nights" value={plan.makkah} min={1} max={60} onChange={makkah => change({ makkah })} /><NumberField label="Madinah hotel nights" value={plan.madinah} max={60} onChange={madinah => change({ madinah })} />
        <SelectField label="Room size preference" value={plan.capacity} options={[{ value: '4', label: 'Quad — 4 people' }, { value: '3', label: 'Triple — 3 people' }, { value: '2', label: 'Double — 2 people' }, { value: '1', label: 'Single — 1 person' }]} onChange={capacity => change({ capacity })} />
        <NumberField label="Requested number of rooms" value={plan.rooms} min={1} max={20} onChange={rooms => change({ rooms })} />
        <SelectField label="Room arrangement" value={String(plan.privateRooms)} options={[{ value: 'true', label: 'Private rooms for our group' }, { value: 'false', label: 'Shared places with other pilgrims' }]} onChange={value => change({ privateRooms: value === 'true' })} />
        <SelectField label="Hotel category preference" value={plan.tier} options={['Economy', '3-star', '4-star', '5-star']} onChange={tier => change({ tier })} />
        <SelectField label="Makkah hotel access" value={plan.makkahAccess} options={['Please advise', 'Walking distance preferred', 'Shuttle acceptable', 'Closest practical access needed']} onChange={makkahAccess => change({ makkahAccess })} />
        <SelectField label="Madinah hotel access" value={plan.madinahAccess} options={['Please advise', 'Walking distance preferred', 'Shuttle acceptable', 'Closest practical access needed']} onChange={madinahAccess => change({ madinahAccess })} />
      </div>
      <p className="up-help" lang="ur-Latn">Yahan hotel ki raatain gini jati hain. “15 days” package mein 14 raatain bhi ho sakti hain. Infant ke liye khud se extra room nahin lagaya jata; cot, extra bed aur room capacity hotel se confirm karein.</p>
      <div className="up-grid"><SelectField label="Transport preference" value={plan.transport} options={['Shared coach', 'Private vehicle', 'Train plus local transfers', 'Arrange myself', 'Please advise']} onChange={transport => change({ transport })} /><NumberField label="Group budget in PKR (optional)" value={plan.budget} step="1000" onChange={budget => change({ budget })} /></div>
      <label className="up-check"><input type="checkbox" checked={plan.ziyarat} onChange={event => change({ ziyarat: event.target.checked })} />Request ziyarat in the quote</label>
    </section>
    <section className="up-card" aria-labelledby="up-cost">
      <p className="up-eyebrow">04 / Your budget · Kharchay ka andaza</p><h2 id="up-cost">Plan now, add prices when ready</h2>
      <SelectField label="Budget method" value={mode} options={[{ value: 'plan', label: 'Plan only — ask an agent for prices' }, { value: 'package', label: 'Package price per person' }, { value: 'itemised', label: 'Add separate flight, hotel and service quotes' }]} onChange={value => { setMode(value); if (allowance) { setAllowance(false); setQuotes(previous => ({ ...previous, adult: '' })); } setCopyStatus(''); }} />
      {mode !== 'plan' && <><p className="up-help">All prices below are in PKR. For land-only, enter quotes excluding flights. Reconfirm them if you change dates or arrangements. Enter 0 only where included or not needed. <a href="/tools/pkr-currency-converter/">Convert a SAR quote first</a>.</p><div className="up-grid">
        {mode === 'package' ? <>{costField('adult', 'Package price per adult (PKR)')}{Number(plan.children) > 0 && costField('child', 'Package price per child (PKR)', 'Use a quote covering these ages. If prices differ, enter their actual quoted average.')}{Number(plan.infants) > 0 && costField('infant', 'Package price per infant (PKR)')}</> : <>
          {plan.origin !== 'Land only' && <>{costField('adultFlight', 'Return flight per adult (PKR)')}{Number(plan.children) > 0 && costField('childFlight', 'Return flight per child (PKR)')}{Number(plan.infants) > 0 && costField('infantFlight', 'Return flight per infant (PKR)')}</>}
          {costField('makkahRoom', 'Makkah: PKR per room per night')}{Number(plan.madinah) > 0 && costField('madinahRoom', 'Madinah: PKR per room per night')}{costField('services', 'Visa, insurance and service costs: group PKR')}{costField('transfers', 'All quoted transport: group PKR')}
        </>}{costField('extras', 'Meals / other costs not included: group PKR')}{costField('contingency', 'Extra budget kept aside: group PKR')}
      </div><p className="up-help" lang="ur-Latn">Poora package price dalain to flights, visa aur hotel dobara add na karein. Bachon aur infants ka asal quote lein; adult price ka fixed percent istemal nahin hota.</p></>}
      <details className="up-reference"><summary>Compare published Pakistani package prices</summary>
        <p>Small advertised-price sample reviewed {priceReviewLabel}. Includes flights, visa, hotels and transport as described by providers; meals and other inclusions vary. This is a historical comparison, not a quote for your selected month, exact hotels or city-to-city price difference.</p>
        {reference.mean != null ? <><p><strong>{money(reference.mean)} mean per adult</strong><br />Range {money(reference.min)}–{money(reference.max)} · {reference.count} provider prices · {reference.sample.label} · {plan.capacity}-person room.</p><p>The Makkah/Madinah splits and travel dates differ. Use this only as an initial allowance; confirm an exact quote.</p><button type="button" className="up-secondary" onClick={() => { setMode('package'); setQuotes(previous => ({ ...previous, adult: String(reference.mean) })); setAllowance(true); setCopyStatus(''); }}>Use mean as a planning allowance</button></> : <p>{reference.reason}</p>}
        <p><a href="#price-research">See all sampled prices and how the mean is calculated</a>.</p>
      </details>
    </section>
  </div>
  <aside className="up-summary" aria-label="Your Umrah plan"><p className="up-eyebrow">Your Umrah, clearly planned</p><h2>Your plan at a glance</h2>
    <dl className="up-facts"><div><dt>Departure</dt><dd>{plan.origin}</dd></div><div><dt>Travellers</dt><dd>{Number.isFinite(people) ? people : 'Check counts'}</dd></div><div><dt>Hotel stay</dt><dd>{Number.isFinite(totalNights) ? totalNights : '—'} nights</dd></div><div><dt>Rooms requested</dt><dd>{plan.rooms || '—'} × {plan.capacity}-person</dd></div></dl>
    <div className="up-result" aria-live="polite">{result.error ? <p>{result.error}</p> : result.total == null ? <><strong className="up-total">Ready to request prices</strong><p>Build your plan without guessing costs. Add a written quote whenever you have one.</p></> : <><span>{allowance ? 'Sample-based planning allowance' : 'Your entered-cost budget'}</span><strong className="up-total">{money(result.total)}</strong><p>{money(result.average)} average per traveller (includes infants; not an individual fare)</p><dl className="up-lines">{result.lines.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{money(row.amount)}</dd></div>)}</dl>{plan.budget !== '' && Number(plan.budget) >= 0 && <p>{Number(plan.budget) >= result.total ? `${money(Number(plan.budget) - result.total)} left within your budget.` : `${money(result.total - Number(plan.budget))} above your budget.`}</p>}</>}</div>
    <p className="up-help">Preferences and calculations only. Availability, rooms and complete prices must be confirmed. Your plan stays in this page; reloading clears it.</p>
    <button type="button" className="up-primary" disabled={!!planError} onClick={() => { setShowEnquiry(true); setCopyStatus(''); }}>Prepare my enquiry →</button>
    {showEnquiry && !planError && <section className="up-enquiry" aria-label="Enquiry preview"><h3>Your message preview</h3><p>Copy this into a chat with your chosen agent. Nothing is sent automatically.</p><textarea aria-label="Umrah enquiry message" readOnly value={enquiry} rows={15} /><pre className="up-print-only">{enquiry}</pre><div className="up-actions"><button type="button" className="up-primary" onClick={copy}>Copy message</button><button type="button" className="up-secondary" onClick={() => window.print()}>Print / save plan</button></div><p role="status">{copyStatus}</p></section>}
  </aside></div></div>;
}
