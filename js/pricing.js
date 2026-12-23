const SYNODIC_MONTH = 29.530588853;

export function getMoonIllumination(dateStr)
{
    const timestamp = Date.parse(`${dateStr}T00:00:00Z`);
    const jd = timestamp / 86400000 + 2440587.5;
    const age = ((jd - 2451550.1) % SYNODIC_MONTH + SYNODIC_MONTH) % SYNODIC_MONTH;
    const illumination = (1 - Math.cos(2 * Math.PI * age / SYNODIC_MONTH)) / 2 * 100;
    return illumination;
}

export function isDarkSkyNight(dateStr)
{
    return getMoonIllumination(dateStr) <= 10;
}

export function calculateBookingPrice(site, extras, options)
{
    const { checkIn, nights, guests, telescope, guide, transfer } = options;
    const start = new Date(`${checkIn}T00:00:00Z`);

    let baseTotal = 0;
    let darkSkySurcharge = 0;
    let darkNightsCount = 0;

    for (let i = 0; i < nights; i++)
    {
        const current = new Date(start);
        current.setUTCDate(current.getUTCDate() + i);
        const dateStr = current.toISOString().split('T')[0];

        baseTotal += site.price;

        if (isDarkSkyNight(dateStr))
        {
            darkSkySurcharge += site.price * 0.15;
            darkNightsCount++;
        }
    }

    const stayWithSurcharge = baseTotal + darkSkySurcharge;
    const discount = nights >= 4 ? stayWithSurcharge * 0.1 : 0;
    const stayTotal = stayWithSurcharge - discount;

    const telescopeTotal = telescope && site.telescope_price
        ? site.telescope_price * nights
        : 0;
    const guideTotal = guide ? extras.guide.price : 0;
    const transferTotal = transfer ? extras.transfer.price * guests : 0;

    const total = Math.round(stayTotal + telescopeTotal + guideTotal + transferTotal);

    return {
        nights,
        darkNightsCount,
        baseTotal: Math.round(baseTotal),
        darkSkySurcharge: Math.round(darkSkySurcharge),
        discount: Math.round(discount),
        telescopeTotal: Math.round(telescopeTotal),
        guideTotal: Math.round(guideTotal),
        transferTotal: Math.round(transferTotal),
        total
    };
}