




const cache = new Map();

async function fetchHolidaysFromApi(year) {
  const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/BR`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API retornou status ${response.status}`);
  }

  const holidays = await response.json();
  return new Set(holidays.map((holiday) => holiday.date)); 
}

async function getHolidaysForYear(year) {
  if (cache.has(year)) {
    return cache.get(year);
  }

  const holidays = await fetchHolidaysFromApi(year);
  cache.set(year, holidays);
  return holidays;
}

async function isHoliday(dateString) {
  const year = dateString.slice(0, 4);
  const holidays = await getHolidaysForYear(year);
  return holidays.has(dateString);
}

async function listHolidays(year) {
  const holidays = await getHolidaysForYear(String(year));
  return Array.from(holidays);
}

module.exports = { isHoliday, listHolidays };
