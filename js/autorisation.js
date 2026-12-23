export async function loadAllUsers()
{
    const response = await fetch('data/users.json');
    const demoUsers = response.ok ? await response.json() : [];
    const localUsers = JSON.parse(localStorage.getItem('users') || '[]');
    return [...demoUsers, ...localUsers];
}

export function saveSession(user)
{
    const session =
    {
        id: user.id,
        name: user.name,
        email: user.email
    };

    localStorage.setItem('session', JSON.stringify(session));
}

export function getSession()
{
    const raw = localStorage.getItem('session');
    return raw ? JSON.parse(raw) : null;
}

export function logout()
{
    localStorage.removeItem('session');
    window.location.href = 'index.html';
}