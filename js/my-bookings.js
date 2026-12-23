import { requireAuth, readStorage } from './autorisation.js';

const currentUser = requireAuth();

const listEl = document.querySelector('.bookings_list');
const emptyEl = document.querySelector('.booking_empty');
const filtersEl = document.querySelector('.bookings_filters');

const detailsDialog = document.querySelector('#details-dialog');
const detailsTitle = document.querySelector('#details-title');
const detailsBody = document.querySelector('#details-body');
const payBtn = document.querySelector('#pay-btn');
const openCancelBtn = document.querySelector('#open-cancel-btn');
const closeDetailsBtn = document.querySelector('#close-details-btn');

const cancelDialog = document.querySelector('#cancel-dialog');
const cancelForm = document.querySelector('#cancel-form');
const cancelInfo = document.querySelector('#cancel-info');
const cancelReasonInput = document.querySelector('#cancel-reason');
const cancelError = document.querySelector('#cancel-error');
const closeCancelBtn = document.querySelector('#close-cancel-btn');

const toastEl = document.querySelector('#toast');

let bookings = readStorage('bookings', []);
let activeFilter = 'all';
let selectedBookingId = null;
let lastTriggerBtn = null;
let toastTimer = null;

function showToast(message)
{
    if (!toastEl)
    {
        return;
    }

    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer)
    {
        clearTimeout(toastTimer);
    }

    toastTimer = setTimeout(() =>
    {
        toastEl.hidden = true;
    }, 3000);
}

function formatDate(dateStr)
{
    return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('ru-RU', { timeZone: 'UTC' });
}

function applyAutoTransitions()
{
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    let changed = false;

    bookings.forEach(item =>
    {
        if (!item.status)
        {
            item.status = 'Ожидает подтверждения';
            changed = true;
        }

        const checkInDate = new Date(`${item.checkIn}T00:00:00Z`);
        const checkOutDate = new Date(`${item.checkOut}T00:00:00Z`);

        if (item.status === 'Подтверждена' && checkOutDate < today)
        {
            item.status = 'Завершена';
            changed = true;
        }
        else if (item.status === 'Ожидает подтверждения' && checkInDate < today)
        {
            item.status = 'Отменена';
            item.cancelReason = 'Истёк срок подтверждения';
            changed = true;
        }
    });

    if (changed)
    {
        localStorage.setItem('bookings', JSON.stringify(bookings));
    }
}

