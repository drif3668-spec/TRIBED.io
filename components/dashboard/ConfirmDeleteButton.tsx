"use client";

export function ConfirmDeleteButton({ label = "حذف" }: { label?: string }) {
  return (
    <button
      className="rounded-lg border border-danger/30 px-3 py-1.5 text-danger transition hover:bg-danger/10"
      onClick={(event) => {
        if (!window.confirm("هل أنت متأكد من الحذف؟ لا يمكن التراجع عن هذه العملية.")) {
          event.preventDefault();
        }
      }}
    >
      {label}
    </button>
  );
}
