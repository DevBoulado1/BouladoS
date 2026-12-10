"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "./Icons";

/** Aviso discreto (role=status) disparado por toast() em lib/clipboard. */
export function Toast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onToast = (event: Event) => {
      setMessage((event as CustomEvent<string>).detail);
      setVisible(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setVisible(false), 3600);
    };
    window.addEventListener("bs:toast", onToast);
    return () => {
      window.removeEventListener("bs:toast", onToast);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="toast" data-visible={visible} role="status" aria-live="polite">
      {message && (
        <>
          <CheckIcon size={18} />
          <span>{message}</span>
        </>
      )}
    </div>
  );
}
