const OPENING_HOUR = 8;
const CLOSING_HOUR = 18;


function generateSlots() {
  const slots = [];
  for (let hour = OPENING_HOUR; hour < CLOSING_HOUR; hour++) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return slots;
}

function isValidDateFormat(dateString) {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }
  const date = new Date(`${dateString}T00:00:00Z`);
  return !Number.isNaN(date.getTime());
}


function isWeekend(dateString) {
  const day = new Date(`${dateString}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

function isPastDate(dateString) {
  const today = new Date().toISOString().slice(0, 10);
  return dateString < today;
}

function isValidSlot(time) {
  return generateSlots().includes(time);
}

module.exports = {
  generateSlots,
  isValidDateFormat,
  isWeekend,
  isPastDate,
  isValidSlot,
};
