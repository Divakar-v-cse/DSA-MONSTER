'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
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

export type Integrity = { pastesBlocked: number; bulkInsertions: number; focusLost: number; elapsedMs: number };
export type AssessmentEditorHandle = { getIntegrity: () => Integrity };
export type BlockReason = 'paste' | 'drop' | 'bulk' | 'copy';

type Props = {
  language: string;
  value: string;
  onChange: (value: string) => void;
  onBlocked?: (reason: BlockReason) => void;
  height?: number | string;
};

/**
 * Focused assessment editor.
 * - Blocks paste, cut, copy, drag-and-drop and the context menu inside the editor only.
 * - Detects suspicious bulk insertion and immediately undoes it.
 * - Keeps normal typing, selection, autocomplete and auto-indentation working.
 * Paste blocking at the editor level cannot stop a determined student from reading
 * code elsewhere and retyping it, which is why submissions are still validated on the server.
 */
export const AssessmentEditor = forwardRef<AssessmentEditorHandle, Props>(function AssessmentEditor(
  { language, value, onChange, onBlocked, height = 440 },
  ref,
) {
  const integrity = useRef({ pastesBlocked: 0, bulkInsertions: 0, focusLost: 0, startedAt: Date.now() });
  const domRef = useRef<HTMLElement | null>(null);
  const blockedRef = useRef(onBlocked);
  blockedRef.current = onBlocked;
  const undoing = useRef(false);

  useImperativeHandle(
    ref,
    () => ({
      getIntegrity: () => ({ ...integrity.current, elapsedMs: Date.now() - integrity.current.startedAt }),
    }),
    [],
  );

  const block = (reason: BlockReason, countAsPaste = false) => {
    if (countAsPaste) integrity.current.pastesBlocked += 1;
    blockedRef.current?.(reason);
  };

  // Document-level capture listeners run before Monaco receives the event.
  // They act only when the event target is inside this assessment editor,
  // so copying explanations elsewhere on the page keeps working.
  useEffect(() => {
    const inside = (target: EventTarget | null) => {
      const dom = domRef.current;
      if (!dom || !target || !(target instanceof Node)) return false;
      return dom === target || dom.contains(target);
    };
    const onPaste = (e: ClipboardEvent) => {
      if (!inside(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      block('paste', true);
    };
    const onDrop = (e: DragEvent) => {
      if (!inside(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      integrity.current.bulkInsertions += 1;
      block('drop');
    };
    const onCopyCut = (e: ClipboardEvent) => {
      if (!inside(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      block('copy');
    };
    const onContext = (e: MouseEvent) => {
      if (!inside(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener('paste', onPaste, true);
    document.addEventListener('drop', onDrop, true);
    document.addEventListener('dragover', onDrop, true);
    document.addEventListener('copy', onCopyCut, true);
    document.addEventListener('cut', onCopyCut, true);
    document.addEventListener('contextmenu', onContext, true);
    return () => {
      document.removeEventListener('paste', onPaste, true);
      document.removeEventListener('drop', onDrop, true);
      document.removeEventListener('dragover', onDrop, true);
      document.removeEventListener('copy', onCopyCut, true);
      document.removeEventListener('cut', onCopyCut, true);
      document.removeEventListener('contextmenu', onContext, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMount: OnMount = (editor, monaco) => {
    integrity.current.startedAt = Date.now();
    domRef.current = editor.getDomNode();

    // Keyboard paste (Ctrl/Cmd+V) is intercepted before Monaco inserts anything.
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyV, () => block('paste', true));
    editor.addCommand(monaco.KeyMod.Shift | monaco.KeyCode.Insert, () => block('paste', true));

    const changeSub = editor.onDidChangeModelContent((e) => {
      if (undoing.current) return;
      for (const change of e.changes) {
        const inserted = change.text || '';
        const removed = change.rangeLength || 0;
        const insertedLines = inserted.split('\n').length;
        // A single edit that replaces almost nothing but inserts a large block looks like a paste.
        if (removed < 2 && (inserted.length > 60 || insertedLines > 3)) {
          integrity.current.bulkInsertions += 1;
          undoing.current = true;
          editor.trigger('assessment-guard', 'undo', null);
          window.setTimeout(() => {
            undoing.current = false;
          }, 0);
          block('bulk');
          break;
        }
      }
    });

    const blurSub = editor.onDidBlurEditorText(() => {
      integrity.current.focusLost += 1;
    });

    editor.onDidDispose(() => {
      changeSub.dispose();
      blurSub.dispose();
    });
  };

  return (
    <div className="monaco-shell relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080C12]" style={{ height }}>
      <MonacoEditor
        height="100%"
        language={language}
        theme="dsa-monster"
        value={value}
        onChange={(v) => onChange(v ?? '')}
        beforeMount={(monaco) => {
          monaco.editor.defineTheme('dsa-monster', {
            base: 'vs-dark',
            inherit: true,
            rules: [
              { token: 'comment', foreground: '5B6B7C', fontStyle: 'italic' },
              { token: 'keyword', foreground: 'C084FC' },
              { token: 'string', foreground: 'B44CFF' },
              { token: 'number', foreground: '3D8BFF' },
              { token: 'type', foreground: '7DD3FC' },
            ],
            colors: {
              'editor.background': '#080C12', 'editor.foreground': '#D7E3EE', 'editorLineNumber.foreground': '#2E3B4A',
              'editorLineNumber.activeForeground': '#8A97A8', 'editor.selectionBackground': '#3D8BFF33', 'editor.lineHighlightBackground': '#FFFFFF06',
              'editorCursor.foreground': '#B44CFF', 'editorIndentGuide.background1': '#FFFFFF0D', 'scrollbarSlider.background': '#FFFFFF14',
            },
          });
        }}
        onMount={handleMount}
        options={{
          fontSize: 13.5,
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontLigatures: true,
          lineHeight: 22,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 14, bottom: 14 },
          tabSize: 4,
          insertSpaces: true,
          wordWrap: 'on',
          contextmenu: false,
          dragAndDrop: false,
          quickSuggestions: true,
          suggestOnTriggerCharacters: true,
          acceptSuggestionOnEnter: 'on',
          tabCompletion: 'on',
          formatOnPaste: false,
          formatOnType: false,
          autoClosingBrackets: 'languageDefined',
          autoIndent: 'full',
          cursorBlinking: 'smooth',
          smoothScrolling: true,
          renderLineHighlight: 'line',
          scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
        }}
      />
    </div>
  );
});
