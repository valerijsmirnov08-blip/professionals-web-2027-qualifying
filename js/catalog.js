import {loadSites} from './data.js';
async function init()
{
    const data = await loadSites();
    const container = document.querySelector('.catalog_grid');
    renderCard(data.sites, container);
    const searchInput = document.querySelector('#search');
    const regionSelect = document.querySelector('#region');
    const sortSelect = document.querySelector('#sort');
    const regions = [...new Set(data.sites.map(site => site.region))];
    regionSelect.innerHTML += regions
    .map(region => `<option value="${region}">${region}</option>`)
    .join('');
    function applyFilters()
    {
        let result = [...data.sites];
        const query = searchInput.value.trim().toLowerCase();
        if (query)
        {
            result = result.filter(site =>
                site.title.toLowerCase().includes(query) ||
                site.region.toLowerCase().includes(query)
            );
        }  
        const selectedRegion = regionSelect.value;
        if (selectedRegion)
        {
            result = result.filter(site => site.region === selectedRegion);
        } 
        if (sortSelect.value === 'asc')
        {
            result.sort((a, b) => a.price - b.price);
        }
        else if (sortSelect.value === 'desc')
        {
            result.sort((a, b) => b.price - a.price);
        } 
        renderCard(result, container);
    }
    searchInput.addEventListener('input', applyFilters);
    regionSelect.addEventListener('change', applyFilters);
    sortSelect.addEventListener('change', applyFilters);
}

init();
function renderCard(sites, container)
{
    container.innerHTML = sites.map(createCard).join('');
}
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
