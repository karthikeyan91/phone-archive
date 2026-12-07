export type CalcOperator = '+' | '-' | '×' | '÷';

export interface CalculatorState {
  display: string;
  previousValue: number | null;
  operator: CalcOperator | null;
  waitingForOperand: boolean;
  history: string;
}

export const INITIAL_CALC_STATE: CalculatorState = {
  display: '0',
  previousValue: null,
  operator: null,
  waitingForOperand: false,
  history: '',
};

function computeBinary(a: number, b: number, op: CalcOperator): number {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return b === 0 ? NaN : a / b;
  }
}

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const rounded = Number(n.toPrecision(10));
  const str = String(rounded);
  return str.length > 12 ? rounded.toExponential(4) : str;
}

export function calculatorInputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.display === 'Error') {
    return { ...INITIAL_CALC_STATE, display: digit === '.' ? '0.' : digit };
  }
  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit === '.' ? '0.' : digit,
      waitingForOperand: false,
    };
  }
  if (digit === '.') {
    if (state.display.includes('.')) return state;
    return { ...state, display: `${state.display}.` };
  }
  if (state.display === '0') {
    return { ...state, display: digit };
  }
  if (state.display.length >= 11) return state;
  return { ...state, display: `${state.display}${digit}` };
}

export function calculatorChooseOperator(
  state: CalculatorState,
  nextOperator: CalcOperator
): CalculatorState {
  const inputValue = parseFloat(state.display);
  if (Number.isNaN(inputValue)) {
    return INITIAL_CALC_STATE;
  }
  if (state.previousValue === null) {
    return {
      ...state,
      previousValue: inputValue,
      operator: nextOperator,
      waitingForOperand: true,
      history: `${formatNumber(inputValue)} ${nextOperator}`,
    };
  }
  if (state.operator && !state.waitingForOperand) {
    const result = computeBinary(state.previousValue, inputValue, state.operator);
    const formatted = formatNumber(result);
    return {
      display: formatted,
      previousValue: Number.isFinite(result) ? result : null,
      operator: Number.isFinite(result) ? nextOperator : null,
      waitingForOperand: true,
      history: Number.isFinite(result) ? `${formatted} ${nextOperator}` : '',
    };
  }
  return {
    ...state,
    operator: nextOperator,
    waitingForOperand: true,
    history: `${formatNumber(state.previousValue)} ${nextOperator}`,
  };
}

export function calculatorEvaluate(state: CalculatorState): CalculatorState {
  if (state.operator === null || state.previousValue === null) return state;
  const inputValue = parseFloat(state.display);
  if (Number.isNaN(inputValue)) return INITIAL_CALC_STATE;
  const result = computeBinary(state.previousValue, inputValue, state.operator);
  const formatted = formatNumber(result);
  return {
    display: formatted,
    previousValue: null,
    operator: null,
    waitingForOperand: true,
    history: `${formatNumber(state.previousValue)} ${state.operator} ${formatNumber(inputValue)} =`,
  };
}

export function calculatorToggleSign(state: CalculatorState): CalculatorState {
  const val = parseFloat(state.display);
  if (Number.isNaN(val) || val === 0) return state;
  return { ...state, display: formatNumber(-val) };
}

export function calculatorPercent(state: CalculatorState): CalculatorState {
  const val = parseFloat(state.display);
  if (Number.isNaN(val)) return state;
  return { ...state, display: formatNumber(val / 100) };
}

export function calculatorClear(): CalculatorState {
  return INITIAL_CALC_STATE;
}
