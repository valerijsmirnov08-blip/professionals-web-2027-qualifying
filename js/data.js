export async function loadSites() 
{
    const response = await fetch('data/sites.json');
    if(!response.ok)
    {
        throw new Error("Ошибка загрузки данных сайта")
    }
    return await response.json();
}