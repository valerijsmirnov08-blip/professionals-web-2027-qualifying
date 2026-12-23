import { loadAllUsers, readStorage } from './autorisation.js';

const form = document.querySelector('.autorisation_form');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const phoneInput = document.querySelector('#phone');
const passwordInput = document.querySelector('#password');
const agreeInput = document.querySelector('#agree');

function setError(input, errorId, message)
{
    const errorEl = document.querySelector(`#${errorId}`);
    if (errorEl)
    {
        errorEl.textContent = message;
    }
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

form.addEventListener('submit', async (event) =>
{
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    let hasError = false;

    if (!name || !/^[А-ЯЁA-Z]/.test(name))
    {
        setError(nameInput, 'name-error', 'Введите имя с заглавной буквы');
        hasError = true;
    }
    else
    {
        setError(nameInput, 'name-error', '');
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    {
        setError(emailInput, 'email-error', 'Введите корректный e-mail');
        hasError = true;
    }
    else
    {
        const allUsers = await loadAllUsers();
        const exists = allUsers.some(user => user.email.toLowerCase() === email);
        if (exists)
        {
            setError(emailInput, 'email-error', 'Пользователь с таким e-mail уже существует');
            hasError = true;
        }
        else
        {
            setError(emailInput, 'email-error', '');
        }
    }

    if (!/^\+7 \d{3} \d{3}-\d{2}-\d{2}$/.test(phone))
    {
        setError(phoneInput, 'phone-error', 'Формат телефона: +7 XXX XXX-XX-XX');
        hasError = true;
    }
    else
    {
        setError(phoneInput, 'phone-error', '');
    }

    if (password.length < 3 || !/[a-zа-яё]/.test(password) || !/[A-ZА-ЯЁ]/.test(password) || !/\d/.test(password))
    {
        setError(passwordInput, 'password-error', 'Минимум 3 символа: строчная, заглавная буква и цифра');
        hasError = true;
    }
    else
    {
        setError(passwordInput, 'password-error', '');
    }

    if (!agreeInput.checked)
    {
        setError(agreeInput, 'agree-error', 'Необходимо согласие с правилами');
        hasError = true;
    }
    else
    {
        setError(agreeInput, 'agree-error', '');
    }

    if (hasError)
    {
        return;
    }

    /* В реальном приложении хранить пароль в открытом виде нельзя — нужно хешировать на сервере */
    const newUser =
    {
        id: Date.now(),
        name,
        email,
        phone,
        password
    };

    const users = readStorage('users', []);
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    window.location.href = 'login.html?registered=1';
});