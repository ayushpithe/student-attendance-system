require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());
const db = mysql.createPool({ host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, waitForConnections: true });

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await db.query('SELECT id,name,email,role FROM users WHERE email=? AND password=?', [email, password]);
  if (!rows.length) return res.status(401).json({ message: 'Invalid email or password' });
  res.json(rows[0]);
});

app.get('/api/students', async (_, res) => {
  const [rows] = await db.query('SELECT * FROM students ORDER BY roll_no');
  res.json(rows);
});

app.post('/api/students', async (req, res) => {
  const { roll_no, name, class_name, email } = req.body;
  const [result] = await db.query('INSERT INTO students (roll_no,name,class_name,email) VALUES (?,?,?,?)', [roll_no, name, class_name, email || null]);
  res.status(201).json({ id: result.insertId, message: 'Student added' });
});

app.delete('/api/students/:id', async (req, res) => {
  await db.query('DELETE FROM students WHERE id=?', [req.params.id]);
  res.json({ message: 'Student deleted' });
});

app.get('/api/attendance', async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const [rows] = await db.query(`SELECT s.*, COALESCE(a.status,'Present') AS status, a.id AS attendance_id
    FROM students s LEFT JOIN attendance a ON a.student_id=s.id AND a.attendance_date=? ORDER BY s.roll_no`, [date]);
  res.json(rows);
});

app.post('/api/attendance', async (req, res) => {
  const { date, records, userId } = req.body;
  for (const record of records) {
    await db.query(`INSERT INTO attendance (student_id,attendance_date,status,marked_by) VALUES (?,?,?,?)
      ON DUPLICATE KEY UPDATE status=VALUES(status), marked_by=VALUES(marked_by)`, [record.student_id, date, record.status, userId]);
  }
  res.json({ message: 'Attendance saved' });
});

app.get('/api/report', async (req, res) => {
  const [rows] = await db.query(`SELECT s.roll_no,s.name,s.class_name,
    SUM(a.status='Present') AS present, SUM(a.status='Absent') AS absent, SUM(a.status='Late') AS late,
    COUNT(a.id) AS total, ROUND(COALESCE(SUM(a.status='Present') / NULLIF(COUNT(a.id),0) * 100,0),1) AS percentage
    FROM students s LEFT JOIN attendance a ON a.student_id=s.id
    GROUP BY s.id ORDER BY s.roll_no`);
  res.json(rows);
});

app.listen(process.env.PORT || 5000, () => console.log('Server running on port 5000'));
