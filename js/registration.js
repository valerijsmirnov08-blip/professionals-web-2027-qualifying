import { loadAllUsers, saveSession } from './autorisation.js';

const form = document.querySelector('.autorisation_form');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const confirmInput = document.querySelector('#password-confirm');
const errorEl = document.querySelector('#auth-error');

form.addEventListener('submit', async (event) =>
{
    event.preventDefault();
    errorEl.textContent = '';

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    if (!name || !email || !password)
    {
        errorEl.textContent = 'Заполните все поля';
        return;
    }

    if (password.length < 6)
    {
        errorEl.textContent = 'Пароль должен быть не короче 6 символов';
        return;
    }

    if (password !== confirmPassword)
    {
        errorEl.textContent = 'Пароли не совпадают';
        return;
    }

    const allUsers = await loadAllUsers();
    const exists = allUsers.some(user => user.email.toLowerCase() === email);

    if (exists)
    {
        errorEl.textContent = 'Пользователь с таким email уже зарегистрирован';
        return;
    }

    const newUser =
    {
        id: Date.now(),
        name,
        email,
        password
    };

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    saveSession(newUser);
    window.location.href = 'index.html';
});