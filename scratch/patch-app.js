const fs = require('fs');
const jsPath = 'app.js';
let jsCode = fs.readFileSync(jsPath, 'utf8');

// 1. Add to state
jsCode = jsCode.replace(
  '  leads: [],',
  '  leads: [],\n  api_keys: [],'
);

// 2. Add to seedDummyData
jsCode = jsCode.replace(
  '  state.leads = [];',
  '  state.leads = [];\n  state.api_keys = [];'
);

// 3. Add to tables in syncStateToSupabase
jsCode = jsCode.replace(
  "      ['activities', 'activities', mapActivityToDB]\n    ];\n\n    let tablesToSync = tables;",
  "      ['activities', 'activities', mapActivityToDB],\n      ['api_keys', 'api_keys', mapApiKeyToDB]\n    ];\n\n    let tablesToSync = tables;"
);

// 4. Add mappers above syncStateToSupabase
const mappers = `
const mapApiKeyToDB = (k, userId) => ({
  id: k.id,
  user_id: userId,
  name: k.name,
  api_key: k.api_key,
  status: k.status,
  last_used_at: k.last_used_at,
  created_at: k.created_at || new Date().toISOString()
});

const mapApiKeyFromDB = row => ({
  id: row.id,
  name: row.name,
  api_key: row.api_key,
  status: row.status,
  last_used_at: row.last_used_at,
  created_at: row.created_at
});

async function syncStateToSupabase() {`;
jsCode = jsCode.replace('async function syncStateToSupabase() {', mappers);

// 5. Add to tables in pullStateFromSupabase
jsCode = jsCode.replace(
  "      ['transactions', 'transactions', mapTransactionFromDB]\n    ];",
  "      ['transactions', 'transactions', mapTransactionFromDB],\n      ['api_keys', 'api_keys', mapApiKeyFromDB]\n    ];"
);

// 6. Add initApiIntegrationsEvents to DOMContentLoaded
jsCode = jsCode.replace(
  '  initLeadsFilters();\n\n  if (currentUser) {',
  '  initLeadsFilters();\n  initApiIntegrationsEvents();\n\n  if (currentUser) {'
);

// 7. Add to switchView headers
jsCode = jsCode.replace(
  "settings: { title: 'Settings & Agency Configuration', sub: 'Manage details, invoice preferences, prefixes, and notifications.' }\n  };",
  "settings: { title: 'Settings & Agency Configuration', sub: 'Manage details, invoice preferences, prefixes, and notifications.' },\n    'api-integrations': { title: 'API Integrations', sub: 'Manage API keys and developer settings.' }\n  };"
);

// 8. Add to refreshCurrentPane switch
jsCode = jsCode.replace(
  "    case 'settings':\n      renderSettings();\n      break;",
  "    case 'settings':\n      renderSettings();\n      break;\n    case 'api-integrations':\n      renderApiIntegrations();\n      break;"
);

// 9. Append API integrations JS
const apiJsCode = fs.readFileSync('scratch/api-js.js', 'utf8');
jsCode = jsCode.replace(
  "document.addEventListener('DOMContentLoaded', () => {",
  `${apiJsCode}\n\ndocument.addEventListener('DOMContentLoaded', () => {`
);

fs.writeFileSync(jsPath, jsCode);
console.log('App.js patched successfully!');
