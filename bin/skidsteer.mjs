#!/usr/bin/env node
import { listLoaders, findLoader, compareLoaders } from '../src/index.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');

function getFlag(name) {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
}

const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--json') continue;
  if (args[i].startsWith('--')) {
    i++;
    continue;
  }
  positional.push(args[i]);
}

const [cmd, a, b] = positional;

function usage() {
  console.log(`skidsteer - Skid steer and compact track loader spec lookup

Usage:
  skidsteer spec <model> [--json]
  skidsteer compare <modelA> <modelB> [--json]
  skidsteer filter [--brand bobcat] [--min-roc 2500] [--max-weight 10000] [--min-flow 25] [--json]`);
}

if (!cmd || cmd === '-h' || cmd === '--help') {
  usage();
  process.exit(0);
}

if (cmd === 'spec') {
  const m = findLoader(a);
  if (!m) {
    console.error(`Model not found: ${a || ''}`);
    process.exit(1);
  }
  if (asJson) {
    console.log(JSON.stringify(m, null, 2));
  } else {
    console.log(`${m.brand.toUpperCase()} ${m.model} (${m.type}, ${m.liftPath} lift)`);
    console.log(`Weight     : ${m.weightLbs.toLocaleString('en-US')} lbs`);
    console.log(`ROC        : ${m.rocLbs.toLocaleString('en-US')} lbs (Tipping: ${m.tippingLoadLbs.toLocaleString('en-US')} lbs)`);
    console.log(`Engine     : ${m.engine} (${m.hp} HP)`);
    console.log(`Hydraulics : ${m.stdFlowGpm} GPM std${m.highFlowGpm ? ` / ${m.highFlowGpm} GPM high-flow` : ''} @ ${m.psi} PSI`);
    console.log(`Dimensions : ${m.widthIn}" W x ${m.heightIn}" H x ${m.lengthIn}" L`);
    console.log(`Tire/Track : ${m.trackOrTire}`);
  }
  process.exit(0);
}

if (cmd === 'compare') {
  const res = compareLoaders(a, b);
  if (!res) {
    console.error(`Could not match models "${a || ''}" and "${b || ''}"`);
    process.exit(1);
  }
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    const { a: m1, b: m2 } = res;
    console.log(`Model      : ${m1.brand.toUpperCase()} ${m1.model}  |  ${m2.brand.toUpperCase()} ${m2.model}`);
    console.log(`Weight lbs : ${m1.weightLbs}  |  ${m2.weightLbs}`);
    console.log(`ROC lbs    : ${m1.rocLbs}  |  ${m2.rocLbs}`);
    console.log(`HP         : ${m1.hp}  |  ${m2.hp}`);
    console.log(`Std Flow   : ${m1.stdFlowGpm} GPM  |  ${m2.stdFlowGpm} GPM`);
    console.log(`High Flow  : ${m1.highFlowGpm || '-'} GPM  |  ${m2.highFlowGpm || '-'} GPM`);
    console.log(`Tire/Track : ${m1.trackOrTire}  |  ${m2.trackOrTire}`);
  }
  process.exit(0);
}

if (cmd === 'filter') {
  const rows = listLoaders({
    brand: getFlag('--brand'),
    type: getFlag('--type'),
    minRoc: getFlag('--min-roc'),
    maxWeight: getFlag('--max-weight'),
    minFlow: getFlag('--min-flow'),
  });
  if (asJson) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    for (const m of rows) {
      console.log(
        `${m.brand.padEnd(10)} ${m.model.padEnd(10)} ${String(m.weightLbs).padStart(6)} lb  ROC ${String(m.rocLbs).padStart(5)} lb  ${String(m.stdFlowGpm).padStart(4)} GPM  ${m.trackOrTire}`,
      );
    }
  }
  process.exit(0);
}

usage();
process.exit(1);
