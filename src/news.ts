// Extracted from the AviaRadar Manus export dated 2026-12-31.
// Standalone offline news filtering and ranking; no network or credentials.

export type ScrapedItem = {
  title: string;
  url: string;
  sourceName: string;
  description: string;
  pubDate?: string;
  priority: number; // higher = more important
};

function parseDate(dateStr: string | undefined): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d;
}

export function isRecent(item: ScrapedItem, nowMs = Date.now()): boolean {
  const date = parseDate(item.pubDate);
  if (!date) return false;
  const ageMs = nowMs - date.getTime();
  const ONE_DAY = 24 * 60 * 60 * 1000;
  return ageMs >= -5 * 60 * 1000 && ageMs <= ONE_DAY;
}

// Use an explicit clock; do not pass isRecent directly to Array.filter.
export function filterEligibleItems(items: ScrapedItem[], nowMs = Date.now()): ScrapedItem[] {
  return items.filter(item => isRecent(item, nowMs)).filter(isNotBlocked).filter(isRelevant);
}

export function freshnessBonus(item: ScrapedItem, nowMs = Date.now()): number {
  const date = parseDate(item.pubDate);
  if (!date) return 0;
  const ageHours = (nowMs - date.getTime()) / (1000 * 60 * 60);
  if (ageHours < 0) return 0;
  if (ageHours <= 6) return 15;
  if (ageHours <= 12) return 8;
  if (ageHours <= 24) return 3;
  return 0;
}

const BLOCKED_KEYWORDS = [
  "байден", "biden", "трамп", "trump",
  "вакцин", "vaccin", "ковид", "covid", "пандем", "pandem",
  "президент сша", "president of the",
  "выборы", "election", "санкци", "sanction",
  "война", "war", "военн", "military",
  "заявил представитель", "заявил пресс",
  "обвинил", "обвиняет",
];

export function isNotBlocked(item: ScrapedItem): boolean {
  const text = (item.title + " " + item.description).toLowerCase();
  for (const kw of BLOCKED_KEYWORDS) {
    if (text.includes(kw.toLowerCase())) return false;
  }
  return true;
}

const AVIATION_TOURISM_KEYWORDS = [
  "самолёт", "самолет", "aircraft", "airplane", "airline", "авиакомпан",
  "аэропорт", "airport", "рейс", "flight", "пилот", "pilot",
  "boeing", "airbus", "авиа", "aviation", "полёт", "полет",
  "чартер", "charter", "лоукост", "lowcost", "low-cost",
  "jet", "airshow", "авиашоу", "авиарейс", "авиабилет",
  "перелёт", "перелет", "воздушное судно", "air traffic",
  "воздушное пространство", "закрытие неба",
  "new aircraft", "new route", "new airline",
  "авиакатастроф", "аварийн посадк", "крушен", "plane crash",
  "flight delay", "flight cancel", "отмена рейс", "задержка рейс",
  "боинг", "боингс",
  "аэрофлот", "aeroflot", "red wings", "smartavia", "utair",
];

const AVIATION_ENTITY_KEYWORDS = [
  "шереметьево", "sheremetyevo", "домодедово", "domodedovo", "внуково", "vnukovo", "пулково", "pulkovo",
  "храброво", "koltsovo", "кольцово", "толмачево", "tolmachevo", "жуковский",
  "авиакомпания победа", "победа авиакомпания", "авиакомпания россия", "россия авиакомпания",
  "s7 airlines", "уральские авиалинии", "урал авиалинии", "nordwind", "норд винд",
  "авиакомпания якутия", "якутия авиакомпания", "авиакомпания азимут", "азимут авиакомпания",
];

const AVIATION_OPERATION_KEYWORDS = [
  "рейс", "перелет", "перелёт", "полет", "полёт", "расписани", "маршрут",
  "пассажир", "взлет", "взлёт", "посадк", "багаж", "регистрац",
  "терминал", "авиаперевоз", "воздушн", "перевозчик", "чартер",
];

