import { getSession, logout } from './autorisation.js';

export function renderHeaderAuth()
{
    const session = getSession();
    if (!session)
    {
        return;
    }

    const authBtn = document.querySelector('.header a[href="registration.html"]');
    if (!authBtn)
    {
        return;
    }

    const userBox = document.createElement('div');
    userBox.className = 'header_user';
    userBox.innerHTML = `
        <span>${session.name}</span>
        <button type="button" class="button button_second button_sm" id="logout-btn">Выйти</button>
    `;

    authBtn.replaceWith(userBox);

    document.querySelector('#logout-btn').addEventListener('click', logout);
}

renderHeaderAuth();