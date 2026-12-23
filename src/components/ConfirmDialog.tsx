interface ConfirmDialogProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// 지우기 전에 한 번 묻는 창. 바깥을 눌러도 취소된다
export default function ConfirmDialog({ title, message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-6" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-xs rounded-xl bg-card p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-lg text-ink">{title}</p>
        <p className="mt-2 text-sm text-cover-mute">{message}</p>
        <div className="mt-6 flex gap-2">
          <button autoFocus onClick={onCancel} className="flex-1 rounded-xl bg-cover-soft py-3 text-ink">
            취소
          </button>
          <button onClick={onConfirm} className="flex-1 rounded-xl bg-cover-red py-3 text-card">
            지우기
          </button>
        </div>
      </div>
    </div>
  );
}
