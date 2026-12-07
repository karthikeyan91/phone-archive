import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CALC_STATE,
  calculatorChooseOperator,
  calculatorClear,
  calculatorEvaluate,
  calculatorInputDigit,
  calculatorPercent,
  calculatorToggleSign,
} from './calculatorEngine';

test('calculator performs multiplication and evaluation accurately', () => {
  let s = INITIAL_CALC_STATE;
  s = calculatorInputDigit(s, '7');
  s = calculatorChooseOperator(s, '×');
  s = calculatorInputDigit(s, '6');
  s = calculatorEvaluate(s);
  assert.equal(s.display, '42');
});

test('calculator chains multiple operations and handles decimals', () => {
  let s = INITIAL_CALC_STATE;
  s = calculatorInputDigit(s, '1');
  s = calculatorInputDigit(s, '.');
  s = calculatorInputDigit(s, '5');
  s = calculatorChooseOperator(s, '+');
  s = calculatorInputDigit(s, '2');
  s = calculatorInputDigit(s, '.');
  s = calculatorInputDigit(s, '5');
  s = calculatorChooseOperator(s, '×');
  assert.equal(s.display, '4');
  s = calculatorInputDigit(s, '3');
  s = calculatorEvaluate(s);
  assert.equal(s.display, '12');
});

test('calculator handles division by zero, sign toggle, percent, and clear', () => {
  let s = INITIAL_CALC_STATE;
  s = calculatorInputDigit(s, '8');
  s = calculatorChooseOperator(s, '÷');
  s = calculatorInputDigit(s, '0');
  s = calculatorEvaluate(s);
  assert.equal(s.display, 'Error');

  s = calculatorClear();
  assert.equal(s.display, '0');

  s = calculatorInputDigit(s, '5');
  s = calculatorInputDigit(s, '0');
  s = calculatorPercent(s);
  assert.equal(s.display, '0.5');

  s = calculatorToggleSign(s);
  assert.equal(s.display, '-0.5');
});
