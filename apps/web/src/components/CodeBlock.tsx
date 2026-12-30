'use client';

import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CodeBlock({
  code,
  language = 'python',
  caption,
  className,
  showLineNumbers = true,
  maxHeight,
}: {
  code: string;
  language?: string;
  caption?: string;
  className?: string;
  showLineNumbers?: boolean;
  maxHeight?: number | string;
}) {
  const [copied, setCopied] = useState(false);
  const lines = (code || '').replace(/\r\n/g, '\n').split('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080C12]', className)}>
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/70" />
          </span>
          <span className="ml-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
            <Terminal className="h-3 w-3" /> {language}
          </span>
        </div>
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted transition hover:bg-white/5 hover:text-frost" aria-label="Copy code">
          {copied ? <Check className="h-3.5 w-3.5 text-lime" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      {caption && <p className="border-b border-white/[0.05] px-4 py-2 text-xs text-muted">{caption}</p>}
      <div className="overflow-auto p-4" style={{ maxHeight }}>
        <pre className="code-block">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                {showLineNumbers && <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-white/20">{i + 1}</span>}
                <span className="whitespace-pre text-[#D7E3EE]">{line || ' '}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
