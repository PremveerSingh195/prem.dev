"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback noop if clipboard permissions fail
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${email}`}
      className="tactile-btn inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 font-mono text-xs font-medium text-foreground select-none"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
          <span>copied</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>copy email</span>
        </>
      )}
    </button>
  );
}
