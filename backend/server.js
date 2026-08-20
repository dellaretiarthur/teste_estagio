



const express = require('express');
const path = require('node:path');



const { generateSlots, isValidDateFormat, isWeekend, isPastDate, isValidSlot } = require('./businessRules');
const { isHoliday, listHolidays } = require('./holidays');
const { getOccupiedTimes, createAppointment, getAllAppointments, getFullyBookedDatesForMonth } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;



app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));





app.get('/available', async (req, res) => {
  const { date } = req.query;

  if (!date || !isValidDateFormat(date)) {
    return res.status(400).json({ error: 'Informe uma data válida no formato YYYY-MM-DD.' });
  }

  if (isPastDate(date)) {
    return res.json({ date, available: false, reason: 'past', times: [] });
  }

  if (isWeekend(date)) {
    return res.json({ date, available: false, reason: 'weekend', times: [] });
  }

  let dateIsHoliday;
  try {
    dateIsHoliday = await isHoliday(date);
  } catch (error) {
    return res.status(502).json({ error: 'Não foi possível consultar a API de feriados. Tente novamente.' });
  }

  if (dateIsHoliday) {
    return res.json({ date, available: false, reason: 'holiday', times: [] });
  }

  const occupied = getOccupiedTimes(date);
  const times = generateSlots().filter((slot) => !occupied.includes(slot));

  return res.json({ date, available: true, reason: null, times });
});



app.post('/appointments', async (req, res) => {
  const { date, time, patientName } = req.body || {};

  if (!date || !isValidDateFormat(date)) {
    return res.status(400).json({ error: 'Informe uma data válida no formato YYYY-MM-DD.' });
  }
  if (!time || !isValidSlot(time)) {
    return res.status(400).json({ error: 'Horário inválido. Consulte os horários disponíveis.' });
  }
  if (!patientName || !patientName.trim()) {
    return res.status(400).json({ error: 'Informe o nome do paciente.' });
  }

  if (isPastDate(date)) {
    return res.status(422).json({ error: 'Não é possível agendar em uma data que já passou.' });
  }
  if (isWeekend(date)) {
    return res.status(422).json({ error: 'Não é possível agendar em finais de semana.' });
  }

  let dateIsHoliday;
  try {
    dateIsHoliday = await isHoliday(date);
  } catch (error) {
    return res.status(502).json({ error: 'Não foi possível consultar a API de feriados. Tente novamente.' });
  }
  if (dateIsHoliday) {
    return res.status(422).json({ error: 'Não é possível agendar em feriados.' });
  }


  const occupied = getOccupiedTimes(date);
  if (occupied.includes(time)) {
    return res.status(409).json({ error: 'Este horário já está ocupado.' });
  }



  try {
    const appointment = createAppointment({ date, time, patientName: patientName.trim() });
    return res.status(201).json(appointment);
  } catch (error) {


    if (error.message && error.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Este horário já está ocupado.' });
    }
    return res.status(500).json({ error: 'Erro ao criar agendamento.' });
  }
});





app.get('/appointments', (req, res) => {
  return res.json(getAllAppointments());
});


app.get('/calendar', async (req, res) => {
  const { year, month } = req.query;

  if (!/^\d{4}$/.test(String(year || '')) || !/^\d{2}$/.test(String(month || ''))) {
    return res.status(400).json({ error: 'Informe year=YYYY e month=MM.' });
  }

  const monthNumber = Number(month);
  if (monthNumber < 1 || monthNumber > 12) {
    return res.status(400).json({ error: 'Mês inválido.' });
  }

  try {
    const [holidays, fullyBookedDates] = await Promise.all([
      listHolidays(year),
      Promise.resolve(getFullyBookedDatesForMonth(`${year}-${month}`)),
    ]);

    const monthPrefix = `${year}-${month}`;
    return res.json({
      year: String(year),
      month: String(month),
      holidays: holidays.filter((date) => date.startsWith(monthPrefix)),
      fullyBookedDates,
    });
  } catch (error) {
    return res.status(502).json({ error: 'Não foi possível consultar os dados do calendário.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
