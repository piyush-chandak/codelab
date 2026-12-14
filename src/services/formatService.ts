import { LanguageMode, WebTab } from '../types/project';

export async function formatCode(
  code: string,
  language: LanguageMode,
  activeWebTab?: WebTab,
): Promise<string> {
  if (language === 'json') {
    const parsed = JSON.parse(code);
    return JSON.stringify(parsed, null, 2);
  }

  const effectiveLang = language === 'web' ? (activeWebTab ?? 'javascript') : language;

  if (effectiveLang === 'python' || effectiveLang === 'sql') {
    return code;
  }

  const prettier = await import('prettier/standalone');

  if (effectiveLang === 'javascript' || effectiveLang === 'typescript') {
    const [babelPlugin, estreePlugin, tsPlugin] = await Promise.all([
      import('prettier/plugins/babel'),
      import('prettier/plugins/estree'),
      import('prettier/plugins/typescript'),
    ]);
    return prettier.format(code, {
      parser: effectiveLang === 'typescript' ? 'typescript' : 'babel',
      plugins: [babelPlugin.default, estreePlugin.default, tsPlugin.default],
      semi: true,
      singleQuote: true,
      tabWidth: 2,
    });
  }

  if (effectiveLang === 'html') {
    const htmlPlugin = await import('prettier/plugins/html');
    return prettier.format(code, {
      parser: 'html',
      plugins: [htmlPlugin.default],
      tabWidth: 2,
    });
  }

  if (effectiveLang === 'css') {
    const postcssPlugin = await import('prettier/plugins/postcss');
    return prettier.format(code, {
      parser: 'css',
      plugins: [postcssPlugin.default],
      tabWidth: 2,
    });
  }

  if (effectiveLang === 'markdown') {
    const mdPlugin = await import('prettier/plugins/markdown');
    return prettier.format(code, {
      parser: 'markdown',
      plugins: [mdPlugin.default],
      tabWidth: 2,
    });
  }

  return code;
}
