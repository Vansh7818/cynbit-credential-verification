"use client";

import { useState } from "react";
import { Copy, Check, Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CertificateActions({ shareUrl }: { shareUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="no-print flex flex-wrap gap-2.5">
      <Button variant="outline" size="sm" onClick={() => void handleCopy()}>
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Link Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy Verification Link
          </>
        )}
      </Button>
      <Button variant="secondary" size="sm" onClick={() => window.print()}>
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        Print Receipt
      </Button>
    </div>
  );
}
