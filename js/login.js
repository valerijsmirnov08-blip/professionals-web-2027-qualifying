import { loadAllUsers, saveSession } from './autorisation.js';

const form = document.querySelector('.autorisation_form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const errorEl = document.querySelector('#auth-error');

const params = new URLSearchParams(window.location.search);
if (params.get('registered') === '1')
{
    errorEl.textContent = 'Регистрация прошла успешно. Войдите в аккаунт.';
}

form.addEventListener('submit', async (event) =>
{
    event.preventDefault();
    errorEl.textContent = '';

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email || !password)
    {
        errorEl.textContent = 'Введите e-mail и пароль';
        return;
    }

    const allUsers = await loadAllUsers();
    const user = allUsers.find(item => item.email.toLowerCase() === email && item.password === password);

    if (!user)
    {
        errorEl.textContent = 'Неверный e-mail или пароль';
        return;
    }

    saveSession(user);

    const returnUrl = params.get('return');
    window.location.href = returnUrl || 'index.html';
});