export function isRelevant(item: ScrapedItem): boolean {
  const text = (item.title + " " + item.description).toLowerCase();
  const hasDirectAviationSignal = AVIATION_TOURISM_KEYWORDS.some(kw => text.includes(kw.toLowerCase()));
  if (hasDirectAviationSignal) return true;
  const hasNamedAviationEntity = AVIATION_ENTITY_KEYWORDS.some(kw => text.includes(kw.toLowerCase()));
  const hasAviationOperation = AVIATION_OPERATION_KEYWORDS.some(kw => text.includes(kw.toLowerCase()));
  return hasNamedAviationEntity && hasAviationOperation;
}

const SVO_KEYWORDS = ["шереметьево", "sheremetyevo", "svo"];
const DME_KEYWORDS = ["домодедово", "domodedovo", "dme"];
const VKO_KEYWORDS = ["внуково", "vnukovo", "vko"];
const INTL_KEYWORDS = [
  "стамбул", "istanbul", "анталья", "antalya", "дубай", "dubai",
  "шарм", "sharm", "хургада", "hurghada", "ереван", "yerevan",
  "тбилиси", "tbilisi", "баку", "baku", "бангкок", "bangkok",
  "пхукет", "phuket", "турция", "turkey", "египет", "egypt", "ОАЭ", "uae",
];
const REGIONAL_KEYWORDS = [
  "сочи", "sochi", "пулково", "pulkovo", "led", "санкт-петербург", "петербург",
  "казань", "kazan", "kzn", "кольцово", "koltsovo", "екатеринбург",
  "толачёво", "tolmachevo", "новосибирск", "минеральные воды", "mineralnye vody",
  "храброво", "kaliningrad", "краснодар", "krasnodar",
];
const AIRLINE_KEYWORDS = [
  "аэрофлот", "aeroflot", "s7 airlines", "сибирь", "с7", "победа", "pobeda",
  "урал авиалинии", "ural airlines", "red wings", "ред вингс", "норд винд", "nordwind",
  "smartavia", "азимут", "azimuth", "россия", "russia airlines", "утэйр", "utair", "якутия", "yakutia",
];

export function scorePriority(item: ScrapedItem, focusKeywords: string[], nowMs = Date.now()): number {
  const text = (item.title + " " + item.description).toLowerCase();
  let score = 0;
  if (SVO_KEYWORDS.some(kw => text.includes(kw.toLowerCase()))) score += 40;
  if (DME_KEYWORDS.some(kw => text.includes(kw.toLowerCase()))) score += 35;
  if (VKO_KEYWORDS.some(kw => text.includes(kw.toLowerCase()))) score += 30;
  for (const kw of focusKeywords) {
    if (text.includes(kw.toLowerCase())) score += 25;
  }
  if (INTL_KEYWORDS.some(kw => text.includes(kw.toLowerCase()))) score += 25;
  if (REGIONAL_KEYWORDS.some(kw => text.includes(kw.toLowerCase()))) score += 20;
  if (AIRLINE_KEYWORDS.some(kw => text.includes(kw.toLowerCase()))) score += 15;
  if (/[\u0410-\u044f]/.test(item.title)) score += 5;
  if (item.sourceName.includes("RU") || item.sourceName.includes("ria") ||
      item.sourceName.includes("interfax") || item.sourceName.includes("rbc") ||
      item.sourceName.includes("aviapages") || item.sourceName.includes("portnews")) score += 15;
  if (/задержк|отмен|аварийн|emergency|incident|crash|delay|cancel|авария|происшеств/i.test(text)) score += 10;
  if (/новый маршрут|new route|открыт|inaugurat/i.test(text)) score += 8;
  score += freshnessBonus(item, nowMs);
  return score;
}

export function sortByPriorityAndFreshness(items: ScrapedItem[]): ScrapedItem[] {
  return [...items].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    const dateA = parseDate(a.pubDate)?.getTime() ?? 0;
    const dateB = parseDate(b.pubDate)?.getTime() ?? 0;
    return dateB - dateA;
  });
}
