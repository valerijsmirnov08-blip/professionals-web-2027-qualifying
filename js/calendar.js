import { getMoonIllumination } from './pricing.js';
import { readStorage } from './autorisation.js';

function toIsoDate(year, month, day)
{
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
}

function getMoonIcon(illumination)
{
    if (illumination <= 10)
    {
        return '🌑';
    }
    if (illumination < 40)
    {
        return '🌒';
    }
    if (illumination <= 60)
    {
        return '🌓';
    }
    if (illumination < 90)
    {
        return '🌔';
    }
    return '🌕';
}

function getBusyDatesSet(site)
{
    const busy = new Set(site.booked || []);
    const bookings = readStorage('bookings', []);

    bookings.forEach(item =>
    {
        if (item.siteId !== site.id || item.status === 'Отменена')
        {
            return;
        }

        const current = new Date(`${item.checkIn}T00:00:00Z`);
        const end = new Date(`${item.checkOut}T00:00:00Z`);

        while (current < end)
        {
            busy.add(current.toISOString().split('T')[0]);
            current.setUTCDate(current.getUTCDate() + 1);
        }
    });

    return busy;
}

export function renderCalendar(container, site)
{
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const minYear = today.getUTCFullYear();
    const minMonth = today.getUTCMonth();

    let offset = 0;
    const busyDates = getBusyDatesSet(site);

    const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

    function draw()
    {
        const viewDate = new Date(Date.UTC(minYear, minMonth + offset, 1));
        const year = viewDate.getUTCFullYear();
        const month = viewDate.getUTCMonth();

        const monthLabel = viewDate.toLocaleDateString('ru-RU', {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
        });

        const firstDayWeek = (viewDate.getUTCDay() + 6) % 7;
        const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

        const cells = [];

        for (let i = 0; i < firstDayWeek; i++)
        {
            cells.push('<div class="calendar_cell calendar_cell_empty"></div>');
        }

        for (let day = 1; day <= daysInMonth; day++)
        {
            const iso = toIsoDate(year, month, day);
            const cellDate = new Date(`${iso}T00:00:00Z`);
            const illumination = Math.round(getMoonIllumination(iso));
            const icon = getMoonIcon(illumination);

            const isPast = cellDate < today;
            const isToday = cellDate.getTime() === today.getTime();
            const isBusy = busyDates.has(iso);
            const isDark = illumination <= 10;

            const classes = ['calendar_cell'];
            if (isPast)
            {
                classes.push('calendar_cell_past');
            }
            if (isToday)
            {
                classes.push('calendar_cell_today');
            }
            if (isBusy)
            {
                classes.push('calendar_cell_booked');
            }
            if (isDark)
            {
                classes.push('calendar_cell_dark');
            }

            const disabledAttr = (isPast || isBusy) ? 'disabled' : '';
            const statusText = isBusy ? 'Занято' : (isDark ? 'Новолуние' : 'Свободно');
            const label = `${day} ${monthLabel}, ${statusText}, освещённость Луны ${illumination}%`;

            cells.push(`
                <button
                    type="button"
                    class="${classes.join(' ')}"
                    data-date="${iso}"
                    title="${label}"
                    aria-label="${label}"
                    ${disabledAttr}
                >
                    <span class="calendar_day">${day}</span>
                    <span class="calendar_moon">${icon}</span>
                </button>
            `);
        }

        container.innerHTML = `
            <div class="calendar_header">
                <button type="button" class="button button_second button_sm" id="cal-prev" ${offset === 0 ? 'disabled' : ''}>←</button>
                <h3 class="calendar_title">${monthLabel}</h3>
                <button type="button" class="button button_second button_sm" id="cal-next" ${offset === 12 ? 'disabled' : ''}>→</button>
            </div>
            <div class="calendar_weekdays">
                ${weekdays.map(w => `<span>${w}</span>`).join('')}
            </div>
            <div class="calendar_grid">
                ${cells.join('')}
            </div>
        `;

        container.querySelector('#cal-prev').addEventListener('click', () =>
        {
            if (offset > 0)
            {
                offset--;
                draw();
            }
        });

        container.querySelector('#cal-next').addEventListener('click', () =>
        {
            if (offset < 12)
            {
                offset++;
                draw();
            }
        });

        container.querySelectorAll('.calendar_cell[data-date]:not([disabled])').forEach(btn =>
        {
            btn.addEventListener('click', () =>
            {
                window.location.href = `booking.html?id=${site.id}&checkIn=${btn.dataset.date}`;
            });
        });
    }

    draw();
}