/**
 * ipo-genius/frontend/app.js
 * ---------------------------
 * Client-side script handling page state, REST API calls,
 * token persistence, and gauge dial drawing.
 */

// Global State
let allIpos = [];
let watchlist = [];
let token = localStorage.getItem('ipo_genius_token') || null;
let currentUser = null;
let currentView = 'home';
let activeFilter = 'all';

// API endpoints helper (works relative since server.js hosts this static folder)
const API_BASE = '';

// DOM Cache
const views = {
  home: document.getElementById('view-home'),
  detail: document.getElementById('view-detail'),
  watchlist: document.getElementById('view-watchlist'),
  profile: document.getElementById('view-profile'),
  gmp: document.getElementById('view-gmp'),
  sub: document.getElementById('view-sub'),
  allot: document.getElementById('view-allot'),
  val: document.getElementById('view-val'),
  sim: document.getElementById('view-sim'),
  risk: document.getElementById('view-risk'),
  history: document.getElementById('view-history'),
  portfolio: document.getElementById('view-portfolio'),
  research: document.getElementById('view-research')
};

// Start Up Clock update
function updatePhoneClock() {
  const clock = document.getElementById('phoneTime');
  const now = new Date();
  let hrs = now.getHours();
  let mins = now.getMinutes();
  hrs = hrs < 10 ? '0' + hrs : hrs;
  mins = mins < 10 ? '0' + mins : mins;
  clock.textContent = `${hrs}:${mins}`;
}
setInterval(updatePhoneClock, 1000);
updatePhoneClock();

// Routing & View controller
function switchView(viewName) {
  currentView = viewName;
  
  // Close drawer overlay
  closeDrawer();

  // Update view classes
  Object.keys(views).forEach(key => {
    if (views[key]) {
      if (key === viewName) {
        views[key].classList.add('active');
      } else {
        views[key].classList.remove('active');
      }
    }
  });

  // Update nav tabs active style
  document.querySelectorAll('.nav-tab').forEach(tab => {
    if (tab.dataset.page === viewName) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Update drawer menu active highlights
  document.querySelectorAll('.drawer-item').forEach(item => {
    if (item.dataset.view === viewName) {
      item.classList.add('active');
      item.style.background = 'rgba(99, 102, 241, 0.12)';
      item.style.color = 'var(--primary)';
    } else {
      item.classList.remove('active');
      item.style.background = 'transparent';
      item.style.color = 'var(--text-muted)';
    }
  });

  // Trigger data load triggers
  if (viewName === 'home') {
    renderIposList();
  } else if (viewName === 'watchlist') {
    fetchWatchlist();
  } else if (viewName === 'gmp') {
    loadGmpTrackerPage();
  } else if (viewName === 'sub') {
    loadSubTrackerPage();
  } else if (viewName === 'allot') {
    loadAllotCalcPage();
  } else if (viewName === 'val') {
    loadValTrackerPage();
  } else if (viewName === 'sim') {
    loadSimTrackerPage();
  } else if (viewName === 'risk') {
    loadRiskTrackerPage();
  } else if (viewName === 'history') {
    loadHistoryTrackerPage();
  } else if (viewName === 'portfolio') {
    loadPortfolioTrackerPage();
  } else if (viewName === 'research') {
    loadResearchTrackerPage();
  }
}

// Nav Tab Bindings
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(tab.dataset.page);
  });
});

// User profile badge redirect
document.getElementById('userBadge').addEventListener('click', () => {
  switchView('profile');
});

// Back to Home binding in detail
document.getElementById('backToHomeBtn').addEventListener('click', () => {
  switchView('home');
});

/**
 * --------------------------------------------------
 * REST API ACTIONS
 * --------------------------------------------------
 */

async function fetchIpos() {
  try {
    const res = await fetch(`${API_BASE}/api/ipos`);
    const json = await res.json();
    if (json && json.success) {
      allIpos = json.data;
    }
  } catch (err) {
    console.error("Failed to fetch IPOs:", err);
  }
}

