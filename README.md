# skidsteer-spec-lookup

Zero-dependency Node.js CLI and MIT JSON dataset for looking up skid steer and compact track loader (CTL) operating weights, rated operating capacity (ROC), hydraulic flow (standard and high-flow GPM/PSI), dimensions, and OEM tire or rubber track sizes.

Covers 116 models across Bobcat, Caterpillar, Kubota, John Deere, Case, Takeuchi, New Holland, Gehl, and ASV.

Interactive web lookup and full charts: https://skidsteercharts.com/

## Requirements

- Node.js 18 or newer
- No external npm dependencies

## CLI Usage

```bash
# Look up a specific model
node bin/skidsteer.mjs spec S70
node bin/skidsteer.mjs spec "Kubota SVL75-2"

# Compare two machines side by side
node bin/skidsteer.mjs compare S70 T770

# Filter by brand, ROC, trailer weight cap, or hydraulic flow
node bin/skidsteer.mjs filter --brand bobcat --min-roc 2500 --max-weight 10500
node bin/skidsteer.mjs filter --min-flow 30 --json
```

## JavaScript API

```js
import { findLoader, listLoaders, compareLoaders } from './src/index.mjs';

const s70 = findLoader('S70');
console.log(s70.weightLbs, s70.rocLbs, s70.trackOrTire);

const trailerSafe = listLoaders({ minRoc: 2500, maxWeight: 10000 });
console.log(trailerSafe.length);
```

## Running Tests

```bash
npm test
```

## License

MIT (see `LICENSE`).
