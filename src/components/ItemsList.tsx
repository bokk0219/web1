import type { Item, Record } from "../types";
import { computeStats } from "../utils/stats";
import ItemIcon from "./ItemIcon";

interface ItemsListProps {
  items: Item[];
  records: Record[];
  onOpenItem: (itemId: string) => void;
  onAddItem: () => void;
}

export default function ItemsList({ items, records, onOpenItem, onAddItem }: ItemsListProps) {
  const rows = items.map((item) => dueRow(item, records)).sort((a, b) => b.order - a.order);

  return (
    <div className="min-h-screen bg-cover-yellow pb-28">
      <div className="bg-cover-red px-6 py-8 flex items-center justify-between">
        <h1 className="text-2xl text-card">나의 항목</h1>
        <button onClick={onAddItem} className="text-sm text-card bg-cover-navy rounded-full px-3 py-1.5">
          + 새 항목
        </button>
      </div>

      <div className="px-6 pt-6 space-y-2">
        {items.length === 0 ? (
          <div className="text-center py-16 text-cover-mute text-sm space-y-1">
            <p>아직 만든 항목이 없어요.</p>
            <p>기록하고 싶은 생활 습관을 추가해보세요.</p>
          </div>
        ) : (
          rows.map(({ item, text, isDue }) => (
            <button
              key={item.id}
              onClick={() => onOpenItem(item.id)}
              className="w-full flex items-center gap-3 bg-card rounded-xl px-4 py-3.5 text-left"
            >
              <ItemIcon emoji={item.emoji} />
              <div className="flex-1">
                <p className="text-ink">{item.name}</p>
                <p className={`text-xs ${isDue ? "text-cover-red" : "text-cover-mute"}`}>{text}</p>
              </div>
              <span className="text-cover-mute">›</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// 한 항목의 "지난 날 · 평소 간격" 문구와 순서.
// 평소 간격에 비해 많이 지난 것부터, 그다음 평소 간격을 아직 모르는 것, 기록이 없는 것 순으로 놓는다.
function dueRow(item: Item, records: Record[]) {
  const { daysSinceLast: days, average } = computeStats(records.filter((r) => r.itemId === item.id));
  if (days === null) return { item, text: "아직 기록 없음", isDue: false, order: -2 };

  const since = days <= 0 ? "오늘 했어요" : `${days}일 지남`;
  if (!average) return { item, text: since, isDue: false, order: -1 / (Math.max(days, 0) + 1) };

  return {
    item,
    text: `${since} · 평소 ${Math.max(1, Math.round(average))}일마다`,
    isDue: days >= average,
    order: Math.max(days, 0) / average,
  };
}
