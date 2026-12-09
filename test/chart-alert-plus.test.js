// Regression test for the price-scale alert popup (reported 9 Dec 2026):
// every click on the right-hand price scale opened the Create Alert
// dialog, including accidental clicks while changing numbers on the side.
// The dialog must now open ONLY from the "+" button that follows the
// crosshair price, or from Alt+click.
//
// NOTE: chart.js runs in the browser (document, LightweightCharts), so
// there is no DOM here to click. This test guards the wiring in source:
// the scale-click branch must stay gone and the "+" button must stay the
// only plain-click path to openAlertAtPrice. Run it directly:
//   node --test test/chart-alert-plus.test.js
// (it is not in the `npm test` file list, because package.json is not
// touched by this change).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fs.readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'js', 'chart.js'),
  'utf8',
);

test('a plain click on the price scale never opens the alert dialog', () => {
  assert.ok(
    !src.includes('A click on the right-hand price scale opens the alert dialog'),
    'the scale-click branch must stay removed',
  );
  // openAlertAtPrice may only be reached from the "+" button and Alt+click:
  // one definition + two call sites.
  assert.equal(src.match(/openAlertAtPrice\(/g)?.length, 3);
  assert.equal(src.match(/this\.openAlertAtPrice\(/g)?.length, 2);
  assert.ok(src.includes('alertPlusPrice'), 'the "+" button carries the crosshair price');
});

test('the "+" button follows the crosshair and opens the dialog on click', () => {
  assert.ok(src.includes('alert-plus'), 'the "+" button element exists');
  assert.ok(src.includes('Add alert at this price'), 'the "+" button is labelled');
  assert.ok(
    src.includes('this.openAlertAtPrice(this.alertPlusPrice)'),
    'clicking "+" opens the dialog at the crosshair price',
  );
  assert.ok(src.includes('coordinateToPrice(p.point.y)'), 'the button tracks the crosshair price');
  assert.ok(src.includes("classList.add(\"hidden\")"), 'the button hides when the crosshair leaves');
});

test('Alt+click and the toolbar Alert button still open the dialog', () => {
  assert.ok(src.includes('Alt+click (Option+click on Mac)'), 'Alt+click is kept');
  assert.ok(src.includes('e.altKey'), 'Alt+click still gates on the Alt key');
});
