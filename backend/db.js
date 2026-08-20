const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const DAILY_SLOT_COUNT = 10;






const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const db = new DatabaseSync(path.join(dataDir, 'appointments.db'));






db.exec(`
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(date, time)
  )
`);

function getOccupiedTimes(date) {
  const stmt = db.prepare('SELECT time FROM appointments WHERE date = ?');
  return stmt.all(date).map((row) => row.time);
}

function createAppointment({ date, time, patientName }) {
  const createdAt = new Date().toISOString();
  const stmt = db.prepare(
    'INSERT INTO appointments (date, time, patient_name, created_at) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(date, time, patientName, createdAt);

  return {
    id: Number(result.lastInsertRowid),
    date,
    time,
    patientName,
    createdAt,
  };
}

function getAllAppointments() {
  const stmt = db.prepare(
    `SELECT id, date, time, patient_name as patientName, created_at as createdAt
     FROM appointments
     ORDER BY date, time`
  );
  return stmt.all();
}

function getFullyBookedDatesForMonth(yearMonth) {
  const stmt = db.prepare(
    `SELECT date
     FROM appointments
     WHERE date LIKE ?
     GROUP BY date
     HAVING COUNT(*) >= ?
     ORDER BY date`
  );
  return stmt.all(`${yearMonth}-%`, DAILY_SLOT_COUNT).map((row) => row.date);
}

module.exports = { getOccupiedTimes, createAppointment, getAllAppointments, getFullyBookedDatesForMonth };
