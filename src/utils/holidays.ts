// 우리나라 공휴일. 대체공휴일까지 규칙으로 계산한다.
// 음력 명절(설날·부처님 오신 날·추석)은 해마다 날짜가 달라 양력 날짜를 표로 둔다. [설날, 부처님 오신 날, 추석]
// 표에 없는 해는 음력 명절을 표시하지 않는다.
const LUNAR: { [year: number]: [string, string, string] } = {
  2025: ["01-29", "05-05", "10-06"],
  2026: ["02-17", "05-24", "09-25"],
  2027: ["02-07", "05-13", "09-15"],
  2028: ["01-27", "05-02", "10-03"],
  2029: ["02-13", "05-20", "09-22"],
  2030: ["02-03", "05-09", "09-12"],
  2031: ["01-23", "05-28", "10-01"],
  2032: ["02-11", "05-16", "09-19"],
  2033: ["01-31", "05-06", "09-08"],
  2034: ["02-19", "05-25", "09-27"],
  2035: ["02-08", "05-15", "09-16"],
};

// 선거일·임시공휴일은 규칙이 없어 정해지면 여기에 직접 적는다
const ONE_OFF: { [date: string]: string } = {
  "2025-01-27": "임시공휴일",
  "2025-06-03": "대통령 선거일",
  "2026-06-03": "지방선거일",
};

// weekend: 토·일요일과 겹치면 대체공휴일 / sunday: 일요일과 겹칠 때만 / none: 없음
type Substitute = "weekend" | "sunday" | "none";
interface Holiday {
  date: string;
  name: string;
  substitute: Substitute;
}

function addDays(dateISO: string, days: number): string {
  const d = new Date(`${dateISO}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function weekdayOf(dateISO: string): number {
  return new Date(`${dateISO}T00:00:00Z`).getUTCDay();
}

function baseHolidays(year: number): Holiday[] {
  const list: Holiday[] = [];
  const add = (date: string, name: string, substitute: Substitute) => list.push({ date, name, substitute });
  add(`${year}-01-01`, "새해 첫날", "none");
  add(`${year}-03-01`, "삼일절", "weekend");
  add(`${year}-05-05`, "어린이날", "weekend");
  add(`${year}-06-06`, "현충일", "none");
  add(`${year}-08-15`, "광복절", "weekend");
  add(`${year}-10-03`, "개천절", "weekend");
  add(`${year}-10-09`, "한글날", "weekend");
  add(`${year}-12-25`, "성탄절", "weekend");
  if (year >= 2026) {
    // 2026년부터 공휴일
    add(`${year}-05-01`, "노동절", "weekend");
    add(`${year}-07-17`, "제헌절", "weekend");
  }
  const lunar = LUNAR[year];
  if (lunar) {
    const [seollal, buddha, chuseok] = lunar.map((d) => `${year}-${d}`);
    add(buddha, "부처님 오신 날", "weekend");
    for (const [day, name] of [[seollal, "설날"], [chuseok, "추석"]]) {
      add(addDays(day, -1), `${name} 연휴`, "sunday");
      add(day, name, "sunday");
      add(addDays(day, 1), `${name} 연휴`, "sunday");
    }
  }
  return list.sort((a, b) => a.date.localeCompare(b.date));
}

const cache = new Map<number, Map<string, string>>();

export function getHolidays(year: number): Map<string, string> {
  const cached = cache.get(year);
  if (cached) return cached;

  const byDate = new Map<string, Holiday[]>();
  for (const h of baseHolidays(year)) byDate.set(h.date, [...(byDate.get(h.date) ?? []), h]);

  const result = new Map<string, string>();
  for (const [date, name] of Object.entries(ONE_OFF)) if (date.startsWith(`${year}-`)) result.set(date, name);
  for (const [date, list] of byDate) result.set(date, list.map((h) => h.name).join(" · "));

  for (const [date, list] of byDate) {
    const weekday = weekdayOf(date);
    const source = list.find(
      (h) =>
        (weekday === 0 && h.substitute !== "none") ||
        (weekday === 6 && h.substitute === "weekend") ||
        (list.length > 1 && weekday !== 0 && weekday !== 6 && h.substitute !== "none")
    );
    if (!source) continue;
    let day = addDays(date, 1);
    while (result.has(day) || weekdayOf(day) === 0 || weekdayOf(day) === 6) day = addDays(day, 1);
    result.set(day, `${source.name.replace(" 연휴", "")} 대체공휴일`);
  }

  cache.set(year, result);
  return result;
}

export function holidayName(dateISO: string): string | undefined {
  return getHolidays(Number(dateISO.slice(0, 4))).get(dateISO);
}
