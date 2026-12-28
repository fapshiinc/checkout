"use client";

import { useTranslations } from "@/lib/translations";

/** "Filled in from your last payment on this device. Not you? Clear" */
export function SavedDetailsNote({ onClear }: { onClear: () => void }) {
  const t = useTranslations("merchantCheckout");
  return (
    <p className="text-sm text-ink-soft">
      {t("savedFilled")}{" "}
      <button
        type="button"
        onClick={onClear}
        className="cursor-pointer font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
      >
        {t("savedClear")}
      </button>
    </p>
  );
}

/** "Remember my details on this device" checkbox, shown above Pay. */
export function RememberCheckbox({
  checked,
  onChange,
  hint,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint: string;
}) {
  const t = useTranslations("merchantCheckout");
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-ink"
      />
      <span>
        <span className="font-medium">{t("rememberLabel")}</span>
        <span className="block text-[13px] text-ink-soft">{hint}</span>
      </span>
    </label>
  );
}
