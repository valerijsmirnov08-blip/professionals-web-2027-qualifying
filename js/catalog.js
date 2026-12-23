import { loadSites } from './data.js';

function delay(ms)
{
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function init()
{
    const container = document.querySelector('.catalog_grid');
    const searchInput = document.querySelector('#search');
    const regionSelect = document.querySelector('#region');
    const sortSelect = document.querySelector('#sort');

    const params = new URLSearchParams(window.location.search);
    const shouldFail = params.get('error') === '1';

    let statusEl = document.querySelector('#catalog-status');
    if (!statusEl)
    {
        statusEl = document.createElement('p');
        statusEl.id = 'catalog-status';
        container.before(statusEl);
    }

    async function loadCatalog()
    {
        statusEl.textContent = 'Загрузка площадок...';
        container.innerHTML = '<div class="catalog_loader">Загрузка...</div>';

        try
        {
            await delay(600);

            if (shouldFail)
            {
                throw new Error('Ошибка загрузки каталога');
            }

            const data = await loadSites();
            setupCatalog(data.sites);
        }
        catch
        {
            statusEl.textContent = '';
            container.innerHTML = `
                <div class="catalog_error">
                    <p>Не удалось загрузить список площадок.</p>
                    <button type="button" class="button button_primary button_sm" id="retry-catalog">Повторить</button>
                </div>
            `;

            const retryBtn = document.querySelector('#retry-catalog');
            retryBtn.addEventListener('click', () =>
            {
                const url = new URL(window.location.href);
                url.searchParams.delete('error');
                window.location.href = url.toString();
            });
        }
    }

    function setupCatalog(sites)
    {
        const regions = [...new Set(sites.map(site => site.region))];
        regionSelect.innerHTML = '<option value="">Все регионы</option>' + regions
            .map(region => `<option value="${region}">${region}</option>`)
            .join('');

        function applyFilters()
        {
            let result = [...sites];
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

            statusEl.textContent = `Найдено площадок: ${result.length}`;

            if (result.length === 0)
            {
                container.innerHTML = '<p class="catalog_empty">По вашему запросу площадки не найдены.</p>';
                return;
            }

            renderCard(result, container);
        }

        searchInput.addEventListener('input', applyFilters);
        regionSelect.addEventListener('change', applyFilters);
        sortSelect.addEventListener('change', applyFilters);

        applyFilters();
    }

    await loadCatalog();
}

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

init();