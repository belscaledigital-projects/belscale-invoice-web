const fs = require('fs');
const htmlPath = 'index.html';
const insertPath = 'scratch/api-integrations-view.html';

let html = fs.readFileSync(htmlPath, 'utf8');
const insertHtml = fs.readFileSync(insertPath, 'utf8');

const targetStr = `      </div>\r\n    </main>`;
if (html.includes(targetStr)) {
  html = html.replace(targetStr, `${insertHtml}\n      </div>\n    </main>`);
  fs.writeFileSync(htmlPath, html);
  console.log('Successfully inserted API Integrations view!');
} else {
  const fallbackStr = `      </div>\n    </main>`;
  if (html.includes(fallbackStr)) {
    html = html.replace(fallbackStr, `${insertHtml}\n      </div>\n    </main>`);
    fs.writeFileSync(htmlPath, html);
    console.log('Successfully inserted API Integrations view! (fallback)');
  } else {
    console.log('Target string not found in index.html');
  }
}
