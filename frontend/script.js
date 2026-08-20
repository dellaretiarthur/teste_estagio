


const checkBtn = document.getElementById('check-btn');
const prevMonthBtn = document.getElementById('prev-month-btn');
const nextMonthBtn = document.getElementById('next-month-btn');
const calendarMonthLabel = document.getElementById('calendar-month-label');
const calendarGrid = document.getElementById('calendar-grid');
const selectedDateLabel = document.getElementById('selected-date-label');
const dateMessage = document.getElementById('date-message');




const slotsSection = document.getElementById('slots-section');
const slotsList = document.getElementById('slots-list');




const formSection = document.getElementById('form-section');
const selectedInfo = document.getElementById('selected-info');
const appointmentForm = document.getElementById('appointment-form');
const patientNameInput = document.getElementById('patient-name');



const confirmationSection = document.getElementById('confirmation-section');
const confirmationMessage = document.getElementById('confirmation-message');



const appointmentsList = document.getElementById('appointments-list');



const REASON_MESSAGES = {
  weekend: 'Não atendemos aos finais de semana.',
  holiday: 'Esta data é feriado. Escolha outra data.',
  past: 'Não é possível agendar em uma data que já passou.',
};

const MONTH_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
});

let selectedDate = null;
let selectedTime = null;
let currentMonthDate = getStartOfMonth(new Date());
let calendarMeta = {
  holidays: new Set(),
  fullyBookedDates: new Set(),
};

checkBtn.addEventListener('click', () => {
  resetFlow();

  if (!selectedDate) {
    showDateMessage('Selecione uma data.', true);
    return;
  }

  fetchAvailability(selectedDate);
});

prevMonthBtn.addEventListener('click', () => {
  currentMonthDate = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1);
  renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
  currentMonthDate = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1);
  renderCalendar();
});

async function fetchAvailability(date) {
  showDateMessage('Buscando horários...', false);

  try {
    const response = await fetch(`/available?date=${date}`);
    const data = await readJsonResponse(response, 'Erro ao buscar horários.');

    if (!response.ok) {
      showDateMessage(data.error || 'Erro ao buscar horários.', true);
      return;
    }

    if (!data.available) {
      showDateMessage(REASON_MESSAGES[data.reason] || 'Data indisponível.', true);
      return;
    }

    if (data.times.length === 0) {
      showDateMessage('Não há horários disponíveis para esta data.', true);
      return;
    }

    selectedDate = date;
    showDateMessage('', false);
    renderSlots(data.times);
  } catch (error) {
    showDateMessage('Erro ao conectar com o servidor.', true);
  }
}

function renderSlots(times) {
  slotsList.innerHTML = '';
  times.forEach((time) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = time;
    btn.className = 'slot-btn';
    btn.addEventListener('click', () => selectSlot(time));
    slotsList.appendChild(btn);
  });
  slotsSection.hidden = false;
}

function selectSlot(time) {
  selectedTime = time;
  selectedInfo.textContent = `${formatDate(selectedDate)} às ${time}`;
  formSection.hidden = false;
  confirmationSection.hidden = true;
  patientNameInput.focus();
}

appointmentForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const patientName = patientNameInput.value.trim();
  if (!patientName) return;

  try {
    const response = await fetch('/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: selectedDate, time: selectedTime, patientName }),
    });
    const data = await readJsonResponse(response, 'Erro ao criar agendamento.');

    if (!response.ok) {
      alert(data.error || 'Erro ao criar agendamento.');
      return;
    }

    confirmationMessage.textContent =
      `${patientName}, sua consulta foi marcada para ${formatDate(data.date)} às ${data.time}.`;
    confirmationSection.hidden = false;
    formSection.hidden = true;
    slotsSection.hidden = true;
    patientNameInput.value = '';
    window.location.reload();
  } catch (error) {
    alert('Erro ao conectar com o servidor.');
  }
});

function resetFlow() {
  slotsSection.hidden = true;
  formSection.hidden = true;
  confirmationSection.hidden = true;
  selectedTime = null;
}

