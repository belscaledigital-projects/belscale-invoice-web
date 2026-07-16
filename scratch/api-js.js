// ==========================================
// API INTEGRATIONS CONTROLLER
// ==========================================
function renderApiIntegrations() {
  const apiKeyInput = document.getElementById('api-secret-key');
  const statusBadge = document.getElementById('api-status-badge');
  const lastUsedLabel = document.getElementById('api-last-used');
  const createdAtLabel = document.getElementById('api-created-at');
  const revokeBtn = document.getElementById('btn-revoke-api-key');

  if (!state.api_keys) state.api_keys = [];

  // Find the primary API key (assume the first one or active one)
  let primaryKey = state.api_keys.find(k => k.status === 'active');
  if (!primaryKey && state.api_keys.length > 0) {
    primaryKey = state.api_keys[0];
  }

  if (primaryKey) {
    apiKeyInput.value = primaryKey.api_key;
    apiKeyInput.type = 'password';
    
    if (primaryKey.status === 'active') {
      statusBadge.className = 'badge badge-success';
      statusBadge.innerText = 'Active';
      revokeBtn.style.display = 'inline-block';
    } else {
      statusBadge.className = 'badge badge-danger';
      statusBadge.innerText = 'Disabled';
      revokeBtn.style.display = 'none';
    }

    lastUsedLabel.innerText = primaryKey.last_used_at ? new Date(primaryKey.last_used_at).toLocaleString() : 'Never';
    createdAtLabel.innerText = new Date(primaryKey.created_at).toLocaleDateString();
  } else {
    apiKeyInput.value = 'No key generated yet';
    apiKeyInput.type = 'text';
    statusBadge.className = 'badge';
    statusBadge.innerText = 'None';
    lastUsedLabel.innerText = '--';
    createdAtLabel.innerText = '--';
    revokeBtn.style.display = 'none';
  }
}

function generateNewApiKey() {
  if (confirm("Generating a new API Key will immediately invalidate any previously generated keys. Any connected applications will lose access until updated. Proceed?")) {
    // Revoke all existing
    if (state.api_keys) {
      state.api_keys.forEach(k => k.status = 'disabled');
    } else {
      state.api_keys = [];
    }

    const newKey = 'nn_live_' + Array.from(crypto.getRandomValues(new Uint8Array(24)))
      .map(b => b.toString(16).padStart(2, '0')).join('');
    
    state.api_keys.push({
      id: makeId('apk'),
      name: 'Novarae Nexus Official Website',
      api_key: newKey,
      status: 'active',
      last_used_at: null,
      created_at: new Date().toISOString()
    });
    
    saveState();
    renderApiIntegrations();
    showToast("New API Key generated successfully.");
  }
}

function revokeApiKey() {
  if (confirm("Are you sure you want to revoke the active API Key? Integrations will immediately break.")) {
    if (state.api_keys) {
      state.api_keys.forEach(k => k.status = 'disabled');
      saveState();
      renderApiIntegrations();
      showToast("API Key revoked.");
    }
  }
}

function initApiIntegrationsEvents() {
  const toggleBtn = document.getElementById('toggle-api-key-btn');
  const copyBtn = document.getElementById('copy-api-key-btn');
  const apiKeyInput = document.getElementById('api-secret-key');
  const generateBtn = document.getElementById('btn-generate-api-key');
  const revokeBtn = document.getElementById('btn-revoke-api-key');

  if(toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleBtn.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
      } else {
        apiKeyInput.type = 'password';
        toggleBtn.innerHTML = '<i class="fa-regular fa-eye"></i>';
      }
    });
  }

  if(copyBtn) {
    copyBtn.addEventListener('click', () => {
      copyToClipboard(apiKeyInput.value);
    });
  }

  if(generateBtn) {
    generateBtn.addEventListener('click', generateNewApiKey);
  }

  if(revokeBtn) {
    revokeBtn.addEventListener('click', revokeApiKey);
  }
}

// Helper for copy to clipboard
function copyToClipboard(text) {
  if (text === 'No key generated yet' || !text) return;
  navigator.clipboard.writeText(text).then(() => {
    showToast("Copied to Clipboard!");
  }).catch(err => {
    console.error('Failed to copy: ', err);
    showToast("Failed to copy text.");
  });
}
