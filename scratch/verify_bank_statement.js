const fs = require('fs');
const vm = require('vm');
const path = require('path');

console.log('Running Bank Statement Verification Script...');

const appJsPath = path.join('c:', 'Users', 'avmko', 'Downloads', 'digital marketing', 'Antigravity', 'novarae nexus invoice web', 'app.js');
let code = fs.readFileSync(appJsPath, 'utf8').replace('let state = {', 'state = {');

// Mock DOM elements dictionary to inspect values updated by renderStatement()
const domMock = {};
// Store rendered list rows
let renderedRows = [];

const mockElement = (id) => ({
  set textContent(val) {
    domMock[id] = val;
  },
  get textContent() {
    return domMock[id];
  },
  set innerHTML(val) {
    if (id === 'statement-ledger-body') {
      renderedRows = [];
    }
    domMock[id + '_html'] = val;
  },
  get innerHTML() { return domMock[id + '_html'] || ''; },
  addEventListener: () => {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  style: {},
  appendChild: (child) => {
    if (id === 'statement-ledger-body') {
      const val = child.innerHTML;
      const tds = val.match(/<td[^>]*>([\s\S]*?)<\/td>/g) || [];
      if (tds.length === 8) {
        renderedRows.push({
          date: tds[0].replace(/<[^>]*>/g, '').trim(),
          description: tds[1].replace(/<[^>]*>/g, '').trim(),
          type: tds[3].replace(/<[^>]*>/g, '').trim(),
          amount: tds[4].replace(/<[^>]*>/g, '').trim(),
          runningBalance: tds[6].replace(/<[^>]*>/g, '').trim()
        });
      } else if (tds.length === 5) {
        renderedRows.push({
          date: tds[0].replace(/<[^>]*>/g, '').trim(),
          description: tds[1].replace(/<[^>]*>/g, '').trim(),
          type: tds[2].replace(/<[^>]*>/g, '').trim(),
          amount: tds[3].replace(/<[^>]*>/g, '').trim(),
          runningBalance: tds[4].replace(/<[^>]*>/g, '').trim()
        });
      }
    }
  },
  getContext: () => ({}),
  value: '' // for input elements
});

const documentMock = {
  getElementById: (id) => {
    if (!domMock[id + '_obj']) {
      domMock[id + '_obj'] = mockElement(id);
    }
    return domMock[id + '_obj'];
  },
  createElement: (tag) => {
    return {
      set innerHTML(val) {
        this.html = val;
      },
      get innerHTML() {
        return this.html || '';
      }
    };
  },
  querySelectorAll: () => [],
  addEventListener: () => {}
};

const windowMock = {
  addEventListener: () => {},
  location: { href: '', search: '', hash: '' },
  localStorage: {
    getItem: () => null,
    setItem: () => {}
  }
};

const consoleMock = {
  log: () => {},
  error: () => {},
  warn: () => {}
};

// Initial state mock
const stateMock = {
  clients: [
    { id: 'c1', name: 'Alpha Inc' }
  ],
  staff: [
    { id: 's1', name: 'Alice Smith' }
  ],
  invoices: [
    // Income: Downpayment (inv.totals.amountPaid = 500) on 2026-06-01
    { id: 'inv1', clientId: 'c1', number: 'INV-101', date: '2026-06-01', status: 'Partially Paid', totals: { amountPaid: 500, total: 1000 }, dueDate: '2026-06-15' },
    // Invoice 2 to host a payment later
    { id: 'inv2', clientId: 'c1', number: 'INV-102', date: '2026-06-02', status: 'Paid', totals: { amountPaid: 0, total: 1200 }, dueDate: '2026-06-20' }
  ],
  payments: [
    // Income: Payment (amount = 1200) on 2026-06-04
    { id: 'pay1', invoiceId: 'inv2', amount: '1200', date: '2026-06-04', reference: 'Bank Ref 987' }
  ],
  expenses: [
    // Expense: Software (amount = 300) on 2026-06-02
    { id: 'exp1', name: 'Hosting', amount: 300, paymentMethod: 'Card', reference: 'TXN-12', datePaid: '2026-06-02' }
  ],
  payroll: [
    // Expense: Salary (amount = 400) on 2026-06-06
    { id: 'payl1', staffId: 's1', amount: 400, date: '2026-06-06', reference: 'Salary June' }
  ],
  items: [],
  pendingExpenses: [],
  workLogs: [],
  settings: {
    defaultCurrency: 'AED'
  }
};

const context = {
  document: documentMock,
  window: windowMock,
  navigator: { userAgent: '' },
  console: consoleMock,
  setTimeout: () => {},
  setInterval: () => {},
  state: stateMock,
  Chart: function() { return { destroy: () => {} }; },
  SUPABASE_URL: 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY: 'placeholder',
  supabase: { auth: { onAuthStateChange: () => {} } }
};

// Evaluate the script in our sandboxed context
try {
  vm.createContext(context);
  vm.runInContext(code, context);
} catch (e) {
  // Ignore startup errors
}

// Retrieve functions
context.state = stateMock;
const getStatementTransactions = context.getStatementTransactions;
const renderStatement = context.renderStatement;

if (typeof getStatementTransactions !== 'function' || typeof renderStatement !== 'function') {
  console.error('Error: statement logic functions are not loaded correctly.');
  process.exit(1);
}

// Clean DOM object dictionary
for (const key in domMock) {
  if (!key.endsWith('_obj')) delete domMock[key];
}

// Set up filter input mocks values
const setFilterValue = (id, val) => {
  documentMock.getElementById(id).value = val;
};

// ----------------------------------------------------
// TEST CASE 1: Aggregation & Chronological Sorting
// ----------------------------------------------------
console.log('\n--- Test Case 1: Transaction Aggregation & Chronological Sorting ---');
const list = getStatementTransactions();

console.log('Expected transaction count: 4');
console.log('Actual transaction count:', list.length);

if (list.length !== 4) {
  console.error('FAILURE: Expected 4 transactions.');
  process.exit(1);
}

// Sort check:
// 1. INV-101 downpayment: 2026-06-01 (+500)
// 2. Hosting expense: 2026-06-02 (-300)
// 3. INV-102 payment: 2026-06-04 (+1200)
// 4. Alice payroll: 2026-06-06 (-400)
const expectedBalances = [500, 200, 1400, 1000];
const datesOrder = ['2026-06-01', '2026-06-02', '2026-06-04', '2026-06-06'];

for (let i = 0; i < 4; i++) {
  console.log(`Transaction ${i + 1}: Date=${list[i].date}, Type=${list[i].type}, Amt=${list[i].amount}, Bal=${list[i].runningBalance}`);
  if (list[i].date !== datesOrder[i] || list[i].runningBalance !== expectedBalances[i]) {
    console.error(`FAILURE: Transaction ${i + 1} does not match expected sorted chronological sequence.`);
    process.exit(1);
  }
}
console.log('SUCCESS: Aggregation and chronological running balance calculated correctly.');

// ----------------------------------------------------
// TEST CASE 2: Render & Descending Display Order
// ----------------------------------------------------
console.log('\n--- Test Case 2: Render & Descending Display Order (Newest First) ---');
setFilterValue('statement-filter-type', 'all');
setFilterValue('statement-search', '');
renderStatement();

console.log('Total Period Income metric:', domMock['statement-metric-income']);
console.log('Total Period Expenses metric:', domMock['statement-metric-expenses']);
console.log('Net Period Balance metric:', domMock['statement-metric-net']);

if (domMock['statement-metric-income'].includes('1,700.00') && domMock['statement-metric-expenses'].includes('700.00')) {
  console.log('SUCCESS: Period Income and Expense metrics rendered correctly.');
} else {
  console.error('FAILURE: Period metrics are incorrect.');
  process.exit(1);
}

console.log('Rendered row count in ledger:', renderedRows.length);
if (renderedRows.length !== 4) {
  console.error('FAILURE: Expected 4 rendered rows.');
  process.exit(1);
}

// Descending order assertion (newest first: payroll -> payment -> expense -> initial invoice downpayment)
const descOrderDates = ['06/06/2026', '04/06/2026', '02/06/2026', '01/06/2026'];
const descRunningBalances = ['1,000.00', '1,400.00', '200.00', '500.00'];

for (let i = 0; i < 4; i++) {
  console.log(`Ledger Row ${i + 1}: Date=${renderedRows[i].date}, Description=${renderedRows[i].description.substring(0, 30)}, Balance=${renderedRows[i].runningBalance}`);
  if (renderedRows[i].date !== descOrderDates[i] || !renderedRows[i].runningBalance.includes(descRunningBalances[i])) {
    console.error(`FAILURE: Rendered Row ${i + 1} has incorrect date or running balance display.`);
    process.exit(1);
  }
}
console.log('SUCCESS: Ledger table displays newest transactions first, retaining historical running balances.');

// ----------------------------------------------------
// TEST CASE 3: Single Date Filter
// ----------------------------------------------------
console.log('\n--- Test Case 3: Single Date Filter ---');
setFilterValue('statement-filter-type', 'single');
setFilterValue('statement-filter-date-single', '2026-06-04');
renderStatement();

console.log('Rendered row count for 2026-06-04:', renderedRows.length);
if (renderedRows.length === 1 && renderedRows[0].date === '04/06/2026') {
  console.log('SUCCESS: Single Date filter isolates transaction correctly.');
} else {
  console.error('FAILURE: Single Date filter is incorrect.');
  process.exit(1);
}

// ----------------------------------------------------
// TEST CASE 4: Date Range Filter
// ----------------------------------------------------
console.log('\n--- Test Case 4: Date Range Filter ---');
setFilterValue('statement-filter-type', 'range');
setFilterValue('statement-filter-date-start', '2026-06-02');
setFilterValue('statement-filter-date-end', '2026-06-05');
renderStatement();

console.log('Rendered row count in date range [2026-06-02, 2026-06-05]:', renderedRows.length);
if (renderedRows.length === 2 && renderedRows[0].date === '04/06/2026' && renderedRows[1].date === '02/06/2026') {
  console.log('SUCCESS: Date Range filter matches correct subset of transactions.');
} else {
  console.error('FAILURE: Date Range filter is incorrect.');
  process.exit(1);
}

// ----------------------------------------------------
// TEST CASE 5: Month and Year Filter
// ----------------------------------------------------
console.log('\n--- Test Case 5: Month & Year Filter ---');
setFilterValue('statement-filter-type', 'month');
setFilterValue('statement-filter-month', '06');
setFilterValue('statement-filter-month-year', '2026');
renderStatement();

console.log('Rendered row count in Month=06, Year=2026:', renderedRows.length);
if (renderedRows.length === 4) {
  console.log('SUCCESS: Month & Year filter correctly includes all June 2026 transactions.');
} else {
  console.error('FAILURE: Month & Year filter is incorrect.');
  process.exit(1);
}

// ----------------------------------------------------
// TEST CASE 6: Search query matching
// ----------------------------------------------------
console.log('\n--- Test Case 6: Search Query Description Matching ---');
setFilterValue('statement-filter-type', 'all');
setFilterValue('statement-search', 'hosting');
renderStatement();

console.log('Rendered row count matching query "hosting":', renderedRows.length);
if (renderedRows.length === 1 && renderedRows[0].description.toLowerCase().includes('hosting')) {
  console.log('SUCCESS: Search query correctly matches keywords in descriptions.');
} else {
  console.error('FAILURE: Search query filtering failed.');
  process.exit(1);
}

console.log('\nAll Bank Statement verification checks passed successfully!');
