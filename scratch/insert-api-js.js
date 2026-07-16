const fs = require('fs');
const jsPath = 'app.js';
const insertPath = 'scratch/api-js.js';

let jsCode = fs.readFileSync(jsPath, 'utf8');
const insertCode = fs.readFileSync(insertPath, 'utf8');

const targetStr = `document.addEventListener('DOMContentLoaded', () => {`;
if (jsCode.includes(targetStr)) {
  jsCode = jsCode.replace(targetStr, `${insertCode}\n\n${targetStr}`);
  fs.writeFileSync(jsPath, jsCode);
  console.log('Successfully inserted API JS logic!');
} else {
  console.log('Target string not found in app.js');
}
