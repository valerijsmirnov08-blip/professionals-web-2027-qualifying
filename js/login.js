import { loadAllUsers, saveSession } from './autorisation.js';

const form = document.querySelector('.autorisation_form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const errorEl = document.querySelector('#auth-error');

form.addEventListener('submit', async (event) =>
{
    event.preventDefault();
    errorEl.textContent = '';

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email || !password)
    {
        errorEl.textContent = 'Введите email и пароль';
        return;
    }

    const allUsers = await loadAllUsers();
    const user = allUsers.find(item => item.email.toLowerCase() === email && item.password === password);

    if (!user)
    {
        errorEl.textContent = 'Неверный email или пароль';
        return;
    }

    saveSession(user);
    window.location.href = 'index.html';
});