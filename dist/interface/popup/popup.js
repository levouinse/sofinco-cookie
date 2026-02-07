// Sofinco Cookie Manager - Inline Edit
const api = typeof browser !== 'undefined' ? browser : chrome;

let domain = '';
let cookies = [];
let theme = 'light';
let showAll = false;

document.addEventListener('DOMContentLoaded', init);

async function init() {
  try {
    const stored = await api.storage.local.get('theme');
    theme = stored.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon();
    
    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      const url = new URL(tabs[0].url);
      domain = url.hostname;
      document.getElementById('domain').textContent = domain;
    }
    
    await loadCookies();
    
    document.getElementById('search').addEventListener('input', handleSearch);
    document.getElementById('showAll').addEventListener('change', toggleShowAll);
    document.getElementById('themeBtn').addEventListener('click', toggleTheme);
    document.getElementById('addBtn').addEventListener('click', addCookie);
    document.getElementById('importBtn').addEventListener('click', openImport);
    document.getElementById('exportBtn').addEventListener('click', exportCookies);
    document.getElementById('clearBtn').addEventListener('click', clearAll);
    document.getElementById('closeImport').addEventListener('click', closeImport);
    document.getElementById('cancelImport').addEventListener('click', closeImport);
    document.getElementById('confirmImport').addEventListener('click', doImport);
    document.getElementById('chooseFile').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', handleFile);
    
  } catch (e) {
    console.error(e);
    toast('Init failed', 'error');
  }
}

async function loadCookies() {
  try {
    if (showAll) {
      // Get ALL cookies from all domains
      cookies = await api.cookies.getAll({});
      console.log('Loaded all cookies:', cookies.length);
    } else {
      // Get only cookies for current domain and subdomains
      const all = await api.cookies.getAll({});
      cookies = all.filter(c => {
        const d = c.domain.replace(/^\./, '');
        return domain === d || domain.endsWith('.' + d) || d.endsWith('.' + domain);
      });
      console.log('Loaded cookies for', domain, ':', cookies.length);
    }
    display(cookies);
    updateCount();
  } catch (e) {
    console.error(e);
    toast('Load failed', 'error');
  }
}

function display(list) {
  const el = document.getElementById('cookieList');
  
  if (!list || !list.length) {
    el.innerHTML = '<div class="empty">No cookies</div>';
    return;
  }
  
  el.innerHTML = '';
  list.forEach((c, idx) => {
    const div = document.createElement('div');
    div.className = 'cookie';
    div.dataset.idx = idx;
    
    const exp = c.expirationDate ? new Date(c.expirationDate * 1000).toISOString().slice(0, 16) : '';
    const flags = [];
    if (c.secure) flags.push('🔒');
    if (c.httpOnly) flags.push('🚫');
    if (c.sameSite) flags.push('🛡️');
    
    // Create elements safely
    const header = document.createElement('div');
    header.className = 'cookie-header';
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'cookie-name';
    nameSpan.textContent = c.name;
    
    const flagsSpan = document.createElement('span');
    flagsSpan.className = 'cookie-flags';
    flagsSpan.textContent = flags.join(' ');
    
    header.appendChild(nameSpan);
    header.appendChild(flagsSpan);
    
    const body = document.createElement('div');
    body.className = 'cookie-body';
    
    const fieldName = createField('Name', 'text', 'input-name', c.name);
    const fieldValue = createField('Value', 'textarea', 'input-value', c.value);
    
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'toggle-advanced';
    toggleBtn.textContent = 'Show Advanced';
    
    const advanced = document.createElement('div');
    advanced.className = 'advanced';
    advanced.style.display = 'none';
    
    advanced.appendChild(createField('Domain', 'text', 'input-domain', c.domain));
    advanced.appendChild(createField('Path', 'text', 'input-path', c.path));
    advanced.appendChild(createField('Expires', 'datetime-local', 'input-expires', exp));
    
    const sameSiteField = document.createElement('div');
    sameSiteField.className = 'field';
    const sameSiteLabel = document.createElement('label');
    sameSiteLabel.textContent = 'SameSite';
    const sameSiteSelect = document.createElement('select');
    sameSiteSelect.className = 'input-samesite';
    ['no_restriction', 'lax', 'strict'].forEach(val => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val === 'no_restriction' ? 'None' : val.charAt(0).toUpperCase() + val.slice(1);
      if ((!c.sameSite && val === 'no_restriction') || c.sameSite === val) opt.selected = true;
      sameSiteSelect.appendChild(opt);
    });
    sameSiteField.appendChild(sameSiteLabel);
    sameSiteField.appendChild(sameSiteSelect);
    advanced.appendChild(sameSiteField);
    
    const checks = document.createElement('div');
    checks.className = 'checks';
    checks.appendChild(createCheckbox('🔒 Secure', 'input-secure', c.secure));
    checks.appendChild(createCheckbox('🚫 HttpOnly', 'input-httponly', c.httpOnly));
    checks.appendChild(createCheckbox('⏱️ Session', 'input-session', !c.expirationDate));
    advanced.appendChild(checks);
    
    const actions = document.createElement('div');
    actions.className = 'actions';
    
    const btnSave = document.createElement('button');
    btnSave.className = 'btn-save';
    btnSave.textContent = '💾 Save';
    
    const btnCopy = document.createElement('button');
    btnCopy.className = 'btn-copy';
    btnCopy.textContent = '📋 Copy';
    
    const btnDelete = document.createElement('button');
    btnDelete.className = 'btn-delete';
    btnDelete.textContent = '🗑️ Delete';
    
    actions.appendChild(btnSave);
    actions.appendChild(btnCopy);
    actions.appendChild(btnDelete);
    
    body.appendChild(fieldName);
    body.appendChild(fieldValue);
    body.appendChild(toggleBtn);
    body.appendChild(advanced);
    body.appendChild(actions);
    
    div.appendChild(header);
    div.appendChild(body);
    
    header.addEventListener('click', () => {
      const wasExpanded = div.classList.contains('expanded');
      document.querySelectorAll('.cookie.expanded').forEach(c => c.classList.remove('expanded'));
      if (!wasExpanded) div.classList.add('expanded');
    });
    
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = advanced.style.display === 'none';
      advanced.style.display = isHidden ? 'block' : 'none';
      toggleBtn.textContent = isHidden ? 'Hide Advanced' : 'Show Advanced';
    });
    
    const sessionCheck = div.querySelector('.input-session');
    const expiresInput = div.querySelector('.input-expires');
    
    sessionCheck.addEventListener('change', () => {
      expiresInput.disabled = sessionCheck.checked;
    });
    
    btnSave.addEventListener('click', (e) => {
      e.stopPropagation();
      saveCookie(idx, div);
    });
    
    btnCopy.addEventListener('click', async (e) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(c.value);
        toast('Copied!', 'success');
      } catch (e) {
        toast('Copy failed', 'error');
      }
    });
    
    btnDelete.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm('Delete "' + c.name + '"?')) return;
      
      try {
        const proto = c.secure ? 'https://' : 'http://';
        await api.cookies.remove({
          url: proto + c.domain + c.path,
          name: c.name,
          storeId: c.storeId
        });
        toast('Deleted!', 'success');
        await loadCookies();
      } catch (e) {
        toast('Delete failed', 'error');
      }
    });
    
    el.appendChild(div);
  });
}