async function fetchWatchlist() {
  const container = document.getElementById('watchlistContainer');
  
  if (!token) {
    container.innerHTML = `
      <div style="text-align: center; padding: 20px 0;">
        <p style="color: var(--text-muted); font-size: 13.5px; margin-bottom: 12px;">Sign in to sync your watchlist across devices.</p>
        <button class="btn btn-secondary" onclick="switchView('profile')" style="width: auto; padding: 8px 16px;">Sign In Now</button>
      </div>
    `;
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/ipos/watchlist`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const json = await res.json();
    if (json && json.success) {
      watchlist = json.data;
      renderWatchlist();
    }
  } catch (err) {
    console.error("Watchlist fetch failed:", err);
  }
}

async function fetchProfile() {
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/api/auth/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const json = await res.json();
    if (json && json.success) {
      currentUser = json.user;
      renderProfileUI();
    }
  } catch (err) {
    console.error("Profile load failed:", err);
    logout();
  }
}

/**
 * --------------------------------------------------
 * RENDER ENGINE
 * --------------------------------------------------
 */

function renderIposList() {
  const container = document.getElementById('iposListContainer');
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  
  let list = allIpos;

  // Filter tab condition
  if (activeFilter !== 'all') {
    list = list.filter(item => item.status === activeFilter);
  }

  // Keyword query
  if (query) {
    list = list.filter(item => 
      item.name.toLowerCase().includes(query) || 
      (item.symbol && item.symbol.toLowerCase().includes(query))
    );
  }

  if (list.length === 0) {
    container.innerHTML = `
      <p style="text-align: center; color: var(--text-muted); padding: 20px 0; font-size: 14px;">
        No active IPOs found matching filters.
      </p>
    `;
    return;
  }

  container.innerHTML = list.map(item => {
    const priceHigh = parseFloat(item.price_high) || 0;
    const gmp = parseFloat(item.gmp_value) || 0;
    const premiumPct = priceHigh > 0 ? ((gmp / priceHigh) * 100).toFixed(0) : 0;
    
    return `
      <div class="ipo-row" onclick="loadIpoDetail('${item.id}')">
        <div style="display: flex; align-items: center;">
          <div class="ipo-logo-fallback">${item.name.charAt(0)}</div>
          <div class="ipo-info">
            <div class="ipo-name">${item.name}</div>
            <div class="ipo-sector">₹${item.price_low} - ₹${item.price_high} · Lot: ${item.lot_size}</div>
          </div>
        </div>
        <div style="text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
          <span class="badge badge-${item.status}">${item.status}</span>
          <span style="font-size: 12px; font-weight: 700; color: ${gmp > 0 ? 'var(--green)' : 'var(--text-muted)'};">
            ${gmp > 0 ? `+${premiumPct}% GMP` : 'Flat Listing'}
          </span>
        </div>
      </div>
    `;
  }).join('');
}

// Search bar listener
document.getElementById('searchInput').addEventListener('input', renderIposList);

// Filter tab bindings
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderIposList();
  });
});

async function loadIpoDetail(id) {
  switchView('detail');
  
  // Clear layout to avoid flashing old data
  document.getElementById('detailIpoTitle').textContent = 'Loading...';
  document.getElementById('detailScoreVal').textContent = '—';
  document.getElementById('detailAiOverview').textContent = 'AI Summary analyzing documents...';
  document.getElementById('detailAiStrengths').innerHTML = '';
  document.getElementById('detailAiRisks').innerHTML = '';
  
  try {
    const res = await fetch(`${API_BASE}/api/ipos/${id}`);
    const json = await res.json();
    
    if (json && json.success) {
      const item = json.data;
      
      // Title
      document.getElementById('detailIpoTitle').textContent = item.name;
      
      const symbolSpan = document.getElementById('detailIpoSymbol');
      if (item.live_quote) {
        const q = item.live_quote;
        const color = q.changePct >= 0 ? 'var(--green)' : 'var(--red)';
        symbolSpan.innerHTML = `${item.symbol} · <span style="color: ${color}; font-weight: 700;">₹${q.price} (${q.changePct >= 0 ? '+' : ''}${q.changePct}%)</span>`;
      } else {
        symbolSpan.textContent = item.symbol || 'EQUITY';
      }
      
      document.getElementById('detailLogo').textContent = item.name.charAt(0);
      
      // Numbers
      document.getElementById('detailPriceRange').textContent = `₹${item.price_low} - ₹${item.price_high}`;
      document.getElementById('detailLotSize').textContent = `${item.lot_size} Shares`;
      document.getElementById('detailIssueSize').textContent = `₹${item.issue_size_cr} Cr`;
      document.getElementById('detailGmp').textContent = `₹${item.gmp_value}`;
      document.getElementById('detailOpenDate').textContent = item.open_date || '—';
      document.getElementById('detailCloseDate').textContent = item.close_date || '—';
      
      // Subscriptions
      document.getElementById('detailSubRetail').textContent = `${parseFloat(item.sub_retail || 0).toFixed(2)}x`;
      document.getElementById('detailSubTotal').textContent = `${parseFloat(item.sub_total || 0).toFixed(2)}x`;
      
      // Dial Ring & Rating Score
      const score = item.composite_score || 0;
      document.getElementById('detailScoreVal').textContent = score;
      
      const fillRing = document.getElementById('detailScoreFill');
      const offset = 440 - (440 * score) / 100;
      fillRing.style.strokeDashoffset = offset;
      
      // Score theme coloring
      let ringColor = 'var(--amber)';
      let badgeCls = 'rec-neutral';
      let badgeText = 'WATCH';
      
      if (item.recommendation === 'apply') {
        ringColor = 'var(--green)';
        badgeCls = 'rec-apply';
        badgeText = 'APPLY';
      } else if (item.recommendation === 'avoid') {
        ringColor = 'var(--red)';
        badgeCls = 'rec-avoid';
        badgeText = 'AVOID';
      }
      
      fillRing.style.stroke = ringColor;
      
      const recBadge = document.getElementById('detailRecBadge');
      recBadge.className = `recommendation-badge ${badgeCls}`;
      recBadge.textContent = badgeText;
      
      // AI Analysis
      document.getElementById('detailAiOverview').textContent = item.overview || 'Overview details not available.';
      
      const strengthsList = document.getElementById('detailAiStrengths');
      strengthsList.innerHTML = (item.strengths || []).map(s => `<li>${s}</li>`).join('');
      
      const risksList = document.getElementById('detailAiRisks');
      risksList.innerHTML = (item.risks || []).map(r => `<li>${r}</li>`).join('');

      // Setup Watchlist Bookmark status
      const isFav = watchlist.some(w => w.id === item.id);
      const heartIcon = document.getElementById('watchlistHeartIcon');
      if (isFav) {
        heartIcon.setAttribute('fill', 'var(--red)');
        heartIcon.setAttribute('stroke', 'var(--red)');
      } else {
        heartIcon.setAttribute('fill', 'none');
        heartIcon.setAttribute('stroke', 'currentColor');
      }

      // Configure bookmark click listener dynamically
      document.getElementById('watchlistToggleBtn').onclick = () => toggleWatchlist(item);
    }
  } catch (err) {
    console.error("Failed to load IPO details:", err);
  }
}

async function toggleWatchlist(item) {
  if (!token) {
    switchView('profile');
    return;
  }

  const isFav = watchlist.some(w => w.id === item.id);
  const method = isFav ? 'DELETE' : 'POST';
  
  // Optimistic UI state update
  const heartIcon = document.getElementById('watchlistHeartIcon');
  if (!isFav) {
    heartIcon.setAttribute('fill', 'var(--red)');
    heartIcon.setAttribute('stroke', 'var(--red)');
  } else {
    heartIcon.setAttribute('fill', 'none');
    heartIcon.setAttribute('stroke', 'currentColor');
  }

  try {
    const res = await fetch(`${API_BASE}/api/ipos/${item.id}/watchlist`, {
      method,
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const json = await res.json();
    if (json && json.success) {
      await fetchWatchlist();
    }
  } catch (err) {
    console.error("Watchlist save failed:", err);
  }
}

function renderWatchlist() {
  const container = document.getElementById('watchlistContainer');
  if (watchlist.length === 0) {
    container.innerHTML = `
      <p class="muted" style="text-align: center; color: var(--text-muted); font-size: 14px; padding: 20px 0;">
        No items saved to watchlist yet. Click the bookmark on any IPO details page to track it.
      </p>
    `;
    return;
  }

  container.innerHTML = watchlist.map(item => `
    <div class="ipo-row" onclick="loadIpoDetail('${item.id}')">
      <div style="display: flex; align-items: center;">
        <div class="ipo-logo-fallback" style="background: var(--amber);">${item.name.charAt(0)}</div>
        <div class="ipo-info">
          <div class="ipo-name">${item.name}</div>
          <div class="ipo-sector">Price: ₹${item.price_high} · Score: ${item.composite_score}</div>
        </div>
      </div>
      <span class="badge badge-${item.status}">${item.status}</span>
    </div>
  `).join('');
}

/**
 * --------------------------------------------------
 * AUTHENTICATION FORM CONTROLLER
 * --------------------------------------------------
 */

const authState = { mode: 'login' }; // 'login' or 'register'

const authTitle = document.getElementById('authTitle');
const regNameGroup = document.getElementById('regNameGroup');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authToggleBtn = document.getElementById('authToggleBtn');

const authFormCard = document.getElementById('authFormCard');
const profileStatusCard = document.getElementById('profileStatusCard');

authToggleBtn.addEventListener('click', () => {
  if (authState.mode === 'login') {
    authState.mode = 'register';
    authTitle.textContent = 'Create an Account';
    regNameGroup.style.display = 'block';
    authSubmitBtn.textContent = 'Register Now';
    authToggleBtn.textContent = 'Have an account? Sign In';
  } else {
    authState.mode = 'login';
    authTitle.textContent = 'Sign In to IPO Genius';
    regNameGroup.style.display = 'none';
    authSubmitBtn.textContent = 'Sign In';
    authToggleBtn.textContent = 'Create an account';
  }
});

authSubmitBtn.addEventListener('click', async () => {
  const name = document.getElementById('authName').value.trim();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value.trim();

  if (!email || !password || (authState.mode === 'register' && !name)) {
    alert("Please fill all required inputs.");
    return;
  }

  const endpoint = authState.mode === 'register' ? 'register' : 'login';
  const body = authState.mode === 'register' 
    ? { name, email, password }
    : { email, password };

  try {
    const res = await fetch(`${API_BASE}/api/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    const json = await res.json();
    if (json && json.success) {
      token = json.token;
      currentUser = json.user;
      localStorage.setItem('ipo_genius_token', token);
      
      // Refresh watchlist sync
      await fetchWatchlist();
      renderProfileUI();
    } else {
      alert(json.error || 'Authentication error occurred.');
    }
  } catch (err) {
    alert("Authentication connection failed.");
  }
});

