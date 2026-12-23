import { useState, type ReactNode } from "react";
import type { Item, Record } from "../types";
import { computeStats, formatDateKorean, relativeLabel } from "../utils/stats";
import ItemIcon from "./ItemIcon";
import ConfirmDialog from "./ConfirmDialog";

interface ItemDetailProps {
  item: Item;
  records: Record[];
  onBack: () => void;
  onAddRecord: () => void;
  onDeleteRecord: (recordId: string) => void;
  onDeleteItem: () => void;
}

// 간격 변화 그래프: 최근 10번까지, 가장 긴 막대가 64px
const CHART_BARS = 10;
const CHART_HEIGHT = 64;

export default function ItemDetail({
  item,
  records,
  onBack,
  onAddRecord,
  onDeleteRecord,
  onDeleteItem,
}: ItemDetailProps) {
  // 지우기 전에 확인할 대상: 기록 하나 또는 항목 전체
  const [deleting, setDeleting] = useState<Record | "item" | null>(null);
  const stats = computeStats(records);
  const sortedDesc = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const chartIntervals = stats.intervals.slice(-CHART_BARS);
  const maxInterval = Math.max(1, ...chartIntervals);

  return (
    <div className="min-h-screen bg-cover-yellow pb-28">
      <div className="bg-cover-red px-6 py-8 flex items-center gap-3">
        <button onClick={onBack} className="text-card text-lg">‹</button>
        <h1 className="text-xl text-card flex items-center gap-2">
          <ItemIcon emoji={item.emoji} size={20} />
          <span>{item.name}</span>
        </h1>
      </div>

      <div className="px-6 pt-6">
        <div className="bg-card rounded-2xl p-5 space-y-4">
          <p className="text-lg text-ink">총 {stats.count}회 기록</p>
          {stats.count === 0 ? (
            <p className="text-sm text-cover-mute">아직 패턴을 발견하기엔 기록이 부족해요. 하나 더 기록해볼까요?</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <StatBox label="평균 간격" value={stats.average !== null ? `${stats.average}일` : "-"} />
              <StatBox label="최근 간격" value={stats.latest !== null ? `${stats.latest}일` : "-"} />
              <StatBox label="가장 짧은 간격" value={stats.shortest !== null ? `${stats.shortest}일` : "-"} />
              <StatBox label="가장 긴 간격" value={stats.longest !== null ? `${stats.longest}일` : "-"} />
            </div>
          )}
          {stats.daysSinceLast !== null && (
            <p className="text-xs text-cover-mute">
              {stats.daysSinceLast === 0 ? "오늘 기록했어요." : `마지막 기록으로부터 ${stats.daysSinceLast}일 지났어요.`}
            </p>
          )}
        </div>

        {stats.intervals.length > 1 && (
          <div className="bg-card rounded-2xl p-5 mt-3">
            <div className="mb-3 flex items-baseline justify-between text-xs text-cover-mute">
              <p>간격 변화 (일)</p>
              <p>오른쪽이 최근</p>
            </div>
            <div className="flex items-end gap-1.5">
              {chartIntervals.map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs leading-none text-ink tabular-nums">{v}</span>
                  <div
                    className="w-full max-w-12 bg-cover-navy rounded-t-sm"
                    style={{ height: Math.max(4, (v / maxInterval) * CHART_HEIGHT) }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={onAddRecord}
          className="w-full bg-cover-navy text-card rounded-2xl py-3.5 mt-5"
        >
          ＋ 이 항목 기록하기
        </button>

        <div className="mt-8">
          <h2 className="text-sm text-ink mb-3">기록 목록</h2>
          {sortedDesc.length === 0 ? (
            <p className="text-sm text-cover-mute">아직 기록이 없어요.</p>
          ) : (
            <ul className="space-y-2">
              {sortedDesc.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center gap-3 bg-card rounded-xl px-4 py-3"
                >
                  <div className="flex-1">
                    <p className="text-ink text-sm">{formatDateKorean(r.date)}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {r.reason && <Tag>{r.reason}</Tag>}
                      {r.price !== undefined && <Tag>{r.price.toLocaleString()}원</Tag>}
                      {r.quantity !== undefined && <Tag>{r.quantity}개</Tag>}
                      {r.memo && <span className="text-xs text-cover-mute">{r.memo}</span>}
                    </div>
                  </div>
                  <span className="text-xs text-cover-mute">{relativeLabel(r.date)}</span>
                  <button
                    onClick={() => setDeleting(r)}
                    className="text-cover-mute hover:text-ink text-xs px-1"
                  >
                    삭제
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button onClick={() => setDeleting("item")} className="w-full text-center text-xs text-cover-mute mt-10 py-2">
          이 항목 삭제하기
        </button>
      </div>

      {deleting === "item" && (
        <ConfirmDialog
          title="이 항목을 지울까요?"
          message={
            stats.count > 0
              ? `기록 ${stats.count}개도 함께 지워지고, 되돌릴 수 없어요.`
              : "되돌릴 수 없어요."
          }
          onConfirm={onDeleteItem}
          onCancel={() => setDeleting(null)}
        />
      )}
      {deleting && deleting !== "item" && (
        <ConfirmDialog
          title="이 기록을 지울까요?"
          message={`${formatDateKorean(deleting.date)} 기록이에요. 되돌릴 수 없어요.`}
          onConfirm={() => {
            onDeleteRecord(deleting.id);
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-cover-soft rounded-xl px-3 py-2.5">
      <p className="text-cover-mute text-xs">{label}</p>
      <p className="text-lg text-ink">{value}</p>
    </div>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return <span className="text-xs text-ink bg-cover-soft rounded-full px-2 py-0.5">{children}</span>;
}
