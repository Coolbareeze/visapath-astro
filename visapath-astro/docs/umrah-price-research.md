# Pakistan Umrah planner: price sample and maintenance

Reviewed 24 December 2026. The planner uses manually curated public advertisements, not live inventory, supplier contracts or a representative national market average. No source website is queried by a visitor's browser.

## Included observations

| Comparison | Website | Quad PKR | Triple PKR | Double PKR |
| --- | --- | ---: | ---: | ---: |
| 14 nights, economy, Lahore | [Muhammad Travels](https://muhammadtravels.com/) | 280,000 | 298,000 | 335,000 |
| 14 nights, economy, Lahore | [Al Samad](https://alsamadgroup.com/14-days-umrah-package/) | 275,999 | 282,999 | 297,999 |
| 20 nights, advertised 3-star, general Pakistan reference | [Muhammad Travels](https://muhammadtravels.com/) | 395,000 | 430,000 | 500,000 |
| 20 nights, advertised 3-star, general Pakistan reference | [Ehbab-e-Medina](https://umrahtravels.pk/) | 353,000 | 369,000 | 418,000 |

Muhammad's provider price table says checked October 2026: 8+6 nights for economy and 13+7 for 3-star. Al Samad's selected economy offer is UP-101362, Lahore 21 January–4 February 2027; fourteen nights are inferred from the flight interval, not a separate hotel-voucher confirmation. Ehbab's table says updated 19 December 2026 and lists 12+8 nights; an exact departure is not stated. These differences remain visible to users. Broad provider categories do not establish identical hotels or independently certified star ratings.

Each price is advertised per adult/place for the specified occupancy. The providers describe return flights, visa, hotels and transport as included. Do not infer identical meals, insurance details, baggage or cancellation terms. Sources are linked for checking, not endorsed.

Arithmetic mean: add the two values for a comparison/room type and divide by two. Also show sample size and min/max. This intentionally uses one selected option per website, not all departures or every cheapest listing. Do not call it the national average. Do not blend land-only and flight-inclusive quotes, room types, hotel nights or peak travel with standard travel. No fractional child/infant fares, city uplifts or seasonal multipliers are derived.

## Exclusions / research limitations

- DTravel's current listing and package detail pages returned different prices and departure dates (listing January 2027 versus detail August 2026); the detail also had conflicting itinerary/meal descriptions. Excluded from the numeric sample pending confirmation.
- Some Bliss Travels and Amere Taiba detail/PDF pages were inaccessible to the research tool. Search snippets alone were not used as pricing evidence.
- Premium and Ramadan examples were outside the chosen comparison groups. They were not averaged into economy or general standard-date figures.
- No operator was contacted; no booking, licence or availability verification was performed. Advertised prices may change before the review expiry.

## Runtime use and refresh

`src/data/umrah-prices.js` records the observations and review date. `publishedUmrahMean` gates use by broad category, origin coverage, nights, room size, adult-only/full occupancy and user-confirmed standard dates. It does not predict the selected month's fare or the exact hotel split. The mean is opt-in as a labelled planning allowance. Any material plan edit clears an applied allowance. Land-only and unsupported plans retain manual quotation and enquiry modes.

The allowance button expires 30 days after the review date. Historical source tables remain available with their date. On refresh, open the exact source pages, check amounts, nights, dates, room basis and inclusions again, record changes here and update the data/review date together. Do not merely advance the review date. Run `npm test`, `npm run build`, `npm run audit:site` and check the browser flow after modifying observations or pricing rules.
