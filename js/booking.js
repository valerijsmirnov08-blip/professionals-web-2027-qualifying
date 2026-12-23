import { requireAuth, readStorage } from './autorisation.js';
import { loadSites } from './data.js';
import { calculateBookingPrice } from './pricing.js';

const currentUser = requireAuth();

const params = new URLSearchParams(window.location.search);
const siteId = Number(params.get('id'));

async function init()
{
    if (!currentUser)
    {
        return;
    }

    const data = await loadSites();
    const site = data.sites.find(item => item.id === siteId);
    if (!site)
    {
        window.location.href = '404.html';
        return;
    }

    const extras = data.extras;

    const checkInInput = document.querySelector('#check-in');
    const checkOutInput = document.querySelector('#check-out');
    const guestsInput = document.querySelector('#guests');
    const telescopeCheckbox = document.querySelector('input[name="telescope"]');
    const telescopeLabel = document.querySelector('#telescope-label');
    const guideCheckbox = document.querySelector('input[name="guide"]');
    const transferCheckbox = document.querySelector('input[name="transfer"]');
    const commentInput = document.querySelector('#comment');
    const totalEl = document.querySelector('#total-price');
    const form = document.querySelector('.booking_form');

    guestsInput.max = site.capacity;

    if (!site.telescope_price && telescopeCheckbox && telescopeLabel)
    {
        telescopeCheckbox.disabled = true;
        telescopeCheckbox.checked = false;
        telescopeLabel.title = 'На этой площадке аренда телескопа недоступна';
    }

    function getValidationError(checkIn, checkOut, guests)
    {
        if (!checkIn || !checkOut)
        {
            return 'Выберите даты заезда и выезда';
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const start = new Date(`${checkIn}T00:00:00Z`);
        const end = new Date(`${checkOut}T00:00:00Z`);
        const diffDaysFromToday = (start - today) / 86400000;
        const nights = (end - start) / 86400000;

        if (diffDaysFromToday < 1 || diffDaysFromToday > 365)
        {
            return 'Дата заезда: от завтрашнего дня до +365 дней';
        }

        if (nights < 1 || nights > 7)
        {
            return 'Допустимая длительность: от 1 до 7 ночей';
        }

        if (guests < 1 || guests > site.capacity)
        {
            return `Количество гостей: от 1 до ${site.capacity}`;
        }

        return '';
    }

    function hasBookedDate(startStr, endStr, bookedDates)
    {
        const existingBookings = readStorage('bookings', []);
        const busyDates = new Set(bookedDates);

        existingBookings.forEach(item =>
        {
            if (item.siteId !== site.id || item.status === 'Отменена')
            {
                return;
            }

            const s = new Date(`${item.checkIn}T00:00:00Z`);
            const e = new Date(`${item.checkOut}T00:00:00Z`);
            while (s < e)
            {
                busyDates.add(s.toISOString().split('T')[0]);
                s.setUTCDate(s.getUTCDate() + 1);
            }
        });

        const current = new Date(`${startStr}T00:00:00Z`);
        const end = new Date(`${endStr}T00:00:00Z`);

        while (current < end)
        {
            const iso = current.toISOString().split('T')[0];
            if (busyDates.has(iso))
            {
                return true;
            }
            current.setUTCDate(current.getUTCDate() + 1);
        }

        return false;
    }

    function calculateTotal()
    {
        const checkIn = checkInInput.value;
        const checkOut = checkOutInput.value;
        const guests = Number(guestsInput.value);

        const error = getValidationError(checkIn, checkOut, guests);
        if (error)
        {
            totalEl.textContent = error;
            return null;
        }

        const start = new Date(`${checkIn}T00:00:00Z`);
        const end = new Date(`${checkOut}T00:00:00Z`);
        const nights = (end - start) / 86400000;

        const breakdown = calculateBookingPrice(site, extras, {
            checkIn,
            nights,
            guests,
            telescope: telescopeCheckbox ? telescopeCheckbox.checked : false,
            guide: guideCheckbox.checked,
            transfer: transferCheckbox.checked
        });

        const lines = [
            `Проживание (${nights} ноч.): ${breakdown.baseTotal.toLocaleString('ru-RU')} ₽`
        ];

        if (breakdown.darkSkySurcharge > 0)
        {
            lines.push(`Надбавка «тёмное небо» (${breakdown.darkNightsCount} ноч., +15%): ${breakdown.darkSkySurcharge.toLocaleString('ru-RU')} ₽`);
        }

        if (breakdown.discount > 0)
        {
            lines.push(`Скидка за 4+ ночи (−10%): −${breakdown.discount.toLocaleString('ru-RU')} ₽`);
        }

        if (breakdown.telescopeTotal > 0)
        {
            lines.push(`Аренда телескопа: ${breakdown.telescopeTotal.toLocaleString('ru-RU')} ₽`);
        }

        if (breakdown.guideTotal > 0)
        {
            lines.push(`Гид-астроном: ${breakdown.guideTotal.toLocaleString('ru-RU')} ₽`);
        }

        if (breakdown.transferTotal > 0)
        {
            lines.push(`Трансфер (${guests} гост.): ${breakdown.transferTotal.toLocaleString('ru-RU')} ₽`);
        }

        lines.push(`Итого: ${breakdown.total.toLocaleString('ru-RU')} ₽`);
        totalEl.innerHTML = lines.join('<br>');

        return breakdown;
    }

    checkInInput.addEventListener('change', calculateTotal);
    checkOutInput.addEventListener('change', calculateTotal);
    guestsInput.addEventListener('input', calculateTotal);
    if (telescopeCheckbox)
    {
        telescopeCheckbox.addEventListener('change', calculateTotal);
    }
    guideCheckbox.addEventListener('change', calculateTotal);
    transferCheckbox.addEventListener('change', calculateTotal);

    form.addEventListener('submit', (event) =>
    {
        event.preventDefault();

        const breakdown = calculateTotal();
        if (!breakdown)
        {
            return;
        }

        if (hasBookedDate(checkInInput.value, checkOutInput.value, site.booked))
        {
            totalEl.textContent = 'В выбранном периоде есть занятые даты';
            return;
        }

        const bookings = readStorage('bookings', []);
        const nextNumber = String(bookings.length + 1).padStart(4, '0');

        const booking =
        {
            id: `SB-${nextNumber}`,
            userId: currentUser.userId,
            siteId: site.id,
            siteTitle: site.title,
            image: site.image,
            checkIn: checkInInput.value,
            checkOut: checkOutInput.value,
            guests: Number(guestsInput.value),
            telescope: telescopeCheckbox ? telescopeCheckbox.checked : false,
            guide: guideCheckbox.checked,
            transfer: transferCheckbox.checked,
            comment: commentInput.value.trim(),
            nights: breakdown.nights,
            total: breakdown.total,
            status: 'Ожидает подтверждения'
        };

        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));

        window.location.href = 'my-bookings.html';
    });
    const initialCheckIn = params.get('checkIn');
    if (initialCheckIn)
    {
        checkInInput.value = initialCheckIn;
        calculateTotal();
    }
    
}

init();