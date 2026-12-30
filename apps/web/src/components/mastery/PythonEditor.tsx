'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { OnMount } from '@monaco-editor/react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…
    </div>
  ),
});

/** Plain Python editor for lesson experiments and practice (paste allowed: these are not assessments). */
export function PythonEditor({
  value,
  onChange,
  height = 320,
  readOnly = false,
  onMount,
}: {
  value: string;
  onChange: (value: string) => void;
  height?: number | string;
  readOnly?: boolean;
  onMount?: OnMount;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0A0F14]">
      <MonacoEditor
        height={height}
        language="python"
        theme="dsa-monster"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        onMount={onMount}
        loading={
          <div className="flex h-full items-center justify-center text-sm text-muted">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading editor…
          </div>
        }
        options={{
          readOnly,
          fontSize: 14,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          padding: { top: 12, bottom: 12 },
          lineNumbersMinChars: 3,
          tabSize: 4,
          automaticLayout: true,
          wordWrap: 'on',
          scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
        }}
      />
    </div>
  );
}
