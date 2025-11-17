// Простий Node.js/Express сервер для демонстрації серверної валідації
// Запуск: npm install, потім node server.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('.')); // щоб віддавати index.html, script.js, styles.css
app.use(express.json());

// серверні валідатори (те ж правило, що і на клієнті)
function validateLogin(login) {
  if (!login || typeof login !== 'string' || login.trim().length < 5) {
    return 'Логін повинен містити мінімум 5 символів.';
  }
  return '';
}

function validateName(name) {
  const re = /^[A-Za-zА-Яа-яЁёЇїІіЄєҐґ'\-\s]+$/u;
  if (!name || !re.test(name)) {
    return "Ім'я має містити лише літери (без цифр або спеціальних символів).";
  }
  return '';
}

function validatePassword(pw) {
  if (!pw || pw.length < 8) {
    return 'Пароль повинен бути щонайменше 8 символів.';
  }
  if (!/[A-ZА-ЯЁЇІЄҐ]/.test(pw)) {
    return 'Пароль має містити хоча б одну велику літеру.';
  }
  if (!/[0-9]/.test(pw)) {
    return 'Пароль має містити хоча б одну цифру.';
  }
  return '';
}

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !re.test(email)) {
    return 'Невірний формат електронної пошти.';
  }
  return '';
}

function validatePhone(phone) {
  const re = /^\d+$/;
  if (!phone || !re.test(phone)) {
    return 'Номер телефону повинен містити лише цифри.';
  }
  return '';
}

function validateDOB(dob) {
  if (!dob) {
    return 'Дата народження обов\'язкова.';
  }
  const date = new Date(dob);
  if (isNaN(date.getTime())) {
    return 'Невірний формат дати.';
  }
  const today = new Date();
  const justDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (justDate > t) {
    return 'Дата народження не може бути в майбутньому.';
  }
  return '';
}

app.post('/register', (req, res) => {
  const body = req.body || {};
  const errors = [];

  [
    validateLogin(body.login),
    validateName(body.fullName),
    validateEmail(body.email),
    validatePassword(body.password),
    validatePhone(body.phone),
    validateDOB(body.dob)
  ].forEach(e => { if (e) errors.push(e); });

  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  // Тут би зберегти користувача в БД.
  // В демонстрації повертаємо успіх.
  return res.json({ success: true, message: 'Користувач пройшов валідацію на сервері.' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});