function showDateMessage(text, isError) {
  dateMessage.textContent = text;
  dateMessage.classList.toggle('message--error', isError);
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStartOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function updateSelectedDateLabel() {
  selectedDateLabel.textContent = selectedDate
    ? `Data selecionada: ${formatDate(selectedDate)}`
    : 'Nenhuma data selecionada.';
  checkBtn.disabled = !selectedDate;
}

function isWeekendDate(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function isBlockedDay(dateString, isWeekend, isFullyBooked) {
  return isWeekend
    || dateString < getTodayString()
    || calendarMeta.holidays.has(dateString)
    || isFullyBooked;
}

function selectDate(dateString) {
  selectedDate = dateString;
  selectedTime = null;
  confirmationSection.hidden = true;
  updateSelectedDateLabel();
  renderCalendar();
  showDateMessage('', false);
}

async function fetchCalendarMeta(year, month) {
  const response = await fetch(`/calendar?year=${year}&month=${month}`);
  const data = await readJsonResponse(
    response,
    'Não foi possível carregar o calendário. Reinicie o backend e tente novamente.'
  );

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao carregar calendário.');
  }

  calendarMeta = {
    holidays: new Set(data.holidays),
    fullyBookedDates: new Set(data.fullyBookedDates || data.occupiedDates || []),
  };
}

async function renderCalendar() {
  const year = currentMonthDate.getFullYear();
  const month = String(currentMonthDate.getMonth() + 1).padStart(2, '0');

  calendarMonthLabel.textContent = MONTH_FORMATTER.format(currentMonthDate);
  calendarGrid.innerHTML = '<p class="calendar-loading">Carregando calendário...</p>';

  try {
    await fetchCalendarMeta(year, month);
  } catch (error) {
    calendarGrid.innerHTML = '';
    showDateMessage(error.message || 'Erro ao carregar calendário.', true);
    return;
  }

  const firstDayIndex = currentMonthDate.getDay();
  const daysInMonth = new Date(year, currentMonthDate.getMonth() + 1, 0).getDate();

  calendarGrid.innerHTML = '';

  for (let index = 0; index < firstDayIndex; index++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'calendar-day calendar-day--empty';
    emptyCell.setAttribute('aria-hidden', 'true');
    calendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, currentMonthDate.getMonth(), day);
    const dateString = toDateString(date);
    const weekend = isWeekendDate(date);
    const isPast = dateString < getTodayString();
    const isHoliday = calendarMeta.holidays.has(dateString);
    const isFullyBooked = calendarMeta.fullyBookedDates.has(dateString);
    const blocked = isBlockedDay(dateString, weekend, isFullyBooked);

    const dayButton = document.createElement('button');
    dayButton.type = 'button';
    dayButton.className = 'calendar-day';
    dayButton.innerHTML = `<span class="calendar-day-number">${day}</span>`;
    dayButton.setAttribute('role', 'gridcell');
    dayButton.setAttribute('aria-label', `Selecionar ${formatDate(dateString)}`);

    if (weekend) {
      dayButton.classList.add('calendar-day--weekend');
      dayButton.innerHTML += '<span class="calendar-day-mark">X</span>';
    }

    if (isHoliday || isPast || isFullyBooked) {
      dayButton.classList.add('calendar-day--blocked');
    }

    if (selectedDate === dateString) {
      dayButton.classList.add('calendar-day--selected');
    }

    if (blocked) {
      dayButton.disabled = true;
      dayButton.setAttribute('aria-disabled', 'true');
    } else {
      dayButton.classList.add('calendar-day--available');
      dayButton.addEventListener('click', () => selectDate(dateString));
    }

    calendarGrid.appendChild(dayButton);
  }

  updateSelectedDateLabel();
}



async function loadAppointments() {
  try {
    const response = await fetch('/appointments');
    const appointments = await readJsonResponse(response, 'Erro ao carregar agendamentos.');
    appointmentsList.innerHTML = '';

    if (appointments.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Nenhum agendamento ainda.';
      appointmentsList.appendChild(li);
      return;
    }

    appointments.forEach((appt) => {
      const li = document.createElement('li');
      li.textContent = `${formatDate(appt.date)} às ${appt.time} — ${appt.patientName}`;
      appointmentsList.appendChild(li);
    });

    await renderCalendar();
  } catch (error) {
    appointmentsList.innerHTML = '<li class="empty">Erro ao carregar agendamentos.</li>';
  }
}



async function readJsonResponse(response, fallbackMessage) {
  const rawText = await response.text();

  try {
    return JSON.parse(rawText);
  } catch (error) {
    const looksLikeHtml = rawText.trim().startsWith('<!DOCTYPE') || rawText.trim().startsWith('<html');

    if (looksLikeHtml) {
      throw new Error(fallbackMessage);
    }

    throw new Error(fallbackMessage);
  }
}

renderCalendar();
loadAppointments();
