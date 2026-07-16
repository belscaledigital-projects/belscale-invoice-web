const fs = require('fs');
const jsPath = 'app.js';
let jsCode = fs.readFileSync(jsPath, 'utf8');

const secureGenFn = `function createSecureApiKey() {
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      const array = new Uint8Array(32);
      window.crypto.getRandomValues(array);
      return 'nn_live_' + Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
    console.warn("window.crypto not available");
  }
  
  // Fallback for non-secure contexts
  let key = 'nn_live_';
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < 48; i++) {
    key += chars[Math.floor(Math.random() * chars.length)];
  }
  return key;
}`;

// Insert the new function before renderApiIntegrations
jsCode = jsCode.replace('function renderApiIntegrations() {', secureGenFn + '\n\nfunction renderApiIntegrations() {');

// Replace the two occurrences of key generation
const oldGen = `const newKey = 'nn_live_' + Array.from(crypto.getRandomValues(new Uint8Array(24)))\n      .map(b => b.toString(16).padStart(2, '0')).join('');`;

jsCode = jsCode.replace(oldGen, `const newKey = createSecureApiKey();`);
jsCode = jsCode.replace(oldGen, `const newKey = createSecureApiKey();`);

fs.writeFileSync(jsPath, jsCode);
console.log('App.js patched successfully for secure API key generation!');
