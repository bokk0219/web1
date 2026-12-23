import { useState } from "react";
import type { Item, Record } from "../types";
import { getMonthMatrix } from "../utils/calendar";
import { holidayName } from "../utils/holidays";
import { todayISO } from "../storage";
import ItemIcon from "./ItemIcon";

interface CalendarViewProps {
  items: Item[];
  records: Record[];
  onOpenItem: (itemId: string) => void;
}

const WEEKDAY_HANJA = ["日", "月", "火", "水", "木", "金", "土"];
const WEEKDAY_LABELS_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_LABELS_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

// 일요일·공휴일은 빨강, 토요일은 파랑. 공휴일인 토요일은 빨강
function dayColor(weekday: number, isHoliday = false) {
  if (weekday === 0 || isHoliday) return "text-cover-red";
  if (weekday === 6) return "text-sat";
  return "text-ink";
}

export default function CalendarView({ items, records, onOpenItem }: CalendarViewProps) {
  const today = todayISO();
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [month, setMonth] = useState(Number(today.slice(5, 7)) - 1); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(today);

  const itemMap = new Map(items.map((i) => [i.id, i]));
  const recordsByDate = new Map<string, Record[]>();
  for (const r of records) {
    const list = recordsByDate.get(r.date) ?? [];
    list.push(r);
    recordsByDate.set(r.date, list);
  }

  const cells = getMonthMatrix(year, month);
  const selectedRecords = (recordsByDate.get(selectedDate) ?? []).slice().sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );

  const selectedHoliday = holidayName(selectedDate);

  function goToMonth(delta: number) {
    let newMonth = month + delta;
    let newYear = year;
    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }
    setMonth(newMonth);
    setYear(newYear);
  }

  return (
    <div className="min-h-screen bg-paper pb-28">
      <div className="px-6 pt-8">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => goToMonth(-1)} className="h-11 w-11 text-left text-2xl text-mute" aria-label="이전 달">‹</button>
          <h1 className="flex items-baseline text-ink" aria-label={`${year}년 ${month + 1}월`}>
            <span className="w-14 text-right font-cal-serif text-lg text-cover-navy">{year}</span>
            <span className="w-20 origin-bottom scale-y-110 text-center font-cal-num text-[56px] text-cover-red font-extrabold leading-none">{month + 1}</span>
            <span className="w-14 font-cal-serif text-lg text-cover-navy">{MONTH_LABELS_EN[month]}</span>
          </h1>
          <button onClick={() => goToMonth(1)} className="h-11 w-11 text-right text-2xl text-mute" aria-label="다음 달">›</button>
        </div>

        <div className="grid grid-cols-7 divide-x divide-line overflow-hidden rounded-xl border border-ink bg-card text-center">
          {WEEKDAY_HANJA.map((w, i) => (
            <div key={w} className={`py-1.5 ${dayColor(i)}`}>
              <p className="scale-x-110 font-cal-hanja text-xl font-black leading-tight">{w}</p>
              <p className="font-cal-serif text-[10px] font-bold leading-tight tracking-wide">{WEEKDAY_LABELS_EN[i]}</p>
            </div>
          ))}
        </div>

        {/* 칸 사이 1px 틈으로 바탕색이 비쳐 구분선이 된다 */}
        <div className="mt-2 grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-ink bg-line">
          {cells.map((cell, i) => {
            const dayRecords = (recordsByDate.get(cell.date) ?? []).filter((r) => itemMap.has(r.itemId));
            const isSelected = cell.date === selectedDate;
            const isToday = cell.date === today;
            const dayNumber = Number(cell.date.slice(8, 10));
            const holiday = holidayName(cell.date);
            return (
              <button
                key={cell.date}
                onClick={() => setSelectedDate(cell.date)}
                aria-pressed={isSelected}
                aria-label={`${Number(cell.date.slice(5, 7))}월 ${dayNumber}일${isToday ? " 오늘" : ""}${holiday ? ` ${holiday}` : ""}, 기록 ${dayRecords.length}개`}
                className={`flex h-16 flex-col items-center gap-1.5 pt-2 ${
                  isSelected ? "bg-ink" : isToday ? "bg-sand" : "bg-card"
                }`}
              >
                {/* 다른 달은 사진처럼 테두리만 있는 숫자 */}
                <span
                  className={`font-cal-num text-2xl font-extrabold leading-none ${
                    isSelected ? "text-paper" : dayColor(i % 7, Boolean(holiday))
                  } ${cell.inMonth ? "" : "opacity-50 [-webkit-text-fill-color:transparent] [-webkit-text-stroke:0.75px_currentColor]"}`}
                >
                  <span className="inline-block origin-bottom scale-y-110">{dayNumber}</span>
                </span>
                <span className={`flex h-4 items-center ${isSelected ? "text-paper" : "text-ink"} ${cell.inMonth ? "" : "opacity-30"}`}>
                  {dayRecords.slice(0, dayRecords.length > 2 ? 1 : 2).map((r) => (
                    <ItemIcon key={r.id} emoji={itemMap.get(r.itemId)!.emoji} size={16} />
                  ))}
                  {dayRecords.length > 2 && <span className="ml-0.5 text-xs leading-none">+{dayRecords.length - 1}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-6 mt-8">
        <h2 className="text-sm font-medium text-ink mb-3">
          {Number(selectedDate.slice(5, 7))}월 {Number(selectedDate.slice(8, 10))}일 기록
          {selectedHoliday && <span className="ml-2 text-xs text-cover-red">{selectedHoliday}</span>}
        </h2>
        {selectedRecords.length === 0 ? (
          <p className="text-sm text-mute">이 날은 기록이 없어요.</p>
        ) : (
          <ul className="space-y-2">
            {selectedRecords.map((r) => {
              const item = itemMap.get(r.itemId);
              if (!item) return null;
              return (
                <li key={r.id}>
                  <button
                    onClick={() => onOpenItem(item.id)}
                    className="w-full flex items-center gap-3 bg-card rounded-xl px-4 py-3 text-left"
                  >
                    <ItemIcon emoji={item.emoji} />
                    <span className="flex-1 text-ink font-medium">{item.name}</span>
                    {r.reason && (
                      <span className="max-w-[5.5rem] truncate text-xs text-mute/80">{r.reason}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
