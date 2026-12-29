import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url));
const forbidden = new Set(['only', 'skip', 'todo', 'skipIf', 'runIf']);
let findings = 0;

function check(file) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );
  function visit(node) {
    if (ts.isCallExpression(node)) {
      const modifiers = [];
      let expression = node.expression;
      while (
        ts.isPropertyAccessExpression(expression) ||
        ts.isCallExpression(expression) ||
        ts.isElementAccessExpression(expression)
      ) {
        if (ts.isPropertyAccessExpression(expression)) modifiers.push(expression.name.text);
        if (
          ts.isElementAccessExpression(expression) &&
          ts.isStringLiteral(expression.argumentExpression)
        ) {
          modifiers.push(expression.argumentExpression.text);
        }
        expression = expression.expression;
      }
      if (
        ts.isIdentifier(expression) &&
        ['describe', 'it', 'test'].includes(expression.text) &&
        modifiers.some((modifier) => forbidden.has(modifier))
      ) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        console.error(
          `${path.relative(sourceRoot, file)}:${line + 1}: focused or disabled Vitest tests are forbidden`
        );
        findings++;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

function scan(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) scan(file);
    else if (/\.(spec|test)\.ts$/.test(entry.name)) check(file);
  }
}

scan(sourceRoot);
console.log(`Vitest test policy: ${findings} focused or disabled test declarations`);
if (findings) process.exitCode = 1;