function renderProfileUI() {
  if (currentUser) {
    authFormCard.style.display = 'none';
    profileStatusCard.style.display = 'block';
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
    
    // Update dashboard badge
    document.getElementById('userBadge').textContent = currentUser.name.charAt(0).toUpperCase();
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('ipo_genius_token');
  
  authFormCard.style.display = 'block';
  profileStatusCard.style.display = 'none';
  document.getElementById('userBadge').textContent = 'G';
  
  // Clear fields
  document.getElementById('authName').value = '';
  document.getElementById('authEmail').value = '';
  document.getElementById('authPassword').value = '';
  
  watchlist = [];
}

document.getElementById('logoutBtn').addEventListener('click', logout);

/**
 * --------------------------------------------------
 * SIDEBAR DRAWER TOGGLES & ANIMATION
 * --------------------------------------------------
 */
const sidebarDrawer = document.getElementById('sidebarDrawer');
const drawerBackdrop = document.getElementById('drawerBackdrop');
const menuBtn = document.getElementById('menuBtn');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');

function openDrawer() {
  if (sidebarDrawer && drawerBackdrop) {
    sidebarDrawer.style.left = '0';
    drawerBackdrop.style.opacity = '1';
    drawerBackdrop.style.pointerEvents = 'auto';
  }
}

function closeDrawer() {
  if (sidebarDrawer && drawerBackdrop) {
    sidebarDrawer.style.left = '-280px';
    drawerBackdrop.style.opacity = '0';
    drawerBackdrop.style.pointerEvents = 'none';
  }
}

if (menuBtn) menuBtn.addEventListener('click', openDrawer);
if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

// Drawer links event handling
document.querySelectorAll('.drawer-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    const targetView = item.dataset.view;
    switchView(targetView);
  });
});

