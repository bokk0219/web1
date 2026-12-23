import { useEffect, useState } from "react";
import type { Item, Record } from "../types";
import { computeStats, relativeLabel } from "../utils/stats";
import ItemIcon from "./ItemIcon";

interface HomeProps {
  items: Item[];
  records: Record[];
  pinnedItemId?: string;
  onPinItem: (itemId: string | undefined) => void;
  onOpenItem: (itemId: string) => void;
  onAddRecord: () => void;
}

export default function Home({ items, records, pinnedItemId, onPinItem, onOpenItem, onAddRecord }: HomeProps) {
  const [showPinPicker, setShowPinPicker] = useState(false);
  const itemMap = new Map(items.map((i) => [i.id, i]));
  const recent = [...records]
    .sort((a, b) => (a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date)))
    .reverse()
    .slice(0, 30);
  const top = topItems(items, records);
  const recentNames = [...new Set(recent.map((r) => itemMap.get(r.itemId)?.name).filter(Boolean))].slice(0, 5) as string[];
  const pinnedItem = items.find((i) => i.id === pinnedItemId);
  const note = pinnedItem ? pinnedNote(pinnedItem, records) : findNote(items, records);

  return (
    <div className="min-h-screen bg-cover-yellow pb-28">
      <div className="bg-cover-red px-6 pt-8 pb-8">
        {items.length > 0 && (
          <button onClick={() => setShowPinPicker(true)} className="max-w-full text-left" aria-label="맨 위 알림 바꾸기">
            <StatusNote days={note?.days ?? 0} name={note?.name ?? ""} suffix={note?.suffix ?? "잊으면 안 되는 일을 골라주세요"} pinned={Boolean(pinnedItem)} />
          </button>
        )}
        <p className="mt-14 text-sm text-cover-yellow">2manythings</p>
        <h1 className="mt-1 h-11 overflow-hidden text-[30px] leading-[44px] text-card">
          <RotatingWord words={recentNames} fallback="오늘도 하나 했다" />
        </h1>
      </div>

      <div className="px-6 pt-6">
        <button
          onClick={onAddRecord}
          className="w-full bg-cover-navy text-card rounded-xl py-4 flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
        >
          <span className="text-lg leading-none">＋</span>
          <span>기록하기</span>
        </button>
      </div>

      <div className="px-6 mt-12">
        <h2 className="text-sm text-ink mb-4">가장 많이 한 일</h2>
        {top.length === 0 ? (
          <EmptyState />
        ) : (
          <ol className="space-y-2">
            {top.map(({ item, count, lastDate }, i) => (
              <li key={item.id}>
                <button
                  onClick={() => onOpenItem(item.id)}
                  className="group w-full flex items-center gap-3 bg-card rounded-xl px-4 py-3 text-left"
                >
                  <span className="w-4 shrink-0 text-center text-xl leading-none text-ink tabular-nums">{i + 1}</span>
                  <span className="transition-transform duration-300 group-active:scale-125 group-active:-rotate-6"><ItemIcon emoji={item.emoji} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-ink leading-snug">{item.name}</span>
                    <span className="block text-xs text-cover-mute">마지막 {relativeLabel(lastDate)}</span>
                  </span>
                  <span className="shrink-0 text-sm text-ink tabular-nums">{count}회</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {showPinPicker && (
        <PinPicker
          items={items}
          pinnedItemId={pinnedItem?.id}
          onPick={(itemId) => {
            onPinItem(itemId);
            setShowPinPicker(false);
          }}
          onClose={() => setShowPinPicker(false)}
        />
      )}
    </div>
  );
}

const TOP_COUNT = 5;

// 기록 횟수가 많은 순서로 5개. 횟수가 같으면 최근에 한 일이 먼저
function topItems(items: Item[], records: Record[]) {
  return items
    .map((item) => {
      const dates = records.filter((r) => r.itemId === item.id).map((r) => r.date).sort();
      return { item, count: dates.length, lastDate: dates[dates.length - 1] ?? "" };
    })
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || b.lastDate.localeCompare(a.lastDate))
    .slice(0, TOP_COUNT);
}

function RotatingWord({ words, fallback }: { words: string[]; fallback: string }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (words.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), 2500);
    return () => clearInterval(timer);
  }, [words.length]);
  const word = words.length > 0 ? words[index % words.length] : fallback;
  return (
    <span key={word} className="block truncate animate-word-in">
      {word}
    </span>
  );
}

