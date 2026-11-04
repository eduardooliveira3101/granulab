import { useEffect, useState } from "react";
import type { Cohesion } from "./lib/granulometry";
import { SIEVES } from "./lib/sieves";

export interface Draft {
  total: string;
  partial: string;
  retained: string[];
  cohesion: Cohesion;
}

export const emptyDraft = (): Draft => ({
  total: "",
  partial: "",
  retained: SIEVES.map(() => ""),
  cohesion: "unknown",
});

const KEY = "granulab:draft:v2";

function load(): Draft {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyDraft();
    const d = JSON.parse(raw) as Partial<Draft>;
    const base = emptyDraft();
    return {
      total: typeof d.total === "string" ? d.total : "",
      partial: typeof d.partial === "string" ? d.partial : "",
      retained: base.retained.map((_, i) => (typeof d.retained?.[i] === "string" ? d.retained[i] : "")),
      cohesion: d.cohesion === "yes" || d.cohesion === "no" ? d.cohesion : "unknown",
    };
  } catch {
    return emptyDraft();
  }
}

/** Mantém o preenchimento no navegador, para não perder dados ao recarregar a página. */
export function useDraft() {
  const [draft, setDraft] = useState<Draft>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
  }, [draft]);
  return [draft, setDraft] as const;
}
