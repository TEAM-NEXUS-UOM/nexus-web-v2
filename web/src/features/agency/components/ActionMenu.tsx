import { useState } from "react";

export type RowAction = {
  label: string;
  onClick: () => void;
  danger?: boolean;
};

type Props = { actions: RowAction[]; isSaving: boolean };

function ActionMenu({ actions, isSaving }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  if (actions.length === 0) return <span className="text-ink-3">–</span>;

  return (
    <div className="relative inline-block">
      <button
        type="button"
        disabled={isSaving}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer rounded-full border border-line-strong bg-surface px-3 py-1 text-xs font-semibold text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Saving…" : "Update ▾"}
      </button>

      {isOpen && (
        <>
          {/* invisible layer: clicking outside closes the menu */}
          <div
            className="fixed inset-0 z-20"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute left-0 z-30 mt-2 w-40 rounded-2xl border border-line bg-surface p-1.5 shadow-lg md:left-auto md:right-0">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  action.onClick();
                }}
                className={`block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-sm hover:bg-subtle ${
                  action.danger ? "text-bad" : "text-ink"
                }`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ActionMenu;
