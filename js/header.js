import { getSession, getUserDrafts, logout } from './autorisation.js';

export function renderHeaderAuth()
{
    const authBtn = document.querySelector('.header a[href="registration.html"]');
    if (!authBtn)
    {
        return;
    }

    const session = getSession();
    if (!session)
    {
        const guestBox = document.createElement('div');
        guestBox.className = 'header_user';
        guestBox.innerHTML = `
            <a href="login.html" class="button button_second button_sm">Войти</a>
            <a href="registration.html" class="button button_primary button_sm">Регистрация</a>
        `;
        authBtn.replaceWith(guestBox);
        return;
    }

    const draftsCount = getUserDrafts().length;
    const userBox = document.createElement('div');
    userBox.className = 'header_user';
    userBox.innerHTML = `
        <span>${session.name}</span>
        <a href="my-bookings.html" class="header_drafts">Мои брони (${draftsCount})</a>
        <button type="button" class="button button_second button_sm" id="logout-btn">Выйти</button>
    `;

    authBtn.replaceWith(userBox);
    document.querySelector('#logout-btn').addEventListener('click', logout);
}

renderHeaderAuth();