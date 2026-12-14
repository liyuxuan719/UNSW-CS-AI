import { EditorState } from '@codemirror/state';
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  lineNumbers,
  keymap,
} from '@codemirror/view';
import { history, defaultKeymap, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  indentOnInput,
  indentUnit,
  bracketMatching,
  syntaxHighlighting,
  HighlightStyle,
} from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { search, searchKeymap } from '@codemirror/search';
import { cppLanguage } from '@codemirror/lang-cpp';
import { pythonLanguage } from '@codemirror/lang-python';
import { tags } from '@lezer/highlight';

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.processingInstruction], color: '#ffc46a' },
  { tag: [tags.string, tags.character], color: '#a4e5be' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#88d9fa' },
  { tag: [tags.typeName, tags.propertyName, tags.namespace], color: '#84dfc7' },
  { tag: [tags.number, tags.null, tags.bool, tags.escape], color: '#ffae9e' },
  { tag: [tags.operator, tags.meta], color: '#bdbdff' },
  { tag: tags.comment, color: '#96b7b4', fontStyle: 'italic' },
]);

const appearance = EditorView.theme(
  {
    '&': {
      height: '100%',
      width: '100%',
      minWidth: '0',
      overflow: 'hidden',
      backgroundColor: '#112c2e',
      color: '#e7f5f3',
      colorScheme: 'dark',
    },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      fontFamily: 'ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace',
      fontSize: '14px',
      lineHeight: '1.75',
      fontVariantLigatures: 'none',
      overflow: 'auto',
      scrollbarColor: '#416560 #112c2e',
    },
    '.cm-content': { padding: '14px 0 36px', caretColor: '#9bf8da' },
    '.cm-line': { padding: '0 18px 0 14px' },
    '.cm-content ::selection, .cm-content::selection': { backgroundColor: '#376863' },
    '.cm-activeLine': { backgroundColor: '#193839' },
    '&.cm-focused .cm-activeLine': { backgroundColor: '#1b403f' },
    '.cm-gutters': {
      color: '#85a7a5',
      backgroundColor: '#112c2e',
      borderRight: '1px solid #264648',
      userSelect: 'none',
    },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '3.25em', padding: '0 10px' },
    '.cm-activeLineGutter': { color: '#b3f0da', backgroundColor: '#193839' },
    '&.cm-focused .cm-matchingBracket': { color: '#b3f0da', backgroundColor: '#326052' },
    '&.cm-focused .cm-nonmatchingBracket': { color: '#ffaf9f', textDecoration: 'underline' },
    '.cm-searchMatch': { backgroundColor: '#715232', outline: '1px solid #e5b86f' },
    '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: '#96632b' },
    '.cm-panels': {
      fontSize: '13px',
      backgroundColor: '#183738',
      color: '#def5f0',
      maxHeight: '60%',
      overflow: 'auto',
      flexShrink: '0',
    },

    '.cm-panel.cm-search': {
      lineHeight: '1.5',
      padding: '8px 24px 8px 10px',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '6px',
    },
    '.cm-panel.cm-search > *': { margin: 0 },
    '.cm-panel.cm-search br': { flexBasis: '100%', height: 0 },
    '.cm-panel.cm-search input::placeholder': { opacity: 1, color: '#a8c5bf' },
    '.cm-panel.cm-search input[type=checkbox]': { verticalAlign: 'middle', marginRight: '3px' },
    '.cm-panel.cm-search .cm-button': {
      margin: 0,
      lineHeight: '1.5',
      border: '1px solid #527b74',
      borderRadius: '5px',
      background: '#285149',
      color: '#effbf8',
      fontSize: '13px',
      textTransform: 'none',
      padding: '3px 7px',
    },
    '.cm-search .cm-button:hover': { background: '#346659' },
    '.cm-panel.cm-search .cm-textfield': {
      margin: 0,
      lineHeight: '1.45',
      width: 'min(45%, 170px)',
      fontSize: '14px',
      backgroundColor: '#112c2e',
      color: '#e7f5f3',
      border: '1px solid #58867e',
      padding: '3px 7px',
      borderRadius: '5px',
      maxWidth: '100%',
    },
    '.cm-panel.cm-search label': { whiteSpace: 'nowrap', margin: 0, fontSize: '12px' },
    '.cm-search button[name="close"]': { fontSize: '20px', color: '#def5f0', padding: '2px 5px' },
    '@media (max-width: 720px)': {
      '.cm-scroller, .cm-panel.cm-search .cm-textfield': { fontSize: '16px' },
      '.cm-lineNumbers .cm-gutterElement': { minWidth: '2.25em', fontSize: '13px', padding: '0 7px' },
      '.cm-line': { paddingLeft: '9px' },
      '.cm-panel.cm-search .cm-button': { padding: '3px 5px' },
      '.cm-panel.cm-search .cm-textfield': { width: '37%' },
    },
  },
  { dark: true },
);

const phrases = EditorState.phrases.of({
  Find: '查找',
  Replace: '替换为',
  next: '下一个',
  previous: '上一个',
  all: '全选',
  'match case': '区分大小写',
  regexp: '正则表达式',
  'by word': '全词匹配',
  replace: '替换',
  'replace all': '全部替换',
  close: '关闭',
  'Go to line': '跳到行',
  go: '跳转',
  'current match': '当前匹配项',
  'on line': '所在行',
  'replaced match on line $': '已替换第 $ 行的匹配项',
  'replaced $ matches': '已替换 $ 处',
});

window.createStudyEditor = function createStudyEditor(element, { language, code, onChange, onRun }) {
  const label = language === 'py' ? 'Python' : 'C';
  const run = () => {
    onRun?.();
    return true;
  };
  const view = new EditorView({
    parent: element,
    doc: code,
    extensions: [
      appearance,
      phrases,
      lineNumbers(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      EditorView.contentAttributes.of({
        'aria-label': label + ' 代码编辑器',
        'aria-description': 'Tab 缩进，按 Esc 再按 Tab 可以离开编辑器。按 Ctrl 或 Command 加回车运行。',
        autocapitalize: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
      }),
      language === 'py' ? pythonLanguage : cppLanguage,
      syntaxHighlighting(colors),
      indentUnit.of('    '),
      EditorState.tabSize.of(4),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      history(),
      search({ top: true }),
      keymap.of([
        { key: 'Ctrl-Enter', run },
        { key: 'Meta-Enter', run },
        indentWithTab,
        ...closeBracketsKeymap,
        ...searchKeymap,
        ...historyKeymap,
        ...defaultKeymap,
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) onChange?.(update.state.doc.toString());
      }),
    ],
  });
  return {
    getValue() {
      return view.state.doc.toString();
    },
    setValue(text) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: text },
        selection: { anchor: 0 },
        scrollIntoView: true,
      });
    },
    focus() {
      view.focus();
    },
    goToLine(number) {
      const row = Math.max(1, Math.min(view.state.doc.lines, Math.trunc(number) || 1));
      const { from } = view.state.doc.line(row);
      view.dispatch({
        selection: { anchor: from },
        effects: EditorView.scrollIntoView(from, { y: 'center', x: 'start', xMargin: 2 }),
      });
      view.focus();
    },
    destroy() {
      view.destroy();
    },
  };
};
