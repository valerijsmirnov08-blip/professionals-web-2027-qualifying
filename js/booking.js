import { loadSites } from "./data.js";
 
const params = new URLSearchParams(window.location.search);
const siteId = Number(params.get('id'));

async function init()
{
    const data = await loadSites();
    const site = data.sites.find(item => item.id === siteId);
    if(!site)
    {
        window.location.href='404.html';
        return;
    }
    const extras = data.extras;

    const checkInInput = document.querySelector('#check-in');
    const checkOutInput = document.querySelector('#check-out');
    const guestsInput = document.querySelector('#guests');
    const guideCheckbox = document.querySelector('input[name="guide"]');
    const transferCheckbox = document.querySelector('input[name="transfer"]');
    const totalEl = document.querySelector('#total-price');

    guestsInput.max = site.capacity;

    function calculateTotal()
    {
        if (!checkInInput.value || !checkOutInput.value)
        {
            totalEl.textContent = 'Выберите даты заезда и выезда';
            return;
        }

        const start = new Date(checkInInput.value);
        const end = new Date(checkOutInput.value);
        const nights = (end - start) / (1000 * 60 * 60 * 24);

        if (nights <= 0)
        {
            totalEl.textContent = 'Дата выезда должна быть позже заезда';
            return;
        }

        let total = nights * site.price;

        if (guideCheckbox.checked)
        {
            total += extras.guide.price;
        }

        if (transferCheckbox.checked)
        {
            total += extras.transfer.price;
        }

        totalEl.textContent = `Итого: ${total.toLocaleString('ru-RU')} ₽ (${nights} ноч.)`;
    }

    checkInInput.addEventListener('change', calculateTotal);
    checkOutInput.addEventListener('change', calculateTotal);
    guideCheckbox.addEventListener('change', calculateTotal);
    transferCheckbox.addEventListener('change', calculateTotal);

    const form = document.querySelector('.booking_form');
    const commentInput = document.querySelector('#comment');
    function hasBookedDate(startStr, endStr, bookedDates)
    {
        const current = new Date(startStr);
        const end = new Date(endStr);

        while (current < end)
        {
            const iso = current.toISOString().split('T')[0];
            if (bookedDates.includes(iso))
            {
                return true;
            }
            current.setDate(current.getDate() + 1);
        }

        return false;
    }
    form.addEventListener('submit', (event) =>
    {
        event.preventDefault();

        if (!checkInInput.value || !checkOutInput.value)
        {
            totalEl.textContent = 'Выберите даты заезда и выезда';
            return;
        }

        const start = new Date(checkInInput.value);
        const end = new Date(checkOutInput.value);
        const nights = (end - start) / (1000 * 60 * 60 * 24);

        if (nights <= 0)
        {
            totalEl.textContent = 'Дата выезда должна быть позже заезда';
            return;
        }

        if (hasBookedDate(checkInInput.value, checkOutInput.value, site.booked))
        {
            totalEl.textContent = 'В выбранном периоде есть занятые даты';
            return;
        }

        let total = nights * site.price;
        if (guideCheckbox.checked)
        {
            total += extras.guide.price;
        }
        if (transferCheckbox.checked)
        {
            total += extras.transfer.price;
        }

        const booking =
        {
            id: Date.now(),
            siteId: site.id,
            siteTitle: site.title,
            image: site.image,
            checkIn: checkInInput.value,
            checkOut: checkOutInput.value,
            guests: Number(guestsInput.value),
            guide: guideCheckbox.checked,
            transfer: transferCheckbox.checked,
            comment: commentInput.value.trim(),
            nights,
            total
        };

        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));

        window.location.href = 'my-bookings.html';
    });
    
}
init();