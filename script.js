// client-side validation + submit to server
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('regForm');
  const errorsEl = document.getElementById('errors');
  const resultEl = document.getElementById('result');

  function clearMessages() {
    errorsEl.innerHTML = '';
    resultEl.textContent = '';
  }

  function showErrors(errors) {
    const ul = document.createElement('ul');
    ul.id = 'errorList';
    errors.forEach(e => {
      const li = document.createElement('li');
      li.textContent = e;
      ul.appendChild(li);
    });
    errorsEl.innerHTML = '';
    errorsEl.appendChild(ul);
  }

  // validation functions
  function validateLogin(login) {
    if (!login || login.length < 5) {
      return 'Логін повинен містити мінімум 5 символів.';
    }
    return '';
  }

  function validateName(name) {
    // allow Latin and Cyrillic letters, apostrophe, hyphen and spaces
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
    // простий, але практичний регекс для валідації формату
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !re.test(email)) {
      return 'Невірний формат електронної пошти.';
    }
    return '';
  }

  function validatePhone(phone) {
    // вимога: тільки цифри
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
    const now = new Date();
    // zero time part for comparison
    const justDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (justDate > today) {
      return 'Дата народження не може бути в майбутньому.';
    }
    return '';
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearMessages();

    const data = {
      login: form.login.value.trim(),
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value,
      phone: form.phone.value.trim(),
      dob: form.dob.value
    };

    const errors = [];
    [
      validateLogin(data.login),
      validateName(data.fullName),
      validateEmail(data.email),
      validatePassword(data.password),
      validatePhone(data.phone),
      validateDOB(data.dob)
    ].forEach(e => { if (e) errors.push(e); });

    if (errors.length) {
      showErrors(errors);
      return;
    }

    // send to server (server-side must also validate)
    try {
      const resp = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const json = await resp.json();
      if (!resp.ok) {
        if (json && json.errors) {
          showErrors(json.errors);
        } else {
          showErrors(['Помилка сервера при обробці запиту.']);
        }
        return;
      }

      resultEl.style.color = 'green';
      resultEl.textContent = 'Реєстрація успішна!';
      form.reset();
    } catch (err) {
      showErrors(['Не вдалося зв\'язатися з сервером: ' + err.message]);
    }
  });
});