// 항목 이름이 길면 이름만 줄이고, "· 9일째" 같은 뒷부분은 한 덩어리로 지킨다
function StatusNote({ days, name, suffix, pinned }: { days: number; name: string; suffix: string; pinned: boolean }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-card">
      <span className="shrink-0 [perspective:200px]">
        <span className="relative block h-[26px] w-6 origin-top animate-page-flip rounded-[3px] border border-ink bg-card text-ink">
          <span className="absolute inset-x-0 top-0 h-[5px] bg-ink" />
          <span className="absolute inset-x-0 bottom-0 text-center text-[10px] leading-[19px] tabular-nums">
            {Math.min(days, 99)}
          </span>
        </span>
      </span>
      <span className="flex min-w-0">
        {name && <span className="truncate">{name}</span>}
        <span className="shrink-0 whitespace-pre">{suffix}</span>
      </span>
      <span className="shrink-0 text-cover-yellow">{pinned ? "· 고정 ›" : "›"}</span>
    </div>
  );
}

function PinPicker({
  items,
  pinnedItemId,
  onPick,
  onClose,
}: {
  items: Item[];
  pinnedItemId?: string;
  onPick: (itemId: string | undefined) => void;
  onClose: () => void;
}) {
  const option = "w-full flex items-center gap-3 rounded-xl px-4 py-3 text-left";
  return (
    <div className="fixed inset-0 bg-ink/40 flex items-end sm:items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-cover-yellow w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl p-6 space-y-4 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg text-ink">맨 위에 올릴 항목</h2>
          <button onClick={onClose} className="text-cover-mute text-sm">닫기</button>
        </div>
        <ul className="space-y-1.5">
          <li>
            <button onClick={() => onPick(undefined)} className={`${option} ${pinnedItemId ? "bg-card" : "bg-cover-navy text-card"}`}>
              <span className="flex-1">자동으로 골라주기</span>
              <span className={`text-xs ${pinnedItemId ? "text-cover-mute" : "text-card/70"}`}>늦어진 일을 알려줘요</span>
            </button>
          </li>
          {items.map((item) => {
            const selected = item.id === pinnedItemId;
            return (
              <li key={item.id}>
                <button onClick={() => onPick(item.id)} className={`${option} ${selected ? "bg-cover-navy text-card" : "bg-card text-ink"}`}>
                  <ItemIcon emoji={item.emoji} className={selected ? "text-card" : ""} />
                  <span className="flex-1">{item.name}</span>
                  {selected && <span className="text-xs text-card/70">고정됨</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

// 항목 이름과 상태를 "·"로 나눠서, 이름이 무엇이든 자연스럽게 읽히게 한다
function sinceText(days: number) {
  return days === 0 ? " · 오늘 했어요" : ` · ${days}일째`;
}

function pinnedNote(item: Item, records: Record[]) {
  const stats = computeStats(records.filter((r) => r.itemId === item.id));
  if (stats.daysSinceLast === null) return { days: 0, name: item.name, suffix: ` · 아직 기록이 없어요` };
  const days = stats.daysSinceLast;
  if (stats.average && days >= stats.average) {
    return { days, name: item.name, suffix: ` · 할 때가 됐어요 (평소 ${Math.round(stats.average)}일마다)` };
  }
  return { days, name: item.name, suffix: sinceText(days) };
}

// 평소 간격보다 오래된 항목을 먼저 알려주고, 없으면 가장 오래 쉰 항목을 알려준다
function findNote(items: Item[], records: Record[]) {
  let due: { days: number; name: string; suffix: string; ratio: number } | null = null;
  let oldest: { days: number; name: string; suffix: string } | null = null;
  for (const item of items) {
    const stats = computeStats(records.filter((r) => r.itemId === item.id));
    if (stats.daysSinceLast === null) continue;
    const days = stats.daysSinceLast;
    if (stats.average && days >= stats.average) {
      const ratio = days / stats.average;
      if (!due || ratio > due.ratio) {
        due = { days, ratio, name: item.name, suffix: ` · 할 때가 됐어요 (평소 ${Math.round(stats.average)}일마다)` };
      }
    }
    if (!oldest || days > oldest.days) oldest = { days, name: item.name, suffix: sinceText(days) };
  }
  return due ?? oldest;
}

function EmptyState() {
  return (
    <div className="text-center py-16 text-cover-mute text-sm space-y-1">
      <p>아직 기록이 없어요.</p>
      <p>오늘 뭘 했는지 하나 남겨볼까요?</p>
    </div>
  );
}
