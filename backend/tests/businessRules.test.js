const test = require('node:test');
const assert = require('node:assert/strict');

const { generateSlots, isValidDateFormat, isWeekend, isPastDate, isValidSlot } = require('../businessRules');

test('generateSlots retorna os 10 horários de 08:00 até 17:00', () => {
  const slots = generateSlots();
  assert.equal(slots.length, 10);
  assert.equal(slots[0], '08:00');
  assert.equal(slots[slots.length - 1], '17:00');
  assert.ok(!slots.includes('18:00'), 'não deve incluir 18:00 (horário de fechamento)');
});

test('isValidDateFormat aceita YYYY-MM-DD e rejeita outros formatos', () => {
  assert.equal(isValidDateFormat('2026-02-10'), true);
  assert.equal(isValidDateFormat('10-02-2026'), false);
  assert.equal(isValidDateFormat('data invalida'), false);
  assert.equal(isValidDateFormat(''), false);
});

test('isWeekend identifica sábado e domingo, mas não dias úteis', () => {
  assert.equal(isWeekend('2026-02-14'), true);
  assert.equal(isWeekend('2026-02-15'), true);
  assert.equal(isWeekend('2026-02-16'), false);
});

test('isValidSlot aceita apenas horários cheios dentro do expediente', () => {
  assert.equal(isValidSlot('08:00'), true);
  assert.equal(isValidSlot('17:00'), true);
  assert.equal(isValidSlot('18:00'), false);
  assert.equal(isValidSlot('08:30'), false);
});

test('isPastDate identifica datas anteriores a hoje', () => {
  assert.equal(isPastDate('2000-01-01'), true);
  assert.equal(isPastDate('2099-01-01'), false);
});