function createField(label, type, className, value) {
  const field = document.createElement('div');
  field.className = 'field';
  
  const labelEl = document.createElement('label');
  labelEl.textContent = label;
  field.appendChild(labelEl);
  
  if (type === 'textarea') {
    const textarea = document.createElement('textarea');
    textarea.className = className;
    textarea.rows = 2;
    textarea.value = value || '';
    field.appendChild(textarea);
  } else {
    const input = document.createElement('input');
    input.type = type;
    input.className = className;
    input.value = value || '';
    field.appendChild(input);
  }
  
  return field;
}

function createCheckbox(label, className, checked) {
  const labelEl = document.createElement('label');
  
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = className;
  checkbox.checked = !!checked;
  
  labelEl.appendChild(checkbox);
  labelEl.appendChild(document.createTextNode(' ' + label));
  
  return labelEl;
}

async function saveCookie(idx, div) {
  const c = cookies[idx];
  const name = div.querySelector('.input-name').value.trim();
  const value = div.querySelector('.input-value').value;
  const cookieDomain = div.querySelector('.input-domain').value.trim();
  const path = div.querySelector('.input-path').value.trim();
  const secure = div.querySelector('.input-secure').checked;
  const httpOnly = div.querySelector('.input-httponly').checked;
  const session = div.querySelector('.input-session').checked;
  const sameSite = div.querySelector('.input-samesite').value;
  const expires = div.querySelector('.input-expires').value;
  
  if (!name) {
    toast('Name required', 'error');
    return;
  }
  
  try {
    // Delete old
    const proto = c.secure ? 'https://' : 'http://';
    await api.cookies.remove({
      url: proto + c.domain + c.path,
      name: c.name,
      storeId: c.storeId
    });
    
    // Create new
    const newProto = secure ? 'https://' : 'http://';
    const cookieData = {
      url: newProto + cookieDomain + path,
      name,
      value,
      domain: cookieDomain,
      path,
      secure,
      httpOnly
    };
    
    if (sameSite !== 'no_restriction') {
      cookieData.sameSite = sameSite;
    }
    
    if (!session && expires) {
      cookieData.expirationDate = Math.floor(new Date(expires).getTime() / 1000);
    }
    
    await api.cookies.set(cookieData);
    toast('Saved!', 'success');
    await loadCookies();
  } catch (e) {
    console.error(e);
    toast('Save failed: ' + e.message, 'error');
  }
}

