import {loadSites} from './data.js';
async function init()
{
    const data = await loadSites();
    const container = document.querySelector('.bookings_content');
    const popularSites = data.sites.filter(site => site.popular);
    container.innerHTML = popularSites.map(createCard).join('');
    console.log(data);
}
init()
function createCard(site)
{
    return `
        <div class="card">
            <img class="card_image" src="${site.image}" alt="${site.title}">
            <div class="card_body">
                <h3>${site.title}</h3>
                <p class="card_region">${site.region}</p>
                <div class="card_footer">
                    <p>${site.price.toLocaleString('ru-RU')} ₽ / ночь</p>
                    <a href="site.html?id=${site.id}" class="button button_second button_sm">Выбрать</a>
                </div>
            </div>
        </div>
    `;
}