// Back buttons inside subviews
document.querySelectorAll('.back-home-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    switchView('home');
  });
});

// Populate dropdown helper
function populateCompanySelect(selectElement, defaultVal = '') {
  if (!selectElement) return;
  selectElement.innerHTML = '';
  allIpos.forEach(ipo => {
    const opt = document.createElement('option');
    opt.value = ipo.id;
    opt.textContent = ipo.company_name;
    if (ipo.id == defaultVal) {
      opt.selected = true;
    }
    selectElement.appendChild(opt);
  });
}

/**
 * --------------------------------------------------
 * 02 GMP TRACKER SUB-PAGE LOAD
 * --------------------------------------------------
 */
const gmpSelect = document.getElementById('gmpTrackerSelect');
const gmpCurrent = document.getElementById('gmpTrackerCurrent');
const gmpEst = document.getElementById('gmpTrackerEst');

function loadGmpTrackerPage() {
  populateCompanySelect(gmpSelect);
  if (allIpos.length > 0) {
    renderGmpData(allIpos[0].id);
  }
}

if (gmpSelect) {
  gmpSelect.addEventListener('change', () => {
    renderGmpData(gmpSelect.value);
  });
}

function renderGmpData(id) {
  const ipo = allIpos.find(x => x.id == id);
  if (!ipo) return;
  
  const gmpVal = ipo.gmp || 0;
  const maxPrice = ipo.price_band ? parseFloat(ipo.price_band.split('-')[1] || ipo.price_band.split('-')[0]) : 150;
  const estListing = maxPrice + gmpVal;
  
  gmpCurrent.textContent = `₹${gmpVal}`;
  gmpEst.textContent = `₹${estListing} (${gmpVal > 0 ? '+' : ''}${maxPrice > 0 ? Math.round((gmpVal/maxPrice)*100) : 0}%)`;
}

/**
 * --------------------------------------------------
 * 03 SUBSCRIPTION SUB-PAGE LOAD
 * --------------------------------------------------
 */
const subSelect = document.getElementById('subTrackerSelect');
const subBreakdown = document.getElementById('subTrackerBreakdown');

function loadSubTrackerPage() {
  populateCompanySelect(subSelect);
  if (allIpos.length > 0) {
    renderSubData(allIpos[0].id);
  }
}

if (subSelect) {
  subSelect.addEventListener('change', () => {
    renderSubData(subSelect.value);
  });
}

