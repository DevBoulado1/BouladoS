"use client";

import { useLang } from "./LangProvider";

export function SkipLink() {
  const { t } = useLang();
  return (
    <a href="#work" className="skip-link">
      {t.meta.skip}
    </a>
  );
}
