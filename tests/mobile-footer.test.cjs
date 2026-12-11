const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const html = readFileSync(path.join(__dirname, '../temporary-links.html'), 'utf8');

test('the footer links to this repository and includes the license', () => {
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.match(footer, /MIT License/);
  assert.match(footer, /href="https:\/\/github\.com\/ttomohisa\/htmlapps-temporary-links" target="_blank" rel="noopener noreferrer"/);
});
