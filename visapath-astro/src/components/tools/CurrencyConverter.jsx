import { useState, useEffect } from 'react';
import { convertFee } from '../../lib/travel-math.js';

const CURRENCIES = ['USD', 'PKR', 'GBP', 'EUR', 'AED', 'SAR', 'TRY', 'THB', 'MYR', 'CAD', 'AUD', 'SGD', 'QAR', 'OMR', 'CNY', 'JPY', 'INR'];

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState('GBP');
  const [to, setTo] = useState('PKR');
  const [rates, setRates] = useState(null);
  const [updated, setUpdated] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://open.er-api.com/v6/latest/USD', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Rates unavailable');
        return response.json();
      })
      .then(data => {
        const timestamp = Number(data.time_last_update_unix) * 1000;
        const age = Date.now() - timestamp;
        if (data.result !== 'success' || !Number.isFinite(timestamp) ||
            age < -3600000 || age > 72 * 3600000 ||
            !CURRENCIES.every(code => Number.isFinite(data.rates?.[code]) && data.rates[code] > 0)) {
          throw new Error('Invalid or outdated rates');
        }
        setRates(data.rates);
        setUpdated(new Date(timestamp).toLocaleDateString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
        }));
      })
      .catch(error => {
        if (error.name !== 'AbortError') setError(true);
      });
    return () => controller.abort();
  }, []);

  const validAmount = amount !== '' && Number.isFinite(Number(amount)) && Number(amount) >= 0;
  const result = validAmount && rates ? convertFee(Number(amount), from, to, rates) : null;

  const swap = () => { setFrom(to); setTo(from); };
  const fmt = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="mb-6">
        <p className="text-sm font-medium text-gray-700 mb-2">Quick USD to PKR amounts</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Quick USD to PKR amounts">
          {[100, 500, 1000, 5000, 10000].map(value => (
            <button key={value} type="button"
              onClick={() => { setAmount(value); setFrom('USD'); setTo('PKR'); }}
              aria-label={'Convert USD ' + value.toLocaleString('en-GB') + ' to PKR'}
              aria-pressed={Number(amount) === value && from === 'USD' && to === 'PKR'}
              className="border border-brand-600 text-brand-600 rounded-lg px-4 py-3 font-medium hover:bg-brand-50 aria-pressed:bg-brand-50">
              USD {value.toLocaleString('en-GB')}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-600 mt-2">Choose an amount to convert US dollars to Pakistani rupees. You can change the amount and currencies below.</p>
      </div>
      <div className="mb-4">
        <label htmlFor="converter-amount" className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
        <input id="converter-amount" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)}
               className="border border-gray-300 rounded-lg px-3 py-2 w-full text-lg" />
      </div>

      <div className="grid grid-cols-5 gap-2 items-end mb-6">
        <div className="col-span-2">
          <label htmlFor="converter-from" className="block text-sm font-medium text-gray-700 mb-2">From</label>
          <select id="converter-from" value={from} onChange={(e) => setFrom(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full">
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="text-center pb-2">
          <button onClick={swap} className="text-brand-600 text-xl" aria-label="Swap">⇄</button>
        </div>
        <div className="col-span-2">
          <label htmlFor="converter-to" className="block text-sm font-medium text-gray-700 mb-2">To</label>
          <select id="converter-to" value={to} onChange={(e) => setTo(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full">
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-brand-50 border border-brand-500 rounded-lg p-6 text-center" aria-live="polite">
        {error ? (
          <div className="text-red-600 text-sm">Current rates are unavailable. Please refresh or check with your bank.</div>
        ) : !validAmount ? (
          <div className="text-gray-600 text-sm">Enter an amount of zero or more.</div>
        ) : !rates ? (
          <div className="text-gray-500 text-sm">Loading live rates…</div>
        ) : (
          <>
            <div className="text-sm text-gray-600 mb-1">{fmt(amount)} {from} =</div>
            <div className="text-4xl font-bold text-brand-600">{fmt(result)} {to}</div>
            <div className="text-xs text-gray-500 mt-2">
              Reference rate · Updated {updated} (UTC) · Bank rates and charges may differ
            </div>
          </>
        )}
      </div>
    </div>
  );
}
