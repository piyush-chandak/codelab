import React, { useEffect, useRef } from 'react';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import {
  crosshairCursor,
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  rectangularSelection,
} from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  toggleComment,
} from '@codemirror/commands';
import {
  bracketMatching,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { oneDark } from '@codemirror/theme-one-dark';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import {
  javascript,
  javascriptLanguage,
  typescriptLanguage,
} from '@codemirror/lang-javascript';
import { jsMethodCompletionSource } from './completions';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { ThemeMode } from '../../types/project';

export type EditorLanguage =
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'json'
  | 'markdown'
  | 'python'
  | 'sql';

interface CodeEditorProps {
  value: string;
  language: EditorLanguage;
  theme: ThemeMode;
  wordWrap: boolean;
  fontSize?: number;
  autocomplete?: boolean;
  onChange: (value: string) => void;
  onRun?: () => void;
  onSave?: () => void;
  onFormat?: () => void;
}

function getLanguageExtension(language: EditorLanguage) {
  switch (language) {
    case 'html':
      return html();
    case 'css':
      return css();
    case 'javascript':
      return [
        javascript({ jsx: true }),
        javascriptLanguage.data.of({ autocomplete: jsMethodCompletionSource }),
      ];
    case 'typescript':
      return [
        javascript({ jsx: true, typescript: true }),
        typescriptLanguage.data.of({ autocomplete: jsMethodCompletionSource }),
      ];
    case 'json':
      return json();
    case 'markdown':
      return markdown();
    case 'python':
      return python();
    case 'sql':
      return sql();
    default:
      return javascript();
  }
}

const lightThemeExtension = EditorView.theme(
  {
    '&': {
      backgroundColor: '#ffffff',
      color: '#1f2328',
    },
    '.cm-gutters': {
      backgroundColor: '#f6f8fa',
      color: '#6e7781',
      borderRight: '1px solid #d0d7de',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#eaeef2',
      color: '#1f2328',
    },
    '.cm-activeLine': {
      backgroundColor: '#f6f8fa88',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: '#ddf4ff !important',
    },
    '.cm-cursor': {
      borderLeftColor: '#0969da',
    },
  },
  { dark: false },
);

const darkThemeOverrides = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0d1117',
    },
    '.cm-gutters': {
      backgroundColor: '#0d1117',
      borderRight: '1px solid #21262d',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#161b22',
    },
    '.cm-activeLine': {
      backgroundColor: '#161b2266',
    },
  },
  { dark: true },
);

function buildAutocompleteExtension(enabled: boolean) {
  return autocompletion({
    activateOnTyping: enabled,
    icons: true,
  });
}

export const CodeEditor: React.FC<CodeEditorProps> = React.memo(
  ({
    value,
    language,
    theme,
    wordWrap,
    fontSize = 13,
    autocomplete = true,
    onChange,
    onRun,
    onSave,
    onFormat,
  }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);

    // CodeMirror Compartments allow reconfiguring editor options in-place
    // without recreating the EditorView or losing undo history/cursor state.
    const languageCompartment = useRef(new Compartment());
    const themeCompartment = useRef(new Compartment());
    const wrapCompartment = useRef(new Compartment());
    const fontSizeCompartment = useRef(new Compartment());
    const autocompleteCompartment = useRef(new Compartment());

    const callbacksRef = useRef({ onChange, onRun, onSave, onFormat });
    callbacksRef.current = { onChange, onRun, onSave, onFormat };

    // Prevents updateListener from firing onChange when syncing external prop changes.
    const isExternalUpdateRef = useRef(false);

    useEffect(() => {
      if (!containerRef.current) return;

      const customShortcuts = Prec.highest(
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              callbacksRef.current.onRun?.();
              return true;
            },
          },
          {
            key: 'Mod-s',
            preventDefault: true,
            run: () => {
              callbacksRef.current.onSave?.();
              return true;
            },
          },
          {
            key: 'Mod-Shift-f',
            preventDefault: true,
            run: () => {
              callbacksRef.current.onFormat?.();
              return true;
            },
          },
          {
            key: 'Mod-/',
            run: toggleComment,
          },
        ]),
      );

      const state = EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          history(),
          foldGutter(),
          drawSelection(),
          dropCursor(),
          EditorState.allowMultipleSelections.of(true),
          indentOnInput(),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          bracketMatching(),
          closeBrackets(),
          autocompleteCompartment.current.of(
            buildAutocompleteExtension(autocomplete),
          ),
          rectangularSelection(),
          crosshairCursor(),
          highlightActiveLine(),
          highlightSelectionMatches(),
          search({ top: true }),
          EditorState.tabSize.of(2),
          customShortcuts,
          keymap.of([
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...searchKeymap,
            ...historyKeymap,
            ...foldKeymap,
            ...completionKeymap,
            indentWithTab,
          ]),
          languageCompartment.current.of(getLanguageExtension(language)),
          themeCompartment.current.of(
            theme === 'dark'
              ? [oneDark, darkThemeOverrides]
              : [lightThemeExtension],
          ),
          wrapCompartment.current.of(wordWrap ? EditorView.lineWrapping : []),
          fontSizeCompartment.current.of(
            EditorView.theme({
              '&': { fontSize: `${fontSize}px` },
              '.cm-scroller': { fontSize: `${fontSize}px` },
            }),
          ),
          EditorView.updateListener.of((update) => {
            if (update.docChanged && !isExternalUpdateRef.current) {
              callbacksRef.current.onChange(update.state.doc.toString());
            }
          }),
        ],
      });

      const view = new EditorView({
        state,
        parent: containerRef.current,
      });

      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // Mount once; dynamic updates handled via compartments below
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const currentDoc = view.state.doc.toString();
      if (currentDoc !== value) {
        isExternalUpdateRef.current = true;
        view.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: value },
        });
        isExternalUpdateRef.current = false;
      }
    }, [value]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: languageCompartment.current.reconfigure(getLanguageExtension(language)),
      });
    }, [language]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: themeCompartment.current.reconfigure(
          theme === 'dark' ? [oneDark, darkThemeOverrides] : [lightThemeExtension],
        ),
      });
    }, [theme]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: wrapCompartment.current.reconfigure(
          wordWrap ? EditorView.lineWrapping : [],
        ),
      });
    }, [wordWrap]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: fontSizeCompartment.current.reconfigure(
          EditorView.theme({
            '&': { fontSize: `${fontSize}px` },
            '.cm-scroller': { fontSize: `${fontSize}px` },
          }),
        ),
      });
    }, [fontSize]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: autocompleteCompartment.current.reconfigure(
          buildAutocompleteExtension(autocomplete),
        ),
      });
    }, [autocomplete]);

    return (
      <div
        ref={containerRef}
        className="h-full w-full overflow-hidden bg-white dark:bg-[#0d1117]"
      />
    );
  },
);

CodeEditor.displayName = 'CodeEditor';
