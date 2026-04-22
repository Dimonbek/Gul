// ==========================================
//  Sana bilan ishlash utility funksiyalari
// ==========================================
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
const customParseFormat = require('dayjs/plugin/customParseFormat');

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

const TZ = 'Asia/Tashkent';

/**
 * O'zbekiston vaqtini olish
 */
function now() {
    return dayjs().tz(TZ);
}

/**
 * Ish vaqti tekshiruvi
 * @param {number} openHour - Ochilish soati
 * @param {number} closeHour - Yopilish soati
 */
function isWorkingHours(openHour = 9, closeHour = 23) {
    const current = now();
    const hour = current.hour();
    return hour >= openHour && hour < closeHour;
}

/**
 * MM-DD formatdagi sanagacha necha kun qolganini hisoblash
 * @param {string} mmdd - "MM-DD" formatdagi sana
 * @returns {number} Kunlar soni (0 = bugun, manfiy = o'tib ketgan)
 */
function daysUntil(mmdd) {
    const today = now().startOf('day');
    const [month, day] = mmdd.split('-').map(Number);

    // Shu yilgi sanani tekshiramiz
    let target = dayjs().tz(TZ).month(month - 1).date(day).startOf('day');

    // Agar sana o'tib ketgan bo'lsa, keyingi yilga o'tamiz
    if (target.isBefore(today)) {
        target = target.add(1, 'year');
    }

    return target.diff(today, 'day');
}

/**
 * Foydalanuvchi kiritgan sanani parse qilish
 * Qabul qilinadigan formatlar: "25.03", "25/03", "25-03", "03-25", "25 mart"
 * @param {string} input - Foydalanuvchi kiritgan matn
 * @returns {string|null} "MM-DD" formati yoki null
 */
function parseDate(input) {
    const text = input.trim();

    // Oy nomlari (o'zbek va rus)
    const months = {
        'yanvar': '01', 'январ': '01', 'январь': '01', 'jan': '01',
        'fevral': '02', 'феврал': '02', 'февраль': '02', 'feb': '02',
        'mart': '03', 'март': '03', 'mar': '03',
        'aprel': '04', 'апрел': '04', 'апрель': '04', 'apr': '04',
        'may': '05', 'май': '05',
        'iyun': '06', 'июн': '06', 'июнь': '06', 'jun': '06',
        'iyul': '07', 'июл': '07', 'июль': '07', 'jul': '07',
        'avgust': '08', 'август': '08', 'aug': '08',
        'sentabr': '09', 'сентябр': '09', 'сентябрь': '09', 'sep': '09',
        'oktabr': '10', 'октябр': '10', 'октябрь': '10', 'oct': '10',
        'noyabr': '11', 'ноябр': '11', 'ноябрь': '11', 'nov': '11',
        'dekabr': '12', 'декабр': '12', 'декабрь': '12', 'dec': '12',
    };

    // Format: "25 mart", "25 мартa", "mart 25"
    for (const [name, num] of Object.entries(months)) {
        if (text.toLowerCase().includes(name)) {
            const dayMatch = text.match(/\d{1,2}/);
            if (dayMatch) {
                const d = dayMatch[0].padStart(2, '0');
                return `${num}-${d}`;
            }
        }
    }

    // Format: "25.03", "25/03", "25-03"
    const match = text.match(/^(\d{1,2})[.\/\-](\d{1,2})$/);
    if (match) {
        let [, a, b] = match;
        a = parseInt(a);
        b = parseInt(b);

        // Agar birinchi raqam > 12 bo'lsa, u kun
        if (a > 12) {
            return `${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
        }
        // Agar ikkinchi raqam > 12 bo'lsa, u kun
        if (b > 12) {
            return `${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}`;
        }
        // Ikkalasi ham <= 12, DD.MM deb qabul qilamiz (O'zbekiston formati)
        return `${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
    }

    return null;
}

/**
 * MM-DD formatni chiroyli ko'rinishga keltirish
 * @param {string} mmdd - "MM-DD" formati
 * @returns {string} "25 mart" formati
 */
function formatDate(mmdd) {
    const monthNames = [
        'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
        'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'
    ];
    const [month, day] = mmdd.split('-').map(Number);
    return `${day} ${monthNames[month - 1]}`;
}

module.exports = {
    now,
    isWorkingHours,
    daysUntil,
    parseDate,
    formatDate,
};