function saveBookings()
{
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

function getUserBookings()
{
    if (!currentUser)
    {
        return [];
    }

    return bookings.filter(item => item.userId === currentUser.userId);
}

function getHoursUntilCheckIn(dateStr)
{
    const checkInTime = Date.parse(`${dateStr}T00:00:00Z`);
    return (checkInTime - Date.now()) / (1000 * 60 * 60);
}

function getStatusClass(status)
{
    if (status === 'Подтверждена')
    {
        return 'booking_status_confirmed';
    }
    if (status === 'Отменена')
    {
        return 'booking_status_cancelled';
    }
    if (status === 'Завершена')
    {
        return 'booking_status_completed';
    }
    return 'booking_status_pending';
}

function createBookingCard(booking)
{
    return `
        <div class="bookings_card">
            <img class="bookings_card_img" src="${booking.image}" alt="${booking.siteTitle}">
            <div class="booking_info">
                <p><strong>${booking.id}</strong> — ${booking.siteTitle}</p>
                <p>${formatDate(booking.checkIn)} — ${formatDate(booking.checkOut)} (${booking.nights} ноч.)</p>
                <p>Гостей: ${booking.guests}</p>
                <span class="booking_status ${getStatusClass(booking.status)}">${booking.status}</span>
            </div>
            <div class="booking_actions">
                <p>${booking.total.toLocaleString('ru-RU')} ₽</p>
                <button type="button" class="button button_primary button_sm" data-details-id="${booking.id}">Детали</button>
            </div>
        </div>
    `;
}

function renderBookings()
{
    const userBookings = getUserBookings();
    const filtered = activeFilter === 'all'
        ? userBookings
        : userBookings.filter(item => item.status === activeFilter);

    if (filtered.length === 0)
    {
        listEl.innerHTML = '';
        listEl.style.display = 'none';
        emptyEl.style.display = 'block';
        emptyEl.querySelector('h2').textContent = activeFilter === 'all'
            ? 'У вас пока нет бронирований'
            : `Нет бронирований со статусом «${activeFilter}»`;
        return;
    }

    emptyEl.style.display = 'none';
    listEl.style.display = '';
    listEl.innerHTML = filtered.map(createBookingCard).join('');
}

function openDetails(bookingId, triggerBtn)
{
    const booking = bookings.find(item => item.id === bookingId);
    if (!booking)
    {
        return;
    }

    selectedBookingId = booking.id;
    lastTriggerBtn = triggerBtn;

    const extras = [];
    if (booking.telescope)
    {
        extras.push('Аренда телескопа');
    }
    if (booking.guide)
    {
        extras.push('Гид-астроном');
    }
    if (booking.transfer)
    {
        extras.push('Трансфер');
    }

    detailsTitle.textContent = `Бронь ${booking.id}`;
    detailsBody.innerHTML = `
        <p><strong>Площадка:</strong> ${booking.siteTitle}</p>
        <p><strong>Даты:</strong> ${formatDate(booking.checkIn)} — ${formatDate(booking.checkOut)} (${booking.nights} ноч.)</p>
        <p><strong>Гостей:</strong> ${booking.guests}</p>
        <p><strong>Услуги:</strong> ${extras.length > 0 ? extras.join(', ') : 'Без доп. услуг'}</p>
        <p><strong>Сумма:</strong> ${booking.total.toLocaleString('ru-RU')} ₽</p>
        <p><strong>Статус:</strong> ${booking.status}</p>
        ${booking.comment ? `<p><strong>Комментарий:</strong> ${booking.comment}</p>` : ''}
        ${booking.cancelReason ? `<p><strong>Причина отмены:</strong> ${booking.cancelReason}</p>` : ''}
    `;

    const canPay = booking.status === 'Ожидает подтверждения';
    payBtn.disabled = !canPay;
    payBtn.title = canPay ? '' : 'Оплата доступна только для брони со статусом «Ожидает подтверждения»';

    const hoursLeft = getHoursUntilCheckIn(booking.checkIn);
    const canCancelStatus = booking.status === 'Ожидает подтверждения' || booking.status === 'Подтверждена';
    const canCancelTime = hoursLeft >= 48;
    const canCancel = canCancelStatus && canCancelTime;

    openCancelBtn.disabled = !canCancel;
    if (!canCancelStatus)
    {
        openCancelBtn.title = 'Эту бронь уже нельзя отменить';
    }
    else if (!canCancelTime)
    {
        openCancelBtn.title = 'Отмена возможна не позднее чем за 48 часов до заезда';
    }
    else
    {
        openCancelBtn.title = '';
    }

    detailsDialog.showModal();
}

function init()
{
    if (!currentUser)
    {
        return;
    }

    applyAutoTransitions();
    renderBookings();

    filtersEl.addEventListener('click', (event) =>
    {
        const btn = event.target.closest('button[data-status]');
        if (!btn)
        {
            return;
        }

        activeFilter = btn.dataset.status;

        filtersEl.querySelectorAll('button[data-status]').forEach(item =>
        {
            const isActive = item === btn;
            item.classList.toggle('button_primary', isActive);
            item.classList.toggle('button_second', !isActive);
        });

        renderBookings();
    });

    listEl.addEventListener('click', (event) =>
    {
        const btn = event.target.closest('button[data-details-id]');
        if (!btn)
        {
            return;
        }

        openDetails(btn.dataset.detailsId, btn);
    });

    closeDetailsBtn.addEventListener('click', () =>
    {
        detailsDialog.close();
    });

    detailsDialog.addEventListener('close', () =>
    {
        if (lastTriggerBtn)
        {
            lastTriggerBtn.focus();
        }
    });

    payBtn.addEventListener('click', () =>
    {
        const booking = bookings.find(item => item.id === selectedBookingId);
        if (!booking || booking.status !== 'Ожидает подтверждения')
        {
            return;
        }

        booking.status = 'Подтверждена';
        saveBookings();
        detailsDialog.close();
        renderBookings();
        showToast(`Бронь ${booking.id} оплачена и подтверждена`);
    });

    openCancelBtn.addEventListener('click', () =>
    {
        const booking = bookings.find(item => item.id === selectedBookingId);
        if (!booking)
        {
            return;
        }

        cancelInfo.textContent = `Бронь ${booking.id} — ${booking.siteTitle}`;
        cancelReasonInput.value = '';
        cancelError.textContent = '';
        cancelDialog.showModal();
    });

    closeCancelBtn.addEventListener('click', () =>
    {
        cancelDialog.close();
    });

    cancelForm.addEventListener('submit', (event) =>
    {
        event.preventDefault();

        const reason = cancelReasonInput.value.trim();
        if (reason.length < 5)
        {
            cancelError.textContent = 'Укажите причину отмены (минимум 5 символов)';
            return;
        }

        const booking = bookings.find(item => item.id === selectedBookingId);
        if (!booking)
        {
            return;
        }

        booking.status = 'Отменена';
        booking.cancelReason = reason;
        saveBookings();

        cancelDialog.close();
        detailsDialog.close();
        renderBookings();
        showToast(`Бронь ${booking.id} отменена`);
    });
}

init();