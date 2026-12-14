// HTML validation of every pre-rendered page and the PHP message template.
import { HtmlValidate } from 'html-validate';
import { readFileSync } from 'node:fs';

const validator = new HtmlValidate({
  extends: ['html-validate:recommended'],
  rules: {
    // Pre-rendered React markup: attribute style and inline SVG layout are fine here.
    'no-inline-style': 'off',
    'attribute-boolean-style': 'off',
    'attribute-empty-style': 'off',
    'no-trailing-whitespace': 'off',
    // React writes camelCase attribute names; HTML attribute names are case-insensitive.
    'attr-case': 'off',
    'doctype-style': 'off',
    'void-style': 'off',
    'no-redundant-role': 'off',
    'long-title': 'off',
    'prefer-native-element': ['error', { exclude: ['button'] }],
    'require-sri': 'off',
    'no-implicit-button-type': 'error',
  },
});

const files = ['index.html', 'product.html', 'privacy.html', 'terms.html', 'unsubscribe.html', '404.html', 'api/templates/message.html'];
let problems = 0;
for (const file of files) {
  const html = readFileSync(`dist/${file}`, 'utf8');
  const report = await validator.validateString(html, file);
  for (const result of report.results) {
    for (const m of result.messages) {
      problems++;
      console.log(`${file}:${m.line}:${m.column} ${m.ruleId} ${m.message}`);
    }
  }
  console.log(`${report.valid ? 'ok  ' : 'FAIL'} ${file}`);
}
console.log(problems ? `\n${problems} problem(s)` : '\nAll pages valid');
process.exit(problems ? 1 : 0);