function renderSubData(id) {
  const ipo = allIpos.find(x => x.id == id);
  if (!ipo || !subBreakdown) return;
  
  const subMultiple = ipo.subscription_status || 0.0;
  
  // mock sub-category ratios
  const retail = Math.round(subMultiple * 0.8 * 10) / 10;
  const nii = Math.round(subMultiple * 1.2 * 10) / 10;
  const qib = Math.round(subMultiple * 1.5 * 10) / 10;
  
  subBreakdown.innerHTML = `
    <div class="glass-card">
      <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px;">Total Subscription</div>
      <div style="font-size: 26px; font-weight: 800; color: var(--primary); margin-bottom: 14px;">${subMultiple}x</div>
      
      <div style="display: flex; flex-direction: column; gap: 12px; border-top: 1px solid rgba(255,255,255,0.04); padding-top: 14px;">
        <div>
          <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
            <span>Retail Investor Category</span>
            <strong>${retail}x</strong>
          </div>
          <div style="height:6px; border-radius:3px; background:rgba(255,255,255,0.05); overflow:hidden;">
            <div style="height:100%; background:var(--primary); width:${Math.min((retail/5)*100, 100)}%;"></div>
          </div>
        </div>
        
        <div>
          <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
            <span>Non-Institutional (NII)</span>
            <strong>${nii}x</strong>
          </div>
          <div style="height:6px; border-radius:3px; background:rgba(255,255,255,0.05); overflow:hidden;">
            <div style="height:100%; background:var(--amber); width:${Math.min((nii/10)*100, 100)}%;"></div>
          </div>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
            <span>Qualified Institutional (QIB)</span>
            <strong>${qib}x</strong>
          </div>
          <div style="height:6px; border-radius:3px; background:rgba(255,255,255,0.05); overflow:hidden;">
            <div style="height:100%; background:var(--green); width:${Math.min((qib/20)*100, 100)}%;"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * --------------------------------------------------
 * 04 ALLOTMENT CALCULATOR
 * --------------------------------------------------
 */
const allotSelect = document.getElementById('allotCalcSelect');
const allotSubInput = document.getElementById('allotCalcSub');
const allotLotsInput = document.getElementById('allotCalcLots');
const runAllotBtn = document.getElementById('runAllotCalcBtn');
const allotResult = document.getElementById('allotCalcResult');
const allotPercent = document.getElementById('allotCalcPercent');
const allotProgressBar = document.getElementById('allotCalcProgressBar');
const allotNote = document.getElementById('allotCalcNote');

function loadAllotCalcPage() {
  populateCompanySelect(allotSelect);
  if (allIpos.length > 0) {
    const selectedIpo = allIpos[0];
    allotSubInput.value = selectedIpo.subscription_status || 2.5;
  }
  allotResult.style.display = 'none';
}

if (allotSelect) {
  allotSelect.addEventListener('change', () => {
    const ipo = allIpos.find(x => x.id == allotSelect.value);
    if (ipo) {
      allotSubInput.value = ipo.subscription_status || 2.5;
    }
  });
}

if (runAllotBtn) {
  runAllotBtn.addEventListener('click', () => {
    const subVal = parseFloat(allotSubInput.value) || 1.0;
    const lotsVal = parseInt(allotLotsInput.value) || 1;
    
    let probability = 100;
    if (subVal > 1.0) {
      probability = Math.round((1 / subVal) * 100);
    }
    
    if (lotsVal > 1 && subVal > 1.0) {
      allotNote.textContent = `Note: Since the Retail category is oversubscribed (${subVal}x), allotment is lottery-based. Bidding for more than 1 lot does NOT increase your probability of winning. Each investor gets maximum 1 lot.`;
    } else if (subVal <= 1.0) {
      allotNote.textContent = `Note: The Retail category is undersubscribed (${subVal}x). All valid applicants will receive allotment.`;
    } else {
      allotNote.textContent = `Note: Retail is oversubscribed by ${subVal}x. Probability of getting 1 lot is 1 in ${Math.ceil(subVal)}.`;
    }
    
    allotResult.style.display = 'block';
    allotPercent.textContent = `${probability}%`;
    allotProgressBar.style.width = `${probability}%`;
    
    if (probability > 60) {
      allotPercent.style.color = 'var(--green)';
      allotProgressBar.style.backgroundColor = 'var(--green)';
    } else if (probability > 25) {
      allotPercent.style.color = 'var(--amber)';
      allotProgressBar.style.backgroundColor = 'var(--amber)';
    } else {
      allotPercent.style.color = 'var(--red)';
      allotProgressBar.style.backgroundColor = 'var(--red)';
    }
  });
}

/**
 * --------------------------------------------------
 * 05 VALUATION COMPARATOR
 * --------------------------------------------------
 */
const valSelect = document.getElementById('valTrackerSelect');
const valStats = document.getElementById('valTrackerStats');

function loadValTrackerPage() {
  populateCompanySelect(valSelect);
  if (allIpos.length > 0) {
    renderValData(allIpos[0].id);
  }
}

if (valSelect) {
  valSelect.addEventListener('change', () => {
    renderValData(valSelect.value);
  });
}

function renderValData(id) {
  const ipo = allIpos.find(x => x.id == id);
  if (!ipo || !valStats) return;
  
  const pe = ipo.pe_ratio || '28.4';
  const peVal = parseFloat(pe) || 28.4;
  const sectorPe = (peVal * 0.85).toFixed(1);
  
  valStats.innerHTML = `
    <div class="glass-card">
      <h4 style="font-size: 14.5px; margin-bottom: 12px;">Financial Multiples</h4>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
        <div style="background: rgba(255,255,255,0.02); padding: 12px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Company P/E</div>
          <strong style="font-size:18px; color:var(--primary);">${pe}</strong>
        </div>
        
        <div style="background: rgba(255,255,255,0.02); padding: 12px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Industry P/E</div>
          <strong style="font-size:18px; color:#fff;">${sectorPe}</strong>
        </div>
        
        <div style="background: rgba(255,255,255,0.02); padding: 12px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">YoY Profit Growth</div>
          <strong style="font-size:18px; color:var(--green);">+14.8%</strong>
        </div>
        
        <div style="background: rgba(255,255,255,0.02); padding: 12px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Debt/Equity</div>
          <strong style="font-size:18px; color:#fff;">0.24</strong>
        </div>
      </div>
      
      <div style="margin-top:14px; border-top:1px solid rgba(255,255,255,0.04); padding-top:12px; font-size:12px; color:var(--text-muted); line-height:1.5;">
        ${peVal > parseFloat(sectorPe) ? 
          `<span style="color:var(--red); font-weight:700;">⚠️ Premium Valuation:</span> The company's P/E is higher than industry peers, meaning investors are paying a premium for this issue.` : 
          `<span style="color:var(--green); font-weight:700;">✅ Attractive Valuation:</span> Pricing is conservative/discounted compared to industry benchmarks, leaving room for post-listing gains.`
        }
      </div>
    </div>
  `;
}

/**
 * --------------------------------------------------
 * 06 LISTING SIMULATOR
 * --------------------------------------------------
 */
const simSelect = document.getElementById('simTrackerSelect');
const simPriceInput = document.getElementById('simTrackerPrice');
const simLotsInput = document.getElementById('simTrackerLots');
const runSimBtn = document.getElementById('runSimBtn');
const simResultCard = document.getElementById('simResultCard');
const simScenariosList = document.getElementById('simScenariosList');

function loadSimTrackerPage() {
  populateCompanySelect(simSelect);
  if (allIpos.length > 0) {
    const selectedIpo = allIpos[0];
    const maxPrice = selectedIpo.price_band ? parseFloat(selectedIpo.price_band.split('-')[1] || selectedIpo.price_band.split('-')[0]) : 150;
    const gmpVal = selectedIpo.gmp || 20;
    const premiumPct = Math.round((gmpVal / maxPrice) * 100) || 20;
    simPriceInput.value = premiumPct;
  }
  simResultCard.style.display = 'none';
}

if (simSelect) {
  simSelect.addEventListener('change', () => {
    const ipo = allIpos.find(x => x.id == simSelect.value);
    if (ipo) {
      const maxPrice = ipo.price_band ? parseFloat(ipo.price_band.split('-')[1] || ipo.price_band.split('-')[0]) : 150;
      const gmpVal = ipo.gmp || 20;
      const premiumPct = Math.round((gmpVal / maxPrice) * 100) || 20;
      simPriceInput.value = premiumPct;
    }
  });
}

if (runSimBtn) {
  runSimBtn.addEventListener('click', () => {
    const id = simSelect.value;
    const ipo = allIpos.find(x => x.id == id);
    if (!ipo) return;
    
    const maxPrice = ipo.price_band ? parseFloat(ipo.price_band.split('-')[1] || ipo.price_band.split('-')[0]) : 150;
    const lotSize = ipo.lot_size || 50;
    const inputLots = parseInt(simLotsInput.value) || 1;
    const premiumPct = parseFloat(simPriceInput.value) || 0;
    
    const appliedCost = maxPrice * lotSize * inputLots;
    const estimatedGains = appliedCost * (premiumPct / 100);
    const finalValue = appliedCost + estimatedGains;
    
    simResultCard.style.display = 'block';
    
    const scenarios = [
      { label: `Your Simulation (${premiumPct >= 0 ? '+' : ''}${premiumPct}%)`, value: estimatedGains, total: finalValue, color: premiumPct >= 0 ? 'var(--primary)' : 'var(--red)' },
      { label: 'Flat Listing (0%)', value: 0, total: appliedCost, color: 'var(--text-muted)' },
      { label: 'Bearish Listing (-15%)', value: -appliedCost * 0.15, total: appliedCost * 0.85, color: 'var(--red)' },
      { label: 'Blockbuster Listing (+50%)', value: appliedCost * 0.50, total: appliedCost * 1.50, color: 'var(--green)' }
    ];
    
    simScenariosList.innerHTML = scenarios.map(sc => `
      <div style="background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; border-left: 3px solid ${sc.color};">
        <div>
          <div style="font-size:12.5px; color:#fff; font-weight: 600;">${sc.label}</div>
          <div style="font-size:11px; color:var(--text-muted);">Investment: ₹${Math.round(appliedCost)}</div>
        </div>
        <strong style="color:${sc.value >= 0 ? 'var(--green)' : 'var(--red)'}; font-size:13.5px;">
          ${sc.value >= 0 ? '+' : ''}₹${Math.round(sc.value)}
        </strong>
      </div>
    `).join('');
  });
}

/**
 * --------------------------------------------------
 * 07 RISK & SIGNAL RADAR
 * --------------------------------------------------
 */
const riskSelect = document.getElementById('riskTrackerSelect');
const riskFactors = document.getElementById('riskTrackerFactors');

function loadRiskTrackerPage() {
  populateCompanySelect(riskSelect);
  if (allIpos.length > 0) {
    renderRiskData(allIpos[0].id);
  }
}

if (riskSelect) {
  riskSelect.addEventListener('change', () => {
    renderRiskData(riskSelect.value);
  });
}

function renderRiskData(id) {
  const ipo = allIpos.find(x => x.id == id);
  if (!ipo || !riskFactors) return;
  
  const score = ipo.genius_score || 50;
  const rec = ipo.recommendation || 'WATCH';
  
  let badgeColor = 'var(--amber)';
  if (rec === 'APPLY') badgeColor = 'var(--green)';
  if (rec === 'AVOID') badgeColor = 'var(--red)';
  
  riskFactors.innerHTML = `
    <div class="glass-card" style="text-align: center;">
      <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">Genius Confidence Score</div>
      <div class="gauge-score" style="color: ${badgeColor}; font-size:42px; margin-bottom:8px;">${score}</div>
      <span class="badge" style="background: ${badgeColor}22; color: ${badgeColor}; padding: 6px 14px; font-weight:700;">${rec}</span>
    </div>
    
    <div class="glass-card">
      <h4 style="font-size: 14px; margin-bottom: 12px;">Risk Dimension Breakdown</h4>
      
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div>
          <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
            <span>Valuation Premium Risk</span>
            <strong>High</strong>
          </div>
          <div style="height:6px; border-radius:3px; background:rgba(255,255,255,0.05); overflow:hidden;">
            <div style="height:100%; background:var(--red); width:80%;"></div>
          </div>
        </div>
        
        <div>
          <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
            <span>GMP Momentum</span>
            <strong>Strong</strong>
          </div>
          <div style="height:6px; border-radius:3px; background:rgba(255,255,255,0.05); overflow:hidden;">
            <div style="height:100%; background:var(--green); width:90%;"></div>
          </div>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
            <span>Market Float Risk</span>
            <strong>Low</strong>
          </div>
          <div style="height:6px; border-radius:3px; background:rgba(255,255,255,0.05); overflow:hidden;">
            <div style="height:100%; background:var(--green); width:35%;"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * --------------------------------------------------
 * 08 IPO HISTORY
 * --------------------------------------------------
 */
const historyBody = document.getElementById('historyTrackerBody');

function loadHistoryTrackerPage() {
  if (!historyBody) return;
  const historical = [
    { name: 'Speciality Medicines', price: '₹95', list: '₹145', gain: '+52.6%' },
    { name: 'Sunshine Pictures', price: '₹360', list: '₹429', gain: '+19.1%' },
    { name: 'CMPDI Ltd', price: '₹180', list: '₹225', gain: '+25.0%' },
    { name: 'Powerica Ltd', price: '₹548', list: '₹620', gain: '+13.1%' }
  ];
  
  historyBody.innerHTML = historical.map(item => `
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.02);">
      <td style="padding: 12px 10px; font-weight:600; color:#fff;">${item.name}</td>
      <td style="padding: 12px 10px; color:var(--text-muted);">${item.price}</td>
      <td style="padding: 12px 10px; color:#fff;">${item.list}</td>
      <td style="padding: 12px 10px; color:var(--green); font-weight:700;">${item.gain}</td>
    </tr>
  `).join('');
}

/**
 * --------------------------------------------------
 * 09 MY PORTFOLIO TRACKER
 * --------------------------------------------------
 */
const portfolioAddName = document.getElementById('portfolioAddName');
const portfolioAddLots = document.getElementById('portfolioAddLots');
const portfolioAddAmount = document.getElementById('portfolioAddAmount');
const portfolioAddStatus = document.getElementById('portfolioAddStatus');
const portfolioAddBtn = document.getElementById('portfolioAddBtn');
const portfolioBody = document.getElementById('portfolioTrackerBody');

function loadPortfolioTrackerPage() {
  renderPortfolioList();
}

if (portfolioAddBtn) {
  portfolioAddBtn.addEventListener('click', () => {
    const name = portfolioAddName.value.trim();
    const lots = parseInt(portfolioAddLots.value) || 1;
    const val = parseFloat(portfolioAddAmount.value) || 14000;
    const status = portfolioAddStatus.value || 'Applied';
    
    if (!name) {
      alert('Please fill in company name.');
      return;
    }
    
    let portfolio = JSON.parse(localStorage.getItem('ipo_genius_portfolio') || '[]');
    portfolio.push({ name, lots, val, status });
    localStorage.setItem('ipo_genius_portfolio', JSON.stringify(portfolio));
    
    portfolioAddName.value = '';
    portfolioAddLots.value = '1';
    portfolioAddAmount.value = '';
    
    renderPortfolioList();
  });
}

function renderPortfolioList() {
  if (!portfolioBody) return;
  const portfolio = JSON.parse(localStorage.getItem('ipo_genius_portfolio') || '[]');
  
  if (portfolio.length === 0) {
    portfolioBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; padding: 20px; color: var(--text-muted);">
          No active records tracked. Add your bids above!
        </td>
      </tr>
    `;
    return;
  }
  
  portfolioBody.innerHTML = portfolio.map((item, idx) => {
    let statColor = 'var(--primary)';
    if (item.status === 'Allotted') statColor = 'var(--green)';
    if (item.status === 'Not Allotted') statColor = 'var(--red)';
    
    return `
      <tr style="border-bottom: 1px solid rgba(255,255,255,0.02);">
        <td style="padding: 12px 10px; font-weight:600; color:#fff; display:flex; align-items:center; gap:8px;">
          <button onclick="removePortfolioItem(${idx})" style="background:transparent; border:none; color:var(--red); cursor:pointer; padding:0; display:flex; align-items:center;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
          ${item.name}
        </td>
        <td style="padding: 12px 10px; color:var(--text-muted);">${item.lots}</td>
        <td style="padding: 12px 10px; color:#fff;">₹${Math.round(item.val)}</td>
        <td style="padding: 12px 10px;"><span class="badge" style="background:${statColor}15; color:${statColor};">${item.status}</span></td>
      </tr>
    `;
  }).join('');
}

window.removePortfolioItem = function(idx) {
  let portfolio = JSON.parse(localStorage.getItem('ipo_genius_portfolio') || '[]');
  portfolio.splice(idx, 1);
  localStorage.setItem('ipo_genius_portfolio', JSON.stringify(portfolio));
  renderPortfolioList();
};

/**
 * --------------------------------------------------
 * 10 STOCK RESEARCH (AI REPORTS)
 * --------------------------------------------------
 */
const researchSelect = document.getElementById('researchTrackerSelect');
const researchCard = document.getElementById('researchTrackerCard');

function loadResearchTrackerPage() {
  populateCompanySelect(researchSelect);
  if (allIpos.length > 0) {
    renderResearchData(allIpos[0].id);
  }
}

if (researchSelect) {
  researchSelect.addEventListener('change', () => {
    renderResearchData(researchSelect.value);
  });
}

function renderResearchData(id) {
  const ipo = allIpos.find(x => x.id == id);
  if (!ipo || !researchCard) return;
  
  const overview = ipo.business_overview || 'No business description available.';
  const news = ipo.news_headlines || [];
  
  let newsHtml = `
    <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px;">Live Market News</div>
    <div style="text-align: center; color: var(--text-muted); font-size:12.5px; padding: 10px 0;">No active press releases found.</div>
  `;
  
  if (news.length > 0) {
    newsHtml = `
      <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">Live Market News</div>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        ${news.map(n => `
          <div style="background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px; font-size: 13px; color: #fff; line-height: 1.4;">
            ${n}
          </div>
        `).join('')}
      </div>
    `;
  }
  
  researchCard.innerHTML = `
    <div class="glass-card">
      <div style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px;">Business Model</div>
      <p style="font-size: 13px; color: #fff; line-height: 1.6; margin-bottom: 18px;">${overview}</p>
      
      <div style="border-top: 1px solid rgba(255,255,255,0.04); padding-top: 14px;">
        ${newsHtml}
      </div>
    </div>
  `;
}

/**
 * --------------------------------------------------
 * USER AUTHENTICATION HANDLERS
 * --------------------------------------------------
 */
function renderProfileUI() {
  if (currentUser) {
    authFormCard.style.display = 'none';
    profileStatusCard.style.display = 'block';
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
    
    document.getElementById('userBadge').textContent = currentUser.name.charAt(0).toUpperCase();
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('ipo_genius_token');
  
  authFormCard.style.display = 'block';
  profileStatusCard.style.display = 'none';
  document.getElementById('userBadge').textContent = 'G';
  
  document.getElementById('authName').value = '';
  document.getElementById('authEmail').value = '';
  document.getElementById('authPassword').value = '';
  
  watchlist = [];
}

document.getElementById('logoutBtn').addEventListener('click', logout);

/**
 * --------------------------------------------------
 * INITIALIZER
 * --------------------------------------------------
 */
const refreshBtn = document.getElementById('refreshDataBtn');
const refreshIcon = document.getElementById('refreshIcon');
let isRefreshing = false;

if (refreshBtn && refreshIcon) {
  refreshBtn.addEventListener('click', async () => {
    if (isRefreshing) return;
    isRefreshing = true;
    
    refreshIcon.style.transform = 'rotate(360deg)';
    refreshBtn.style.color = 'var(--primary)';
    
    try {
      console.log("[app] Triggering real-time manual data refresh...");
      const res = await fetch(`${API_BASE}/api/ipos/refresh`, { method: 'POST' });
      const json = await res.json();
      if (json && json.success) {
        await fetchIpos();
        renderIposList();
        console.log(`[app] Real-time data sync completed for ${json.count} IPOs.`);
      }
    } catch (err) {
      console.error("Real-time refresh trigger failed:", err);
    } finally {
      setTimeout(() => {
        refreshIcon.style.transform = 'rotate(0deg)';
        refreshBtn.style.color = 'var(--text-muted)';
        isRefreshing = false;
      }, 800);
    }
  });
}

async function init() {
  await fetchIpos();
  renderIposList();
  
  if (token) {
    await fetchProfile();
    await fetchWatchlist();
  }
}

init();
