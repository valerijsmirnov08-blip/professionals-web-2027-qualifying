const listEl = document.querySelector('.bookings_list');
const emptyEl = document.querySelector('.booking_empty');

let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
function formatDate(dateStr)
{
    return new Date(dateStr).toLocaleDateString('ru-RU');
}

function createBookingCard(booking)
{
    const extras = [];
    if (booking.guide)
    {
        extras.push('Гид-астроном');
    }
    if (booking.transfer)
    {
        extras.push('Трансфер');
    }

    const extrasHtml = extras.length > 0
        ? `<p>Доп. услуги: ${extras.join(', ')}</p>`
        : '';

    return `
        <div class="bookings_card">
            <img class="bookings_card_img" src="${booking.image}" alt="${booking.siteTitle}">
            <div class="booking_info">
                <p>${booking.siteTitle}</p>
                <p>${formatDate(booking.checkIn)} — ${formatDate(booking.checkOut)} (${booking.nights} ноч.)</p>
                <p>Гостей: ${booking.guests}</p>
                ${extrasHtml}
                <span class="booking_status">Подтверждено</span>
            </div>
            <div class="booking_actions">
                <p>${booking.total.toLocaleString('ru-RU')} ₽</p>
                <button type="button" class="button button_primary button_lg" data-id="${booking.id}">Отменить</button>
            </div>
        </div>
    `;
}
function renderBookings()
{
    if (bookings.length === 0)
    {
        listEl.innerHTML = '';
        listEl.style.display = 'none';
        emptyEl.style.display = 'block';
        return;
    }

    emptyEl.style.display = 'none';
    listEl.style.display = '';
    listEl.innerHTML = bookings.map(createBookingCard).join('');
}
listEl.addEventListener('click', (event) =>
{
    const cancelBtn = event.target.closest('button[data-id]');
    if (!cancelBtn)
    {
        return;
    }

    const idToRemove = Number(cancelBtn.dataset.id);
    bookings = bookings.filter(item => item.id !== idToRemove);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    renderBookings();
});

renderBookings();