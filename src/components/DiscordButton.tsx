"use client";

import { links } from "@/content/links";
import { copyText, toast } from "@/lib/clipboard";
import { DiscordIcon } from "./Icons";
import { useLang } from "./LangProvider";

type Props = { label?: string; className?: string; size?: "md" | "lg" };

/**
 * CTA principal: o Discord não tem link direto de DM por usuário,
 * então o botão copia "Boulado" e avisa como adicionar (specs/site.md §9).
 */
export function DiscordButton({ label, className = "", size = "md" }: Props) {
  const { t } = useLang();
  const onClick = async () => {
    const ok = await copyText(links.discordUser);
    toast(ok ? t.discord.copied : t.discord.copyFailed);
  };
  return (
    <button type="button" className={`btn btn-primary ${size === "lg" ? "btn-lg" : ""} ${className}`} onClick={onClick} data-magnetic>
      <DiscordIcon size={18} />
      <span>{label ?? t.discord.cta}</span>
    </button>
  );
}