async function addCookie() {
  const name = prompt('Cookie name:');
  if (!name) return;
  
  const value = prompt('Cookie value:') || '';
  
  try {
    await api.cookies.set({
      url: 'https://' + domain,
      name,
      value,
      domain
    });
    toast('Added!', 'success');
    await loadCookies();
  } catch (e) {
    toast('Add failed', 'error');
  }
}

let timer;
function handleSearch(e) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) {
      display(cookies);
      return;
    }
    const filtered = cookies.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.value.toLowerCase().includes(q) ||
      c.domain.toLowerCase().includes(q)
    );
    display(filtered);
  }, 300);
}

async function toggleShowAll() {
  showAll = document.getElementById('showAll').checked;
  toast(showAll ? 'Showing all domains' : 'Showing current domain only', 'success');
  await loadCookies();
}

function toggleTheme() {
  theme = theme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  api.storage.local.set({ theme });
  updateThemeIcon();
}

function updateThemeIcon() {
  document.getElementById('themeBtn').textContent = theme === 'dark' ? '☀️' : '🌙';
}

function openImport() {
  document.getElementById('importModal').classList.add('show');
}

function closeImport() {
  document.getElementById('importModal').classList.remove('show');
  document.getElementById('importData').value = '';
}

function handleFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('importData').value = e.target.result;
  };
  reader.readAsText(file);
}

async function doImport() {
  const data = document.getElementById('importData').value.trim();
  if (!data) {
    toast('No data', 'error');
    return;
  }
  
  const format = document.getElementById('importFormat').value;
  let list = [];
  
  try {
    if (format === 'json') {
      list = JSON.parse(data);
      if (!Array.isArray(list)) list = [list];
    } else if (format === 'netscape') {
      list = parseNetscape(data);
    } else if (format === 'header') {
      list = parseHeader(data);
    }
    
    let count = 0;
    for (const c of list) {
      try {
        const cookieData = {
          url: 'https://' + (c.domain || domain),
          name: c.name,
          value: c.value,
          path: c.path || '/',
          secure: c.secure || false,
          httpOnly: c.httpOnly || false
        };
        
        if (c.domain) {
          cookieData.domain = c.domain;
        }
        
        if (c.sameSite && c.sameSite !== 'no_restriction') {
          cookieData.sameSite = c.sameSite;
        }
        
        if (c.expirationDate) {
          cookieData.expirationDate = c.expirationDate;
        }
        
        await api.cookies.set(cookieData);
        count++;
      } catch (e) {
        console.error(e);
      }
    }
    
    closeImport();
    toast(`Imported ${count}!`, 'success');
    await loadCookies();
    
  } catch (e) {
    console.error(e);
    toast('Invalid format', 'error');
  }
}

function parseNetscape(data) {
  const lines = data.split('\n');
  const cookies = [];
  
  for (const line of lines) {
    if (!line.trim() || line.startsWith('#')) continue;
    
    const parts = line.split(/\t+/);
    if (parts.length < 7) continue;
    
    cookies.push({
      domain: parts[0],
      path: parts[2] || '/',
      secure: parts[3] === 'TRUE',
      expirationDate: parseInt(parts[4]) || undefined,
      name: parts[5],
      value: parts[6] || ''
    });
  }
  
  return cookies;
}

function parseHeader(data) {
  const pairs = data.split(';').map(s => s.trim()).filter(s => s);
  const cookies = [];
  
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) {
      cookies.push({ name: pair, value: '' });
    } else {
      cookies.push({
        name: pair.substring(0, idx).trim(),
        value: pair.substring(idx + 1)
      });
    }
  }
  
  return cookies;
}

async function exportCookies() {
  const json = JSON.stringify(cookies, null, 2);
  
  try {
    await navigator.clipboard.writeText(json);
  } catch (e) {
    console.error(e);
  }
  
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cookies-${domain}-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  toast('Exported!', 'success');
}

async function clearAll() {
  if (!confirm(`Delete ${cookies.length} cookies?`)) return;
  
  try {
    for (const c of cookies) {
      const proto = c.secure ? 'https://' : 'http://';
      await api.cookies.remove({
        url: proto + c.domain + c.path,
        name: c.name,
        storeId: c.storeId
      });
    }
    toast('Cleared!', 'success');
    await loadCookies();
  } catch (e) {
    toast('Clear failed', 'error');
  }
}

function updateCount() {
  document.getElementById('count').textContent = `${cookies.length} cookie${cookies.length !== 1 ? 's' : ''}`;
}

function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type} show`;
  setTimeout(() => el.classList.remove('show'), 3000);
}

function esc(txt) {
  if (!txt) return '';
  return String(txt)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
