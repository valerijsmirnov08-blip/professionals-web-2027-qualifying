export function readStorage(key, fallback)
{
    try
    {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    }
    catch
    {
        return fallback;
    }
}

export async function loadAllUsers()
{
    const response = await fetch('data/users.json');
    const demoUsers = response.ok ? await response.json() : [];
    const localUsers = readStorage('users', []);
    return [...demoUsers, ...localUsers];
}

export function saveSession(user)
{
    const session =
    {
        token: crypto.randomUUID(),
        userId: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || ''
    };

    localStorage.setItem('token', JSON.stringify(session));
}

export function getSession()
{
    const session = readStorage('token', null);
    if (!session || !session.token || !session.userId)
    {
        return null;
    }

    return session;
}

export function requireAuth()
{
    const session = getSession();
    if (!session)
    {
        window.location.href = '403.html';
        return null;
    }

    return session;
}

export function getUserDrafts()
{
    const session = getSession();
    if (!session)
    {
        return [];
    }

    const drafts = readStorage('drafts', []);
    return drafts.filter(item => item.userId === session.userId);
}

export function logout()
{
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}