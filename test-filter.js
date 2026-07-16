function parseClientPackage(notes) {
  if (!notes) return 'None';
  const match = notes.match(/<!--PACKAGE:(None|Basic|Growth|Premium)-->/);
  return match ? match[1] : 'None';
}

const mapClientFromDB = (row) => ({
  id: row.id,
  name: row.name,
  notes: row.notes || '',
  packageTier: row.package_tier || parseClientPackage(row.notes || '')
});

const row = {
  id: 'c-123',
  name: 'Test',
  notes: '[Website Enquiry - 2026-07-01]\nService: Web\nBudget: 5k',
  package_tier: null
};

const c = mapClientFromDB(row);
console.log(c);

const state = { clients: [c] };
state.leads = state.clients.filter(client => !client.packageTier || client.packageTier === 'None' || client.packageTier === '');
console.log(state.leads);
