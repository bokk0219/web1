import { useState } from "react";
import { DEFAULT_CATEGORY, ICON_CATEGORIES } from "../storage";
import ItemIcon from "./ItemIcon";

const ALL_EMOJIS = ICON_CATEGORIES.flatMap((c) => c.emojis);

interface AddItemModalProps {
  onClose: () => void;
  onCreate: (item: {
    name: string;
    emoji: string;
    category: string;
    trackPrice: boolean;
    trackQuantity: boolean;
    reasonOptions: string[];
  }) => void;
}

export default function AddItemModal({ onClose, onCreate }: AddItemModalProps) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(ALL_EMOJIS[0]);
  const [trackPrice, setTrackPrice] = useState(false);
  const [trackQuantity, setTrackQuantity] = useState(false);
  const [reasonText, setReasonText] = useState("");

  const canSubmit = name.trim().length > 0;

  function handleSubmit() {
    if (!canSubmit) return;
    const reasonOptions = reasonText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    // 화면에서는 분류를 쓰지 않지만, 저장 구조를 지키려고 아이콘에 맞는 분류를 그대로 적어 둔다
    const category = ICON_CATEGORIES.find((c) => c.emojis.includes(emoji))?.label ?? DEFAULT_CATEGORY;
    onCreate({ name: name.trim(), emoji, category, trackPrice, trackQuantity, reasonOptions });
  }

  return (
    <div className="fixed inset-0 bg-ink/40 flex items-end sm:items-center justify-center z-50">
      <div className="bg-cover-yellow w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-ink">새 항목 만들기</h2>
          <button onClick={onClose} className="text-cover-mute text-sm">닫기</button>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-ink">이름</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 침구 교체"
            className="w-full bg-card border border-cover-line rounded-xl px-4 py-3 text-ink placeholder:text-cover-mute/70 outline-none focus:border-cover-navy"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm text-ink">아이콘</label>
          <div className="grid grid-cols-7 gap-2">
            {ALL_EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`flex justify-center rounded-lg py-1.5 transition-colors ${
                  emoji === e ? "bg-cover-navy text-card" : "bg-card hover:bg-cover-soft"
                }`}
                aria-label={e}
              >
                <ItemIcon emoji={e} />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm text-ink">기록할 때 추가로 남길 정보 (선택)</label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={trackPrice} onChange={(e) => setTrackPrice(e.target.checked)} />
            가격
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={trackQuantity} onChange={(e) => setTrackQuantity(e.target.checked)} />
            수량
          </label>
          <div className="space-y-1">
            <label className="text-sm text-ink">이유 선택지 (쉼표로 구분, 예: 냄새, 오염, 계절)</label>
            <input
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="안 적어도 돼요"
              className="w-full bg-card border border-cover-line rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-cover-mute/70 outline-none focus:border-cover-navy"
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="w-full bg-cover-navy disabled:bg-cover-navy/40 text-card rounded-full py-3.5 mt-2"
        >
          항목 만들기
        </button>
      </div>
    </div>
  );
}
