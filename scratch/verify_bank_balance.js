const fs = require('fs');
const vm = require('vm');
const path = require('path');

console.log('Running Bank Balance Verification Script...');

const appJsPath = path.join('c:', 'Users', 'avmko', 'Downloads', 'digital marketing', 'Antigravity', 'novarae nexus invoice web', 'app.js');
let code = fs.readFileSync(appJsPath, 'utf8').replace('let state = {', 'state = {');

// Mock DOM elements dictionary to inspect values updated by renderDashboard()
const domMock = {};

const mockElement = (id) => ({
  set textContent(val) {
    domMock[id] = val;
  },
  get textContent() {
    return domMock[id];
  },
  set innerHTML(val) {},
  get innerHTML() { return ''; },
  addEventListener: () => {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  style: {},
  appendChild: () => {},
  getContext: () => ({})
});

const documentMock = {
  getElementById: (id) => {
    return mockElement(id);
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
  payments: [
    { id: 'p1', amount: '1000', invoiceId: 'inv1' }
  ],
  invoices: [
    { id: 'inv1', status: 'Paid', totals: { amountPaid: 0, total: 1000 }, dueDate: '2026-06-20' },
    { id: 'inv2', status: 'Unpaid', totals: { amountPaid: 200, total: 1200 }, dueDate: '2026-06-25' }
  ],
  expenses: [
    { id: 'exp1', amount: 300, datePaid: '2026-06-01' }
  ],
  payroll: [
    { id: 'pay1', amount: 200, date: '2026-06-05' }
  ],
  clients: [],
  items: [],
  staff: [],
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
  // We'll define a custom state inside the script that we'll override, or let app.js declare it but override it
  state: stateMock,
  Chart: function() {
    return { destroy: () => {} };
  },
  SUPABASE_URL: 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY: 'placeholder',
  supabase: {
    auth: {
      onAuthStateChange: () => {}
    }
  }
};

// Evaluate the script in our sandboxed context
try {
  vm.createContext(context);
  // We need to disable the immediate initialization in app.js if any, but since app.js waits for events/DOM, let's run it.
  vm.runInContext(code, context);
} catch (e) {
  // Ignore startup errors if they are unrelated to our functions
}

// Ensure the functions are declared on the context
const renderDashboard = context.renderDashboard;
const formatCurr = context.formatCurr;

if (typeof renderDashboard !== 'function') {
  console.error('Error: renderDashboard is not defined or is not a function');
  process.exit(1);
}

// Inject state to be exactly stateMock
context.state = stateMock;

// Clean domMock
for (const key in domMock) delete domMock[key];

// Run calculation and update
renderDashboard();

console.log('\n--- Test Case 1 ---');
console.log('Total Income: Payments(1000) + Invoices Paid Initial(0) + Invoice Unpaid Initial(200) = 1200');
console.log('Total Expenses: General Expenses(300) + Payroll(200) = 500');
console.log('Expected Bank Balance: 1200 - 500 = 700');
console.log('Actual Bank Balance:', domMock['dashboard-metric-bank-balance']);
console.log('Actual Revenue (Income):', domMock['dashboard-metric-revenue']);
console.log('Actual Payroll:', domMock['dashboard-metric-payroll']);

if (domMock['dashboard-metric-bank-balance'] === 'د.إ700.00' || domMock['dashboard-metric-bank-balance'] === 'AED 700.00' || domMock['dashboard-metric-bank-balance'].includes('700.00')) {
  console.log('SUCCESS: Bank Balance calculated correctly.');
} else {
  console.error('FAILURE: Bank Balance calculation is incorrect.');
  process.exit(1);
}

// Add a transaction in real time
console.log('\n--- Test Case 2 (Adding Income/Payment) ---');
stateMock.payments.push({ id: 'p2', amount: '800', invoiceId: 'inv2' });
renderDashboard();
console.log('Expected Bank Balance: 700 + 800 = 1500');
console.log('Actual Bank Balance:', domMock['dashboard-metric-bank-balance']);

if (domMock['dashboard-metric-bank-balance'].includes('1,500.00')) {
  console.log('SUCCESS: Bank Balance updated correctly after adding income.');
} else {
  console.error('FAILURE: Bank Balance failed to update correctly.');
  process.exit(1);
}

// Add an expense in real time
console.log('\n--- Test Case 3 (Adding Expense) ---');
stateMock.expenses.push({ id: 'exp2', amount: 450 });
renderDashboard();
console.log('Expected Bank Balance: 1500 - 450 = 1050');
console.log('Actual Bank Balance:', domMock['dashboard-metric-bank-balance']);

if (domMock['dashboard-metric-bank-balance'].includes('1,050.00')) {
  console.log('SUCCESS: Bank Balance updated correctly after adding expense.');
} else {
  console.error('FAILURE: Bank Balance failed to update correctly.');
  process.exit(1);
}

// Add a large expense to make the balance negative
console.log('\n--- Test Case 4 (Negative Balance format) ---');
stateMock.expenses.push({ id: 'exp3', amount: 2000 });
renderDashboard();
console.log('Expected Bank Balance: 1050 - 2000 = -950');
console.log('Actual Bank Balance:', domMock['dashboard-metric-bank-balance']);

if (domMock['dashboard-metric-bank-balance'].startsWith('-') && domMock['dashboard-metric-bank-balance'].includes('950.00')) {
  console.log('SUCCESS: Bank Balance displayed negative sign on the left of currency symbol correctly.');
} else {
  console.error('FAILURE: Bank Balance did not display negative sign correctly.');
  process.exit(1);
}

console.log('\nAll verification tests passed successfully!');
