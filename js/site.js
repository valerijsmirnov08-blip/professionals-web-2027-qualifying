import {loadSites} from './data.js';
import { renderCalendar } from './calendar.js';
const params = new URLSearchParams(window.location.search);
const siteId = Number(params.get('id'));

async function init()
{
    const data = await loadSites();
    const site = data.sites.find(item => item.id === siteId);
    if (!site)
    {
        window.location.href = '404.html';
        return;
    }
    const typeNames =
    {
        mountain: 'Горы',
        steppe: 'Степь',
        forest: 'Лес',
        coast: 'Побережье'
    };

    document.title = site.title;

    const imageEl = document.querySelector('#site_image');
    imageEl.src = site.image;
    imageEl.alt = site.title;

    document.querySelector('#name').textContent = site.title;
    document.querySelector('#type').textContent = typeNames[site.type] || site.type;
    document.querySelector('#description').textContent = site.description;
    document.querySelector('#price').textContent = `${site.price.toLocaleString('ru-RU')} ₽ / ночь`;

    document.querySelector('.site_info a').href = `booking.html?id=${site.id}`;
    const specsEl = document.querySelector('.site_specifications');
    specsEl.innerHTML = `
        <p>Высота над уровнем моря: ${site.altitude} м</p>
        <p>Класс неба (Бортль): ${site.bortle}</p>
        <p>Вместимость: ${site.capacity} чел.</p>
        <p>Ясных ночей в году: ${site.clear_nights}</p>
        <p>Температура: от ${site.temperature_c.min} до +${site.temperature_c.max} °C</p>
        <p>Координаты: ${site.coordinates.lat}, ${site.coordinates.lon}</p>
    `;
    const telescopesEl = document.querySelector('.site_telescopes');
    if (site.telescopes.length === 0)
    {
        telescopesEl.innerHTML = `
            <h2>Телескопы</h2>
            <p>Телескопы не предоставляются — можно привезти свою оптику.</p>
        `;
    }
    else
    {
        const list = site.telescopes.map(item => `
            <p>${item.title} (${item.aperture_mm}/${item.focal_length_mm} мм) — ${item.price.toLocaleString('ru-RU')} ₽</p>
        `).join('');

        telescopesEl.innerHTML = `<h2>Телескопы</h2>${list}`;
    }
    const seasonsEl = document.querySelector('.site_seasons');
    seasonsEl.innerHTML = `
        <h2>Сезоны</h2>
        <p>Весна: ${site.seasons.spring.join(', ')}</p>
        <p>Лето: ${site.seasons.summer.join(', ')}</p>
        <p>Осень и зима: ${site.seasons.autumn_winter.join(', ')}</p>
    `;
    const bookedEl = document.querySelector('.site_booked');
    const datesHtml = site.booked.slice(0, 6).map(date => `
        <p>${new Date(date).toLocaleDateString('ru-RU')}</p>
    `).join('');
    bookedEl.innerHTML = `<h2>Ближайшие занятые даты</h2>${datesHtml}`;

    const galleryEl = document.querySelector('.site_gallery');
    galleryEl.innerHTML = site.gallery.map(src => `
        <img class="site_image" src="${src}" alt="${site.title}">
    `).join('');
    const calendarEl = document.createElement('section');
    calendarEl.className = 'site_calendar';
    calendarEl.innerHTML = '<h2>Календарь доступности и фаз Луны</h2><div id="calendar-root"></div>';
    bookedEl.after(calendarEl);
    renderCalendar(calendarEl.querySelector('#calendar-root'), site);
}

init();