import type { Item, Record } from "../types";
import { computeStats } from "../utils/stats";
import { ICON_CATEGORIES, DEFAULT_CATEGORY } from "../storage";
import ItemIcon from "./ItemIcon";

interface ItemsListProps {
  items: Item[];
  records: Record[];
  onOpenItem: (itemId: string) => void;
  onAddItem: () => void;
}

// "기타"는 이미 ICON_CATEGORIES에 들어 있다. 또 넣으면 같은 묶음이 두 번 보인다
const CATEGORY_ORDER = ICON_CATEGORIES.map((c) => c.label);

export default function ItemsList({ items, records, onOpenItem, onAddItem }: ItemsListProps) {
  const groups = CATEGORY_ORDER.map((label) => ({
    label,
    items: items.filter((i) => (i.category || DEFAULT_CATEGORY) === label),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-cover-yellow pb-28">
      <div className="bg-cover-red px-6 py-8 flex items-center justify-between">
        <h1 className="text-2xl text-card">나의 항목</h1>
        <button onClick={onAddItem} className="text-sm text-card bg-cover-navy rounded-full px-3 py-1.5">
          + 새 항목
        </button>
      </div>

      <div className="px-6 pt-6 space-y-6">
        {items.length === 0 ? (
          <div className="text-center py-16 text-cover-mute text-sm space-y-1">
            <p>아직 만든 항목이 없어요.</p>
            <p>기록하고 싶은 생활 습관을 추가해보세요.</p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.label} className="space-y-2">
              <h2 className="text-xs text-cover-mute px-1">{group.label}</h2>
              {group.items.map((item) => {
                const itemRecords = records.filter((r) => r.itemId === item.id);
                const stats = computeStats(itemRecords);
                return (
                  <button
                    key={item.id}
                    onClick={() => onOpenItem(item.id)}
                    className="w-full flex items-center gap-3 bg-card rounded-xl px-4 py-3.5 text-left"
                  >
                    <ItemIcon emoji={item.emoji} />
                    <div className="flex-1">
                      <p className="text-ink">{item.name}</p>
                      <p className="text-xs text-cover-mute">
                        {stats.count === 0
                          ? "아직 기록 없음"
                          : `총 ${stats.count}회${stats.average !== null ? ` · 평균 ${stats.average}일` : ""}`}
                      </p>
                    </div>
                    <span className="text-cover-mute">›</span>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
