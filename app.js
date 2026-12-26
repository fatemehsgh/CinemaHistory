// ========================================================
// CINELOG - APPLICATION CONTROLLER (REFINED VERSION)
// ========================================================

// Clean up initial sample movies so the user starts with a completely empty movie list
(function cleanInitialSampleMovies() {
  try {
    const cleanList = (key) => {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(m => !m.id || !m.id.startsWith('mov-init-'));
          localStorage.setItem(key, JSON.stringify(filtered));
        }
      }
    };
    cleanList('cinelog_movies');
    cleanList('cinelog_local_movies');


  } catch (e) {}
})();

const STATE = {
  token: localStorage.getItem('cinelog_token') || '',
  user: null,
  movies: [],
  filteredMovies: [],
  activeGenre: 'all',
  activeTab: 'all',
  currentRating: 9,
  viewMode: 'grid',
  selectedMovieForView: null,
  isEditMode: false
};

// Rating descriptors
const RATING_DESCRIPTORS = {
  10: "۱۰ / ۱۰ (شاهکار تکرارنشدنی)",
  9: "۹ / ۱۰ (فوق‌العاده و به‌یادماندنی)",
  8: "۸ / ۱۰ (بسیار عالی و دیدنی)",
  7: "۷ / ۱۰ (خیلی خوب و جذاب)",
  6: "۶ / ۱۰ (ارزش دیدن دارد)",
  5: "۵ / ۱۰ (متوسط و معمولی)",
  4: "۴ / ۱۰ (ضعیف)",
  3: "۳ / ۱۰ (خیلی ضعیف)",
  2: "۲ / ۱۰ (اتلاف وقت)",
  1: "۱ / ۱۰ (فاجعه)"
};

// DOM References
const DOM = {
  userProfileBtn: document.getElementById('userProfileBtn'),
  navUserName: document.getElementById('navUserName'),
  navUserAvatar: document.getElementById('navUserAvatar'),
  navUserSyncDot: document.getElementById('navUserSyncDot'),
  btnOpenAddMovie: document.getElementById('btnOpenAddMovie'),
  btnOpenStats: document.getElementById('btnOpenStats'),
  btnExportData: document.getElementById('btnExportData'),
  btnImportData: document.getElementById('btnImportData'),
  importFileInput: document.getElementById('importFileInput'),
  btnCreateDesktopShortcut: document.getElementById('btnCreateDesktopShortcut'),
  btnClearAllMovies: document.getElementById('btnClearAllMovies'),

  // Stats
  statCardAll: document.getElementById('statCardAll'),
  statCardTopRated: document.getElementById('statCardTopRated'),
  statCardThisYear: document.getElementById('statCardThisYear'),
  statCardFavorites: document.getElementById('statCardFavorites'),
  statTotalCount: document.getElementById('statTotalCount'),
  statAvgRating: document.getElementById('statAvgRating'),
  statThisYearCount: document.getElementById('statThisYearCount'),
  statFavoritesCount: document.getElementById('statFavoritesCount'),

  // Toolbar
  searchInput: document.getElementById('searchInput'),
  btnClearSearch: document.getElementById('btnClearSearch'),
  filterMediaType: document.getElementById('filterMediaType'),
  filterWatchYear: document.getElementById('filterWatchYear'),
  filterRating: document.getElementById('filterRating'),
  sortBy: document.getElementById('sortBy'),
  btnViewGrid: document.getElementById('btnViewGrid'),
  btnViewList: document.getElementById('btnViewList'),
  genrePillsContainer: document.getElementById('genrePillsContainer'),

  // Main list
  moviesContainer: document.getElementById('moviesContainer'),
  collectionsContainer: document.getElementById('collectionsContainer'),
  tabAllMovies: document.getElementById('tabAllMovies'),
  tabCollections: document.getElementById('tabCollections'),
  moviesCountBadge: document.getElementById('moviesCountBadge'),
  collectionsCountBadge: document.getElementById('collectionsCountBadge'),
  emptyState: document.getElementById('emptyState'),
  btnEmptyAdd: document.getElementById('btnEmptyAdd'),

  // Add / Edit Modal
  movieModal: document.getElementById('movieModal'),
  movieModalTitle: document.getElementById('movieModalTitle'),
  btnCloseMovieModal: document.getElementById('btnCloseMovieModal'),
  btnCancelMovieModal: document.getElementById('btnCancelMovieModal'),
  movieForm: document.getElementById('movieForm'),
  editMovieId: document.getElementById('editMovieId'),
  movieTitle: document.getElementById('movieTitle'),
  btnSearchOnline: document.getElementById('btnSearchOnline'),
  searchBtnText: document.getElementById('searchBtnText'),
  searchBtnSpinner: document.getElementById('searchBtnSpinner'),
  fetchResultsDropdown: document.getElementById('fetchResultsDropdown'),
  movieReleaseYear: document.getElementById('movieReleaseYear'),
  movieWatchYear: document.getElementById('movieWatchYear'),
  mediaTypeRadios: document.getElementById('mediaTypeRadios'),
  radioTypeMovie: document.getElementById('radioTypeMovie'),
  radioTypeSeries: document.getElementById('radioTypeSeries'),
  labelTypeMovie: document.getElementById('labelTypeMovie'),
  labelTypeSeries: document.getElementById('labelTypeSeries'),
  genreChipsContainer: document.getElementById('genreChipsContainer'),
  selectedGenresCounter: document.getElementById('selectedGenresCounter'),
  movieGenres: document.getElementById('movieGenres'),
  movieCollection: document.getElementById('movieCollection'),
  collectionSuggestionsList: document.getElementById('collectionSuggestionsList'),
  starRatingContainer: document.getElementById('starRatingContainer'),
  ratingDisplayBadge: document.getElementById('ratingDisplayBadge'),
  movieSynopsis: document.getElementById('movieSynopsis'),
  moviePoster: document.getElementById('moviePoster'),
  posterPreviewImg: document.getElementById('posterPreviewImg'),
  posterPlaceholderText: document.getElementById('posterPlaceholderText'),
  movieReview: document.getElementById('movieReview'),
  movieIsFavorite: document.getElementById('movieIsFavorite'),
  btnSubmitMovieText: document.getElementById('btnSubmitMovieText'),
  // Manual URL & poster
  movieManualUrl: document.getElementById('movieManualUrl'),
  btnFetchFromUrl: document.getElementById('btnFetchFromUrl'),
  fetchUrlBtnText: document.getElementById('fetchUrlBtnText'),
  fetchUrlBtnSpinner: document.getElementById('fetchUrlBtnSpinner'),
  moviePosterManual: document.getElementById('moviePosterManual'),
  btnApplyPosterUrl: document.getElementById('btnApplyPosterUrl'),
  moviePosterFile: document.getElementById('moviePosterFile'),
  btnBrowsePoster: document.getElementById('btnBrowsePoster'),
  posterFileNameLabel: document.getElementById('posterFileNameLabel'),

  // View Modal
  viewModal: document.getElementById('viewModal'),
  btnCloseViewModal: document.getElementById('btnCloseViewModal'),
  viewModalHero: document.getElementById('viewModalHero'),
  viewPosterImg: document.getElementById('viewPosterImg'),
  viewFavoriteBadge: document.getElementById('viewFavoriteBadge'),
  viewReleaseYearBadge: document.getElementById('viewReleaseYearBadge'),
  viewWatchYearBadge: document.getElementById('viewWatchYearBadge'),
  viewMovieTitle: document.getElementById('viewMovieTitle'),
  viewGenresContainer: document.getElementById('viewGenresContainer'),
  viewRatingNumber: document.getElementById('viewRatingNumber'),
  viewStarsContainer: document.getElementById('viewStarsContainer'),
  viewRatingDescriptor: document.getElementById('viewRatingDescriptor'),
  viewSynopsis: document.getElementById('viewSynopsis'),
  viewReviewSection: document.getElementById('viewReviewSection'),
  viewReviewText: document.getElementById('viewReviewText'),
  btnViewEdit: document.getElementById('btnViewEdit'),
  btnViewDelete: document.getElementById('btnViewDelete'),

  // Auth Modal
  authModal: document.getElementById('authModal'),
  btnCloseAuthModal: document.getElementById('btnCloseAuthModal'),
  authLoggedInView: document.getElementById('authLoggedInView'),
  authFormView: document.getElementById('authFormView'),
  authCurrentAvatar: document.getElementById('authCurrentAvatar'),
  authCurrentName: document.getElementById('authCurrentName'),
  authCurrentUsername: document.getElementById('authCurrentUsername'),
  authCurrentBio: document.getElementById('authCurrentBio'),
  tabLogin: document.getElementById('tabLogin'),
  tabRegister: document.getElementById('tabRegister'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  loginUsername: document.getElementById('loginUsername'),
  loginPassword: document.getElementById('loginPassword'),
  regName: document.getElementById('regName'),
  regEmail: document.getElementById('regEmail'),
  regUsername: document.getElementById('regUsername'),
  regPassword: document.getElementById('regPassword'),
  avatarPickerGrid: document.getElementById('avatarPickerGrid'),
  btnSwitchAccount: document.getElementById('btnSwitchAccount'),
  btnLogout: document.getElementById('btnLogout'),

  // Cloud Sync (Supabase)
  btnToggleCloudSync: document.getElementById('btnToggleCloudSync'),
  cloudSyncArrow: document.getElementById('cloudSyncArrow'),
  cloudSyncBody: document.getElementById('cloudSyncBody'),
  cloudSyncStatusText: document.getElementById('cloudSyncStatusText'),
  supabaseUrlInput: document.getElementById('supabaseUrlInput'),
  supabaseKeyInput: document.getElementById('supabaseKeyInput'),
  btnSaveCloudSync: document.getElementById('btnSaveCloudSync'),
  btnDisconnectCloudSync: document.getElementById('btnDisconnectCloudSync'),
  btnShareCloudSync: document.getElementById('btnShareCloudSync'),
  cloudQrBox: document.getElementById('cloudQrBox'),
  cloudQrImg: document.getElementById('cloudQrImg'),
  localNetworkBox: document.getElementById('localNetworkBox'),
  localNetworkUrl: document.getElementById('localNetworkUrl'),
  btnCopyNetworkUrl: document.getElementById('btnCopyNetworkUrl'),
  localQrWrapper: document.getElementById('localQrWrapper'),
  localNetworkQrImg: document.getElementById('localNetworkQrImg'),
  btnGoogleLogin: document.getElementById('btnGoogleLogin'),

  // Stats Modal
  statsModal: document.getElementById('statsModal'),
  btnCloseStatsModal: document.getElementById('btnCloseStatsModal'),
  ratingBarsContainer: document.getElementById('ratingBarsContainer'),
  yearsBarsContainer: document.getElementById('yearsBarsContainer'),
  topGenresContainer: document.getElementById('topGenresContainer'),

  toastContainer: document.getElementById('toastContainer')
};

// ========================================================
// TOAST NOTIFICATIONS
// ========================================================
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : (type === 'error' ? '✕' : 'ℹ')}</span>
    <span>${message}</span>
  `;
  DOM.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function toPersianDigits(num) {
  if (num === null || num === undefined) return '';
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, x => farsiDigits[x]);
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ========================================================
// SUPABASE CLOUD SYNC & CROSS-DEVICE CONTROLLER
// ========================================================
let supabaseClient = null;
let realtimeChannel = null;

function checkUrlHashConnection() {
  try {
    const hash = window.location.hash;
    if (hash && (hash.startsWith('#connect=') || hash.startsWith('#supabase='))) {
      let raw = '';
      if (hash.startsWith('#connect=')) {
        const encoded = hash.replace('#connect=', '');
        raw = decodeURIComponent(atob(encoded));
      } else {
        const encoded = hash.replace('#supabase=', '');
        raw = decodeURIComponent(atob(encoded));
      }
      const parsed = JSON.parse(raw);
      if (parsed.url && parsed.key) {
        localStorage.setItem('cinelog_supabase_url', parsed.url.trim());
        localStorage.setItem('cinelog_supabase_anon_key', parsed.key.trim());
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        showToast('اطلاعات اتصال ابری از لینک دریافت شد! در حال آماده‌سازی دیتابیس...', 'success');
        return true;
      }
    }
  } catch (e) {
    console.warn('Hash connect error:', e);
  }
  return false;
}

function getSupabaseConfig() {
  const globalConfig = window.CINELOG_CONFIG || {};
  const globalUrl = (globalConfig.supabaseUrl || '').trim();
  const globalKey = (globalConfig.supabaseAnonKey || '').trim();
  if (globalUrl && !globalUrl.includes('YOUR_PROJECT_ID') && globalKey && !globalKey.includes('YOUR_SUPABASE_ANON_KEY')) {
    return { url: globalUrl, key: globalKey };
  }
  return {
    url: (localStorage.getItem('cinelog_supabase_url') || '').trim(),
    key: (localStorage.getItem('cinelog_supabase_anon_key') || '').trim()
  };
}

function initSupabase() {
  checkUrlHashConnection();
  const { url, key } = getSupabaseConfig();
  if (url && key && window.supabase && typeof window.supabase.createClient === 'function') {
    try {
      supabaseClient = window.supabase.createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
      setupRealtimeSync();
      setupSupabaseAuth();
      return true;
    } catch (e) {
      console.error('Failed to init Supabase:', e);
      supabaseClient = null;
    }
  } else {
    supabaseClient = null;
  }
  return false;
}

let authListenerInitialized = false;
function setupSupabaseAuth() {
  if (!supabaseClient || authListenerInitialized) return;
  authListenerInitialized = true;

  try {
    supabaseClient.auth.onAuthStateChange(async (event, session) => {
      console.log('Supabase Auth Event:', event, session?.user?.email);
      if (session && session.user) {
        const u = session.user;
        const meta = u.user_metadata || {};
        const userObj = {
          id: u.id,
          email: u.email || '',
          name: meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'کاربر'),
          username: meta.user_name || meta.username || (u.email ? u.email.split('@')[0] : 'user'),
          avatar: meta.avatar_url || meta.picture || '🎬',
          isGoogle: u.app_metadata?.provider === 'google' || Boolean(meta.avatar_url),
          bio: 'دفترچه خاطرات سینمایی من'
        };

        STATE.user = userObj;
        STATE.token = session.access_token || ('token-' + u.id);
        localStorage.setItem('cinelog_user', JSON.stringify(userObj));
        localStorage.setItem('cinelog_token', STATE.token);
        updateUserUI();

        if (event === 'SIGNED_IN') {
          showToast(`خوش آمدید، ${userObj.name}! 🎬`, 'success');
        }

        await migrateLocalMoviesToSupabase(u.id);
        await loadMovies(false);
      } else if (event === 'SIGNED_OUT') {
        STATE.user = null;
        STATE.token = '';
        STATE.movies = [];
        STATE.filteredMovies = [];
        localStorage.removeItem('cinelog_user');
        localStorage.removeItem('cinelog_token');
        localStorage.removeItem('cinelog_movies');
        localStorage.removeItem('cinelog_local_movies');
        updateUserUI();
        renderMovies();
        updateStatsSummary();
      }
    });
  } catch (e) {
    console.warn('setupSupabaseAuth error:', e);
  }
}

function setupRealtimeSync() {
  if (!supabaseClient) return;
  try {
    if (realtimeChannel) {
      supabaseClient.removeChannel(realtimeChannel);
    }
    realtimeChannel = supabaseClient
      .channel('cinelog_movies_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'movies' }, async (payload) => {
        console.log('Realtime movie change detected:', payload);
        if (STATE.user) {
          await loadMovies(false);
        }
      })
      .subscribe();
  } catch (e) {
    console.warn('Realtime subscription error:', e);
  }
}

function movieToDb(m, userId) {
  const cleanGenres = Array.isArray(m.genres)
    ? m.genres.filter(g => typeof g === 'string' && g.trim() && !g.startsWith('__col:'))
    : [];
  const col = (m.collection || '').trim();
  if (col) cleanGenres.push('__col:' + col);

  const row = {
    id: m.id || ('mov-' + Date.now()),
    user_id: userId,
    title: m.title || '',
    release_year: m.releaseYear ? parseInt(m.releaseYear) : (m.release_year ? parseInt(m.release_year) : null),
    watch_year: m.watchYear ? parseInt(m.watchYear) : (m.watch_year ? parseInt(m.watch_year) : null),
    media_type: m.mediaType || m.media_type || 'movie',
    synopsis: m.synopsis || '',
    genres: cleanGenres,
    rating: m.rating !== undefined && m.rating !== null ? Number(m.rating) : null,
    poster: m.poster || '',
    review: m.review || '',
    is_favorite: Boolean(m.isFavorite || m.is_favorite),
    updated_at: new Date().toISOString()
  };
  if (m.createdAt || m.created_at) {
    row.created_at = m.createdAt || m.created_at;
  }
  return row;
}

// Save/update a single movie in Supabase reliably (falls back to delete+insert if UPDATE RLS policy is missing)
async function saveMovieToSupabase(movieObj, userId) {
  if (!supabaseClient || !userId) return { ok: false, error: null };
  const row = movieToDb(movieObj, userId);

  const { error: upsertErr } = await supabaseClient.from('movies').upsert([row]);
  if (!upsertErr) return { ok: true, error: null };

  console.warn('Supabase upsert failed, trying delete+insert fallback:', upsertErr);
  const { error: delErr } = await supabaseClient
    .from('movies')
    .delete()
    .eq('id', row.id)
    .eq('user_id', userId);

  if (!delErr) {
    const { error: insErr } = await supabaseClient.from('movies').insert([row]);
    if (!insErr) return { ok: true, error: null };
    return { ok: false, error: insErr };
  }

  return { ok: false, error: upsertErr };
}

function movieFromDb(row) {
  const rawGenres = Array.isArray(row.genres) ? row.genres : [];
  const colTag = rawGenres.find(g => typeof g === 'string' && g.startsWith('__col:'));
  return {
    id: row.id,
    title: row.title || '',
    releaseYear: row.release_year,
    watchYear: row.watch_year,
    mediaType: row.media_type || 'movie',
    synopsis: row.synopsis || '',
    genres: rawGenres.filter(g => typeof g === 'string' && !g.startsWith('__col:')),
    collection: colTag ? colTag.slice(6).trim() : '',
    rating: row.rating !== undefined && row.rating !== null ? Number(row.rating) : 0,
    poster: row.poster || '',
    review: row.review || '',
    isFavorite: Boolean(row.is_favorite),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function updateCloudStatusUI() {
  const { url, key } = getSupabaseConfig();
  if (DOM.supabaseUrlInput) DOM.supabaseUrlInput.value = url;
  if (DOM.supabaseKeyInput) DOM.supabaseKeyInput.value = key;

  if (url && key && supabaseClient) {
    if (DOM.cloudSyncStatusText) {
      DOM.cloudSyncStatusText.textContent = '🟢 متصل به ابر (Supabase) - همگام‌سازی بین تمام سیستم‌ها و گوشی فعال است';
      DOM.cloudSyncStatusText.className = 'cloud-status-text connected';
    }
    if (DOM.navUserSyncDot) {
      DOM.navUserSyncDot.classList.add('connected');
      DOM.navUserSyncDot.title = 'همگام‌سازی ابری فعال است';
    }
    if (DOM.btnDisconnectCloudSync) DOM.btnDisconnectCloudSync.style.display = 'block';
    if (DOM.btnShareCloudSync) DOM.btnShareCloudSync.style.display = 'block';
    renderCloudSyncQr();
  } else {
    if (DOM.cloudSyncStatusText) {
      DOM.cloudSyncStatusText.textContent = '⚪ آفلاین (حافظه محلی مرورگر)';
      DOM.cloudSyncStatusText.className = 'cloud-status-text disconnected';
    }
    if (DOM.navUserSyncDot) {
      DOM.navUserSyncDot.classList.remove('connected');
      DOM.navUserSyncDot.title = 'حالت محلی';
    }
    if (DOM.btnDisconnectCloudSync) DOM.btnDisconnectCloudSync.style.display = 'none';
    if (DOM.btnShareCloudSync) DOM.btnShareCloudSync.style.display = 'none';
    if (DOM.cloudQrBox) DOM.cloudQrBox.style.display = 'none';
  }
  checkLocalNetworkInfo();
}

function renderCloudSyncQr() {
  const { url, key } = getSupabaseConfig();
  if (url && key && DOM.cloudQrBox && DOM.cloudQrImg) {
    const payload = btoa(encodeURIComponent(JSON.stringify({ url, key })));
    const fullUrl = `${window.location.origin}${window.location.pathname}#connect=${payload}`;
    DOM.cloudQrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(fullUrl)}`;
    DOM.cloudQrBox.style.display = 'block';
  } else if (DOM.cloudQrBox) {
    DOM.cloudQrBox.style.display = 'none';
  }
}

async function checkLocalNetworkInfo() {
  if (IS_STATIC_HOST || !DOM.localNetworkBox) return;
  try {
    const res = await fetch('/api/network-info');
    if (!res.ok) return;
    const data = await res.json();
    if (data.ips && data.ips.length > 0) {
      const netUrl = `http://${data.ips[0]}:${data.port || 3000}`;
      if (DOM.localNetworkUrl) DOM.localNetworkUrl.textContent = netUrl;
      DOM.localNetworkBox.style.display = 'block';
      if (DOM.localNetworkQrImg && DOM.localQrWrapper) {
        DOM.localNetworkQrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(netUrl)}`;
        DOM.localQrWrapper.style.display = 'inline-flex';
      }
    }
  } catch (e) {}
}

async function fetchServerCloudConfig() {
  if (IS_STATIC_HOST) return;
  const { url, key } = getSupabaseConfig();
  if (url && key) return;
  try {
    const res = await fetch('/api/cloud-config');
    if (res.ok) {
      const data = await res.json();
      if (data.url && data.key) {
        localStorage.setItem('cinelog_supabase_url', data.url.trim());
        localStorage.setItem('cinelog_supabase_anon_key', data.key.trim());
        initSupabase();
        updateCloudStatusUI();
      }
    }
  } catch (e) {}
}

async function migrateLocalMoviesToSupabase(userId) {
  if (!supabaseClient || !userId) return;
  try {
    let localMovies = [];
    try {
      localMovies = JSON.parse(localStorage.getItem('cinelog_movies') || '[]');
    } catch (e) {}

    let deletedIds = new Set();
    try {
      deletedIds = new Set(JSON.parse(localStorage.getItem('cinelog_deleted_movie_ids') || '[]'));
    } catch (e) {}

    const validLocal = localMovies.filter(m => m && m.id && !deletedIds.has(m.id));
    if (validLocal.length === 0) return;

    // Fetch existing movie IDs from Supabase for this user
    const { data: existingRows } = await supabaseClient
      .from('movies')
      .select('id')
      .eq('user_id', userId);

    const existingIds = new Set((existingRows || []).map(r => r.id));
    const toUpload = validLocal.filter(m => !existingIds.has(m.id));

    if (toUpload.length > 0) {
      const rows = toUpload.map(m => movieToDb(m, userId));
      const { error: insertErr } = await supabaseClient.from('movies').upsert(rows);
      if (!insertErr) {
        showToast(`${toPersianDigits(rows.length)} فیلم شما به حساب ابری همگام‌سازی شد! ☁️`, 'success');
      } else {
        console.warn('Upsert migration error:', insertErr);
      }
    }
  } catch (e) {
    console.warn('Migration error:', e);
  }
}

// ========================================================
// AUTH & API CONTROLLER
// ========================================================
const IS_STATIC_HOST = window.location.hostname.includes('github.io') || 
                       window.location.protocol === 'file:' || 
                       window.location.hostname === '';

async function sha256Hex(str) {
  try {
    const enc = new TextEncoder();
    const buf = await crypto.subtle.digest('SHA-256', enc.encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    return '';
  }
}


async function localApiFallback(endpoint, method = 'GET', body = null) {
  const cleanEndpoint = endpoint.split('?')[0];

  // GET /api/me
  if (cleanEndpoint === '/api/me' && method === 'GET') {
    const userStr = localStorage.getItem('cinelog_user');
    if (userStr) {
      try {
        return { user: JSON.parse(userStr) };
      } catch (e) {}
    }
    return { user: null };
  }

  // POST /api/login
  if (cleanEndpoint === '/api/login' && method === 'POST') {
    const { username, password } = body || {};
    if (!username || !username.trim()) {
      throw new Error('لطفاً نام کاربری یا ایمیل خود را وارد کنید.');
    }
    if (!password || !password.trim()) {
      throw new Error('لطفاً رمز عبور خود را وارد کنید.');
    }

    const cleanUser = username.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem('cinelog_users') || '[]');
    let user = users.find(u => 
      (u.username && u.username.toLowerCase() === cleanUser) ||
      (u.email && u.email.toLowerCase() === cleanUser)
    );

    if (!user) {
      throw new Error('کاربری با این مشخصات یافت نشد. لطفاً ابتدا از تب ثبت‌نام حساب بسازید.');
    }

    let isMatch = false;
    if (user.passwordHash && user.passwordSalt) {
      const calculatedHash = await sha256Hex(password + user.passwordSalt);
      if (calculatedHash === user.passwordHash) {
        isMatch = true;
      }
    } else if (user.password && user.password === password) {
      isMatch = true;
    }

    if (!isMatch) {
      throw new Error('رمز عبور وارد شده نادرست است.');
    }

    const token = 'token-' + Date.now();
    localStorage.setItem('cinelog_token', token);
    localStorage.setItem('cinelog_user', JSON.stringify(user));
    return { token, user };
  }

  // POST /api/reset-password (Disabled for security)
  if (cleanEndpoint === '/api/reset-password' && method === 'POST') {
    throw new Error('تغییر رمز عبور بدون احراز هویت امکان‌پذیر نیست.');
  }

  // POST /api/register
  if (cleanEndpoint === '/api/register' && method === 'POST') {
    const { name, username, email, password, avatar } = body || {};
    if (!username || !username.trim()) {
      throw new Error('وارد کردن نام کاربری الزامی است.');
    }
    if (!password || password.length < 4) {
      throw new Error('رمز عبور باید حداقل ۴ کاراکتر باشد.');
    }

    const cleanUser = username.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem('cinelog_users') || '[]');
    if (users.some(u => u.username?.toLowerCase() === cleanUser)) {
      throw new Error('این نام کاربری قبلاً ثبت شده است. لطفاً وارد شوید یا نام دیگری انتخاب کنید.');
    }

    const salt = Math.random().toString(36).substring(2, 10);
    const passwordHash = await sha256Hex(password + salt);
    const user = {
      id: 'usr-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      name: name || username,
      username: username.trim(),
      email: (email || '').trim().toLowerCase(),
      passwordHash: passwordHash,
      passwordSalt: salt,
      avatar: avatar || '🎬',
      bio: 'دفترچه خاطرات سینمایی من',
      createdAt: new Date().toISOString()
    };
    users.push(user);
    localStorage.setItem('cinelog_users', JSON.stringify(users));

    const token = 'token-' + Date.now();
    localStorage.setItem('cinelog_token', token);
    localStorage.setItem('cinelog_user', JSON.stringify(user));
    return { token, user };
  }

  // POST /api/logout
  if (cleanEndpoint === '/api/logout') {
    localStorage.removeItem('cinelog_token');
    localStorage.removeItem('cinelog_user');
    return { success: true };
  }

  // GET /api/movies
  if (cleanEndpoint === '/api/movies' && method === 'GET') {
    let localMovies = [];
    try {
      localMovies = JSON.parse(localStorage.getItem('cinelog_movies') || localStorage.getItem('cinelog_local_movies') || '[]');
    } catch (err) {}
    return { movies: STATE.movies.length > 0 ? STATE.movies : localMovies };
  }

  // POST /api/movies
  if (cleanEndpoint === '/api/movies' && method === 'POST') {
    let movies = [];
    try {
      movies = JSON.parse(localStorage.getItem('cinelog_movies') || localStorage.getItem('cinelog_local_movies') || '[]');
    } catch (e) {}

    const newMovie = {
      id: body?.id || ('mov-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6)),
      userId: STATE.user?.id || 'usr-guest',
      ...body,
      createdAt: body?.createdAt || new Date().toISOString()
    };

    const existingIdx = movies.findIndex(m => m.id === newMovie.id);
    if (existingIdx !== -1) {
      movies[existingIdx] = newMovie;
    } else {
      movies.unshift(newMovie);
    }

    localStorage.setItem('cinelog_movies', JSON.stringify(movies));
    localStorage.setItem('cinelog_local_movies', JSON.stringify(movies));
    return { success: true, movie: newMovie };
  }

  // PUT /api/movies/:id
  if (cleanEndpoint.startsWith('/api/movies/') && method === 'PUT') {
    const id = cleanEndpoint.replace('/api/movies/', '');
    const movies = JSON.parse(localStorage.getItem('cinelog_movies') || '[]');
    const idx = movies.findIndex(m => m.id === id);
    if (idx !== -1) {
      movies[idx] = { ...movies[idx], ...body, updatedAt: new Date().toISOString() };
      localStorage.setItem('cinelog_movies', JSON.stringify(movies));
      localStorage.setItem('cinelog_local_movies', JSON.stringify(movies));
      return { success: true, movie: movies[idx] };
    }
    return { success: true };
  }

  // DELETE /api/movies/:id (Single)
  if (cleanEndpoint.startsWith('/api/movies/') && method === 'DELETE') {
    const id = cleanEndpoint.replace('/api/movies/', '');
    let movies = JSON.parse(localStorage.getItem('cinelog_movies') || '[]');
    movies = movies.filter(m => m.id !== id);
    localStorage.setItem('cinelog_movies', JSON.stringify(movies));
    localStorage.setItem('cinelog_local_movies', JSON.stringify(movies));

    try {
      const deletedIds = JSON.parse(localStorage.getItem('cinelog_deleted_movie_ids') || '[]');
      if (!deletedIds.includes(id)) deletedIds.push(id);
      localStorage.setItem('cinelog_deleted_movie_ids', JSON.stringify(deletedIds));
    } catch (e) {}

    return { success: true };
  }

  // DELETE /api/movies (Delete all)
  if (cleanEndpoint === '/api/movies' && method === 'DELETE') {
    localStorage.setItem('cinelog_movies', JSON.stringify([]));
    localStorage.setItem('cinelog_local_movies', JSON.stringify([]));
    return { success: true };
  }

  // GET /api/google-accounts (Disabled for security)
  if (cleanEndpoint === '/api/google-accounts') {
    return { accounts: [] };
  }

  // GET /api/google-config
  if (cleanEndpoint === '/api/google-config') {
    return { clientId: '' };
  }

  // POST /api/google-login (Strictly requires official Google credential token)
  if (cleanEndpoint === '/api/google-login') {
    if (!body || !body.credential) {
      throw new Error('ورود با گوگل نیازمند احراز هویت رسمی و توکن سرورهای گوگل است.');
    }

    let email = '';
    let name = '';
    let avatar = '🪐';
    let googleId = '';

    try {
      const parts = body.credential.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
        email = (payload.email || '').toLowerCase().trim();
        name = payload.name || payload.given_name || '';
        avatar = payload.picture || avatar;
        googleId = payload.sub || '';
      }
    } catch (e) {
      throw new Error('توکن گوگل نامعتبر است.');
    }

    if (!email) {
      throw new Error('ایمیل از توکن گوگل دریافت نشد.');
    }

    await syncCloudDatabase();
    const users = JSON.parse(localStorage.getItem('cinelog_users') || '[]');
    const baseUsername = email.split('@')[0];
    let user = users.find(u => 
      (googleId && u.googleId === googleId) ||
      (u.email && u.email.toLowerCase() === email)
    );

    if (!user) {
      user = {
        id: 'usr-google-' + Date.now(),
        name: name || baseUsername,
        username: baseUsername,
        email: email,
        avatar: avatar,
        googleId: googleId,
        isGoogle: true,
        bio: 'ورود با حساب گوگل 🎬',
        createdAt: new Date().toISOString()
      };
      users.push(user);
    } else {
      user.isGoogle = true;
      if (googleId && !user.googleId) user.googleId = googleId;
      if (!user.email) user.email = email;
      if (name && (!user.name || user.name === user.username)) user.name = name;
    }

    localStorage.setItem('cinelog_users', JSON.stringify(users));

    const token = 'token-google-' + Date.now();
    localStorage.setItem('cinelog_token', token);
    localStorage.setItem('cinelog_user', JSON.stringify(user));
    return { token, user };
  }

  // POST /api/create-desktop-shortcut
  if (cleanEndpoint === '/api/create-desktop-shortcut') {
    return { success: false, message: 'در نسخه وب می‌توانید این صفحه را بوکمارک کنید یا گزینه Install App را بزنید.' };
  }

  return { success: true };
}

async function apiCall(endpoint, method = 'GET', body = null) {
  if (IS_STATIC_HOST) {
    return await localApiFallback(endpoint, method, body);
  }

  const headers = { 'Content-Type': 'application/json' };
  if (STATE.token) {
    headers['Authorization'] = `Bearer ${STATE.token}`;
  }

  try {
    const res = await fetch(endpoint, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return await localApiFallback(endpoint, method, body);
    }
    const data = await res.json();
    return data;
  } catch (err) {
    return await localApiFallback(endpoint, method, body);
  }
}

async function initAuth() {
  initSupabase();

  if (supabaseClient) {
    try {
      const { data: { session } } = await supabaseClient.auth.getSession();
      if (session && session.user) {
        const u = session.user;
        const meta = u.user_metadata || {};
        STATE.user = {
          id: u.id,
          email: u.email || '',
          name: meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'کاربر'),
          username: meta.user_name || meta.username || (u.email ? u.email.split('@')[0] : 'user'),
          avatar: meta.avatar_url || meta.picture || '🎬',
          isGoogle: u.app_metadata?.provider === 'google' || Boolean(meta.avatar_url),
          bio: 'دفترچه خاطرات سینمایی من'
        };
        STATE.token = session.access_token || ('token-' + u.id);
        localStorage.setItem('cinelog_user', JSON.stringify(STATE.user));
        localStorage.setItem('cinelog_token', STATE.token);
        updateUserUI();
        await migrateLocalMoviesToSupabase(u.id);
        await loadMovies(true);
        return;
      } else {
        // If Supabase is connected but no active cloud session, clear legacy local mock accounts
        const cachedUser = localStorage.getItem('cinelog_user');
        if (cachedUser && cachedUser.includes('user-e969eb16')) {
          localStorage.removeItem('cinelog_user');
          localStorage.removeItem('cinelog_token');
        }
      }
    } catch (e) {
      console.warn('Supabase getSession error:', e);
    }
  }

  const storedToken = localStorage.getItem('cinelog_token');
  const storedUserStr = localStorage.getItem('cinelog_user');

  if (storedToken && storedUserStr) {
    try {
      STATE.token = storedToken;
      STATE.user = JSON.parse(storedUserStr);
      updateUserUI();
      await loadMovies(true);
      return;
    } catch (err) {
      STATE.token = '';
      STATE.user = null;
      localStorage.removeItem('cinelog_token');
      localStorage.removeItem('cinelog_user');
    }
  }

  STATE.token = '';
  STATE.user = null;
  updateUserUI();
  await loadMovies(true);
}

function updateUserUI() {
  if (STATE.user) {
    DOM.navUserName.textContent = STATE.user.name || STATE.user.username || 'کاربر';
    const avatar = STATE.user.avatar || '🎬';
    if (typeof avatar === 'string' && avatar.startsWith('http')) {
      DOM.navUserAvatar.innerHTML = `<img src="${escapeHTML(avatar)}" alt="avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;">`;
    } else {
      DOM.navUserAvatar.textContent = avatar;
    }

    DOM.authCurrentName.textContent = STATE.user.name || STATE.user.username;
    DOM.authCurrentUsername.textContent = STATE.user.email ? STATE.user.email : ('@' + (STATE.user.username || ''));
    if (typeof avatar === 'string' && avatar.startsWith('http')) {
      DOM.authCurrentAvatar.innerHTML = `<img src="${escapeHTML(avatar)}" alt="avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;">`;
    } else {
      DOM.authCurrentAvatar.textContent = avatar;
    }
    DOM.authCurrentBio.textContent = STATE.user.bio || 'دفترچه خاطرات سینمایی من';

    DOM.authLoggedInView.style.display = 'block';
    DOM.authFormView.style.display = 'none';
  } else {
    DOM.navUserName.textContent = 'ورود / ثبت‌نام';
    DOM.navUserAvatar.textContent = '👤';
    DOM.authLoggedInView.style.display = 'none';
    DOM.authFormView.style.display = 'block';
  }
  updateCloudStatusUI();
}

// ========================================================
// MOVIES DATA
// ========================================================
async function loadMovies(showLoading = true) {
  // 1. If Supabase is connected and user is logged in, fetch from cloud
  if (supabaseClient && STATE.user) {
    try {
      const { data, error } = await supabaseClient
        .from('movies')
        .select('*')
        .eq('user_id', STATE.user.id)
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        STATE.movies = data.map(movieFromDb);
        saveLocalMovies();
        populateDynamicFilters();
        applyFiltersAndSort();
        updateStatsSummary();
        return;
      }
    } catch (err) {
      console.warn('Supabase loadMovies error (falling back to cache):', err);
    }
  }

  // 2. Fallback to local storage (guest or offline)
  let localMovies = [];
  try {
    const raw = localStorage.getItem('cinelog_movies') || localStorage.getItem('cinelog_local_movies');
    if (raw) localMovies = JSON.parse(raw);
  } catch (e) {}

  let deletedIds = new Set();
  try {
    deletedIds = new Set(JSON.parse(localStorage.getItem('cinelog_deleted_movie_ids') || '[]'));
  } catch (e) {}

  if (Array.isArray(localMovies)) {
    STATE.movies = localMovies.filter(m => m && m.id && !deletedIds.has(m.id));
  } else {
    STATE.movies = [];
  }

  populateDynamicFilters();
  applyFiltersAndSort();
  updateStatsSummary();
}

function saveLocalMovies() {
  localStorage.setItem('cinelog_movies', JSON.stringify(STATE.movies));
  localStorage.setItem('cinelog_local_movies', JSON.stringify(STATE.movies));
}

// ========================================================
// RENDERING MOVIES
// ========================================================
function createMovieCard(movie, partNumber = null) {
  const card = document.createElement('div');
  card.className = 'movie-card';
  card.dataset.id = movie.id;

  const posterUrl = movie.poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80';
  const genresHtml = (movie.genres || []).map(g => `<span class="genre-tag">${escapeHTML(g)}</span>`).join('');
  const reviewHtml = movie.review ? `<div class="movie-card-review">💬 "${escapeHTML(movie.review)}"</div>` : '';
  const collectionBadgeHtml = movie.collection && partNumber === null
    ? `<button type="button" class="collection-chip-badge" data-collection-name="${escapeHTML(movie.collection)}" title="مشاهده در تب مجموعه‌ها">📚 ${escapeHTML(movie.collection)}</button>`
    : '';
  const partBadgeHtml = partNumber !== null
    ? `<span class="badge badge-part">قسمت ${toPersianDigits(partNumber)}</span>`
    : '';

  card.innerHTML = `
    <div class="movie-poster-box">
      <img src="${posterUrl}" alt="${escapeHTML(movie.title)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80'">
      <div class="poster-overlay">
        <div class="top-badges">
          ${partBadgeHtml}
          <span class="badge badge-year">${movie.releaseYear || ''}</span>
          <span class="badge badge-type">${movie.mediaType === 'series' ? '📺 سریال' : '🎬 فیلم'}</span>
          <button class="fav-star-btn ${movie.isFavorite ? 'is-fav' : ''}" title="نشان کردن به عنوان برگزیده" data-fav-id="${movie.id}">
            ${movie.isFavorite ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="card-rating-badge">
          <span>★</span>
          <span>${movie.rating} / ۱۰</span>
        </div>
      </div>
    </div>

    <div class="movie-card-content">
      <div class="movie-titles">
        <h3 class="movie-title-fa">${escapeHTML(movie.title)}</h3>
        ${collectionBadgeHtml}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div class="movie-genres-row">${genresHtml}</div>
        <span class="badge badge-watch">سالی که دیدم: ${toPersianDigits(movie.watchYear || '۱۴۰۳')}</span>
      </div>

      <p class="movie-synopsis-preview">${escapeHTML(movie.synopsis || 'بدون خلاصه')}</p>
      ${reviewHtml}
    </div>

    <div class="movie-card-actions">
      <button class="action-btn-small btn-view-card" data-view-id="${movie.id}">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
        مشاهده جزئیات
      </button>

      <div style="display: flex; gap: 8px;">
        <button class="action-btn-small btn-edit-card" data-edit-id="${movie.id}" title="ویرایش">
          ✏️
        </button>
        <button class="action-btn-small btn-del-card" data-del-id="${movie.id}" title="حذف">
          🗑️
        </button>
      </div>
    </div>
  `;

  card.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    openViewModal(movie);
  });

  return card;
}

function attachCardActionListeners(rootEl) {
  rootEl.querySelectorAll('.fav-star-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.favId);
    });
  });

  rootEl.querySelectorAll('.btn-view-card').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const movie = STATE.movies.find(m => m.id === btn.dataset.viewId);
      if (movie) openViewModal(movie);
    });
  });

  rootEl.querySelectorAll('.btn-edit-card').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const movie = STATE.movies.find(m => m.id === btn.dataset.editId);
      if (movie) openEditModal(movie);
    });
  });

  rootEl.querySelectorAll('.btn-del-card').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteMovie(btn.dataset.delId);
    });
  });

  rootEl.querySelectorAll('.collection-chip-badge').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setActiveMainTab('collections');
    });
  });
}

function setActiveMainTab(tab) {
  STATE.activeTab = tab === 'collections' ? 'collections' : 'all';
  if (DOM.tabAllMovies) DOM.tabAllMovies.classList.toggle('active', STATE.activeTab === 'all');
  if (DOM.tabCollections) DOM.tabCollections.classList.toggle('active', STATE.activeTab === 'collections');
  renderMovies();
}

function updateCollectionsCountBadge() {
  if (!DOM.collectionsCountBadge) return;
  const uniqueCols = new Set(
    STATE.movies.map(m => (m.collection || '').trim()).filter(Boolean)
  );
  DOM.collectionsCountBadge.textContent = toPersianDigits(uniqueCols.size);
}

function renderCollectionsView() {
  const colContainer = DOM.collectionsContainer;
  if (!colContainer) return;
  colContainer.innerHTML = '';

  const grouped = new Map();
  STATE.filteredMovies.forEach(m => {
    const col = (m.collection || '').trim();
    if (!col) return;
    if (!grouped.has(col)) grouped.set(col, []);
    grouped.get(col).push(m);
  });

  if (grouped.size === 0) {
    colContainer.style.display = 'flex';
    colContainer.innerHTML = `
      <div class="empty-state glass-card" style="width: 100%; display: flex;">
        <div class="empty-icon">📚</div>
        <h3>هنوز مجموعه یا دنباله‌ای ثبت نشده است!</h3>
        <p>برای وصل کردن فیلم‌های ۱، ۲، ۳ به هم، هر فیلم را ویرایش کنید و در فیلد «نام مجموعه / سری فیلم» یک اسم مشترک بنویسید (مثلاً <strong>365 Days</strong> یا <strong>هری پاتر</strong>).</p>
        <button type="button" class="btn btn-primary" id="btnBackToAllFromCollections">بازگشت به همه آثار</button>
      </div>
    `;
    document.getElementById('btnBackToAllFromCollections')?.addEventListener('click', () => setActiveMainTab('all'));
    return;
  }

  colContainer.style.display = 'flex';
  grouped.forEach((items, colName) => {
    // Sort parts chronologically by releaseYear (part 1, 2, 3...)
    const sorted = [...items].sort((a, b) => (a.releaseYear || 0) - (b.releaseYear || 0));
    const avg = (sorted.reduce((s, m) => s + (Number(m.rating) || 0), 0) / sorted.length).toFixed(1);

    const groupCard = document.createElement('section');
    groupCard.className = 'collection-group-card glass-card';
    groupCard.innerHTML = `
      <div class="collection-group-header">
        <div class="collection-group-title-wrap">
          <span class="collection-group-icon">📚</span>
          <h3 class="collection-group-title">${escapeHTML(colName)}</h3>
          <span class="count-badge">${toPersianDigits(sorted.length)} اثر</span>
        </div>
        <span class="collection-group-avg">★ میانگین: ${toPersianDigits(avg)} / ۱۰</span>
      </div>
      <div class="movies-grid collection-group-grid"></div>
    `;

    const grid = groupCard.querySelector('.collection-group-grid');
    sorted.forEach((m, i) => {
      grid.appendChild(createMovieCard(m, i + 1));
    });
    attachCardActionListeners(grid);
    colContainer.appendChild(groupCard);
  });
}

function renderMovies() {
  updateCollectionsCountBadge();
  const container = DOM.moviesContainer;
  const colContainer = DOM.collectionsContainer;
  const movies = STATE.filteredMovies;
  DOM.moviesCountBadge.textContent = toPersianDigits(movies.length);

  if (STATE.activeTab === 'collections') {
    container.style.display = 'none';
    DOM.emptyState.style.display = 'none';
    renderCollectionsView();
    return;
  }

  if (colContainer) colContainer.style.display = 'none';
  container.innerHTML = '';

  if (movies.length === 0) {
    container.style.display = 'none';
    DOM.emptyState.style.display = 'flex';
    return;
  }

  container.style.display = STATE.viewMode === 'list' ? 'flex' : 'grid';
  DOM.emptyState.style.display = 'none';

  movies.forEach(movie => {
    container.appendChild(createMovieCard(movie));
  });

  attachCardActionListeners(container);
}

// ========================================================
// FILTERS & SEARCH
// ========================================================
function populateDynamicFilters() {
  // 1. Dynamic watch-year options (includes current Shamsi year + all years present in user's movies)
  if (DOM.filterWatchYear) {
    const prevVal = DOM.filterWatchYear.value || 'all';
    const currentSYear = getCurrentShamsiYear();
    const yearSet = new Set([currentSYear, 1404, 1403, 1402, 1401, 1400]);
    STATE.movies.forEach(m => {
      const wy = parseInt(m.watchYear);
      if (wy >= 1400 && wy <= 1450) yearSet.add(wy);
    });
    const sortedYears = Array.from(yearSet).sort((a, b) => b - a);
    DOM.filterWatchYear.innerHTML = `<option value="all">همه سال‌ها</option>` +
      sortedYears.map(y => `<option value="${y}">${toPersianDigits(y)}</option>`).join('') +
      `<option value="older">قبل از ۱۴۰۰</option>`;
    if (Array.from(DOM.filterWatchYear.options).some(o => o.value === prevVal)) {
      DOM.filterWatchYear.value = prevVal;
    } else {
      DOM.filterWatchYear.value = 'all';
    }
  }

  // 2. Dynamic genre pills based on user's movies + core genres
  if (DOM.genrePillsContainer) {
    const coreGenres = ['درام', 'عاشقانه', 'فانتزی', 'کمدی', 'اکشن', 'هیجان‌انگیز', 'معمایی', 'جنایی', 'تاریخی', 'علمی‌تخیلی', 'انیمیشن', 'وحشت'];
    const genreSet = new Set(coreGenres);
    STATE.movies.forEach(m => {
      (m.genres || []).forEach(g => {
        const clean = (g || '').trim();
        if (clean) genreSet.add(clean);
      });
    });
    const currentActive = STATE.activeGenre || 'all';
    const pillsHtml = [`<button class="pill ${currentActive === 'all' ? 'active' : ''}" data-genre="all">همه ژانرها</button>`];
    genreSet.forEach(g => {
      pillsHtml.push(`<button class="pill ${currentActive === g ? 'active' : ''}" data-genre="${escapeHTML(g)}">${escapeHTML(g)}</button>`);
    });
    DOM.genrePillsContainer.innerHTML = pillsHtml.join('');
  }
}

function genreMatchesFilter(movieGenres, filterGenre) {
  const list = (movieGenres || []).map(g => (g || '').trim());
  if (filterGenre === 'عاشقانه' || filterGenre === 'رمانتیک') {
    return list.some(g => g.includes('عاشقانه') || g.includes('رمانتیک'));
  }
  if (filterGenre === 'هیجان‌انگیز' || filterGenre === 'هیجانی' || filterGenre === 'تریلر') {
    return list.some(g => g.includes('هیجان') || g.includes('تریلر'));
  }
  return list.some(g => g.includes(filterGenre));
}

function applyFiltersAndSort() {
  const query = (DOM.searchInput.value || '').trim().toLowerCase();
  const mediaTypeFilter = DOM.filterMediaType ? DOM.filterMediaType.value : 'all';
  const watchYearFilter = DOM.filterWatchYear.value;
  const ratingFilter = DOM.filterRating.value;
  const sort = DOM.sortBy.value;
  const genre = STATE.activeGenre;

  DOM.btnClearSearch.style.display = query ? 'block' : 'none';

  let list = [...STATE.movies];

  if (mediaTypeFilter !== 'all') {
    list = list.filter(m => (m.mediaType || 'movie') === mediaTypeFilter);
  }

  if (query) {
    list = list.filter(m => {
      const matchTitle = (m.title || '').toLowerCase().includes(query);
      const matchReview = (m.review || '').toLowerCase().includes(query);
      const matchSynopsis = (m.synopsis || '').toLowerCase().includes(query);
      const matchCollection = (m.collection || '').toLowerCase().includes(query);
      return matchTitle || matchReview || matchSynopsis || matchCollection;
    });
  }

  if (watchYearFilter !== 'all') {
    if (watchYearFilter === 'older') {
      list = list.filter(m => (m.watchYear || 1403) < 1400);
    } else {
      list = list.filter(m => (m.watchYear || '').toString() === watchYearFilter);
    }
  }

  if (ratingFilter !== 'all') {
    if (ratingFilter === 'fav') {
      list = list.filter(m => Boolean(m.isFavorite));
    } else {
      const minRating = parseFloat(ratingFilter);
      list = list.filter(m => (Number(m.rating) || 0) >= minRating);
    }
  }

  if (genre !== 'all') {
    list = list.filter(m => genreMatchesFilter(m.genres, genre));
  }

  list.sort((a, b) => {
    switch (sort) {
      case 'watchDateDesc': {
        const dy = (b.watchYear || 0) - (a.watchYear || 0);
        if (dy !== 0) return dy;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      case 'watchDateAsc': {
        const dy = (a.watchYear || 0) - (b.watchYear || 0);
        if (dy !== 0) return dy;
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      case 'ratingDesc': {
        const dr = (Number(b.rating) || 0) - (Number(a.rating) || 0);
        if (dr !== 0) return dr;
        return (b.watchYear || 0) - (a.watchYear || 0);
      }
      case 'ratingAsc': {
        const dr = (Number(a.rating) || 0) - (Number(b.rating) || 0);
        if (dr !== 0) return dr;
        return (a.watchYear || 0) - (b.watchYear || 0);
      }
      case 'releaseYearDesc':
        return (b.releaseYear || 0) - (a.releaseYear || 0);
      case 'releaseYearAsc':
        return (a.releaseYear || 0) - (b.releaseYear || 0);
      case 'titleAsc':
        return (a.title || '').localeCompare(b.title || '', 'fa');
      default:
        return 0;
    }
  });

  STATE.filteredMovies = list;
  renderMovies();
}

function getCurrentShamsiYear() {
  try {
    const formatted = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric' }).format(new Date());
    const year = parseInt(formatted.replace(/[^0-9]/g, ''));
    if (year >= 1390 && year <= 1450) return year;
  } catch (e) {}
  const gYear = new Date().getFullYear();
  return gYear - 621;
}

function updateStatsSummary() {
  const movies = STATE.movies;
  const total = movies.length;
  DOM.statTotalCount.textContent = toPersianDigits(total);

  if (total === 0) {
    DOM.statAvgRating.textContent = '۰.۰';
    DOM.statThisYearCount.textContent = '۰';
    DOM.statFavoritesCount.textContent = '۰';
    return;
  }

  const sumRating = movies.reduce((acc, m) => acc + (parseFloat(m.rating) || 0), 0);
  const avg = (sumRating / total).toFixed(1);
  DOM.statAvgRating.textContent = toPersianDigits(avg);

  const currentSYear = getCurrentShamsiYear();
  const thisYearCount = movies.filter(m => (m.watchYear || currentSYear) === currentSYear).length;
  DOM.statThisYearCount.textContent = toPersianDigits(thisYearCount);

  const favCount = movies.filter(m => m.isFavorite).length;
  DOM.statFavoritesCount.textContent = toPersianDigits(favCount);
}

// ========================================================
// LIVE INTERNET AUTO-FETCH ON TYPING MOVIE NAME
// ========================================================
let searchDebounceTimer = null;

function setupLiveMovieSearch() {
  DOM.movieTitle.addEventListener('input', (e) => {
    clearTimeout(searchDebounceTimer);
    const q = e.target.value.trim();
    if (!q || q.length < 2) {
      DOM.fetchResultsDropdown.style.display = 'none';
      return;
    }

    // Instant local curated check
    const localMatches = searchLocalMovies(q);
    if (localMatches.length > 0) {
      renderSearchDropdown(localMatches);
    }

    // Debounce live internet search
    searchDebounceTimer = setTimeout(() => {
      fetchMovieFromInternet(q);
    }, 350);
  });

  // Pressing Enter in title input triggers immediate search rather than premature form submit
  DOM.movieTitle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const q = DOM.movieTitle.value.trim();
      if (q) {
        fetchMovieFromInternet(q, true);
      }
    }
  });

  DOM.btnSearchOnline.addEventListener('click', () => {
    const q = DOM.movieTitle.value.trim();
    if (!q) {
      showToast('لطفاً نام فیلم را وارد کنید.', 'error');
      return;
    }
    fetchMovieFromInternet(q, true);
  });

  // Manual URL fetch button
  if (DOM.btnFetchFromUrl) {
    DOM.btnFetchFromUrl.addEventListener('click', async () => {
      const url = DOM.movieManualUrl?.value?.trim();
      if (!url) {
        showToast('لطفاً یک لینک IMDb، Wikipedia یا TMDB وارد کنید.', 'error');
        return;
      }
      if (DOM.fetchUrlBtnText) DOM.fetchUrlBtnText.style.display = 'none';
      if (DOM.fetchUrlBtnSpinner) DOM.fetchUrlBtnSpinner.style.display = 'inline-block';
      try {
        const data = await fetchFromManualUrl(url);
        if (data && data._needsSearch) {
          // Extracted title, do a regular search
          DOM.movieTitle.value = data.title;
          await fetchMovieFromInternet(data.title, true);
        } else if (data) {
          await applyMovieDetails(data);
          showToast(`اطلاعات از لینک با موفقیت بارگذاری شد!`, 'success');
        } else {
          showToast('اطلاعاتی از این لینک پیدا نشد. لینک را بررسی کنید.', 'error');
        }
      } catch (e) {
        showToast('خطا در دریافت اطلاعات از لینک.', 'error');
      } finally {
        if (DOM.fetchUrlBtnText) DOM.fetchUrlBtnText.style.display = 'inline';
        if (DOM.fetchUrlBtnSpinner) DOM.fetchUrlBtnSpinner.style.display = 'none';
      }
    });

    // Also trigger on Enter key
    DOM.movieManualUrl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); DOM.btnFetchFromUrl.click(); }
    });
  }

  // Manual poster URL apply button
  if (DOM.btnApplyPosterUrl) {
    DOM.btnApplyPosterUrl.addEventListener('click', () => {
      const url = DOM.moviePosterManual?.value?.trim();
      if (!url) { showToast('لطفاً لینک پوستر را وارد کنید.', 'error'); return; }
      DOM.moviePoster.value = url;
      updatePosterPreview(url);
      showToast('پوستر اعمال شد!', 'success');
    });
    DOM.moviePosterManual?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); DOM.btnApplyPosterUrl.click(); }
    });
    // Live preview on paste/input
    DOM.moviePosterManual?.addEventListener('input', (e) => {
      const url = e.target.value.trim();
      if (url.startsWith('http')) {
        DOM.moviePoster.value = url;
        updatePosterPreview(url);
      }
    });
  }

  // Browse file button for poster
  if (DOM.btnBrowsePoster) {
    DOM.btnBrowsePoster.addEventListener('click', () => {
      DOM.moviePosterFile?.click();
    });

    DOM.moviePosterFile?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('لطفاً یک فایل تصویری انتخاب کنید.', 'error');
        return;
      }
      if (DOM.posterFileNameLabel) DOM.posterFileNameLabel.textContent = 'در حال پردازش...';
      try {
        const dataUrl = await compressImageFile(file);
        DOM.moviePoster.value = dataUrl;
        updatePosterPreview(dataUrl);
        if (DOM.moviePosterManual) DOM.moviePosterManual.value = '';
        const shortName = file.name.length > 28 ? file.name.slice(0, 25) + '...' : file.name;
        if (DOM.posterFileNameLabel) DOM.posterFileNameLabel.textContent = shortName;
        showToast('پوستر از فایل بارگذاری شد!', 'success');
      } catch (err) {
        if (DOM.posterFileNameLabel) DOM.posterFileNameLabel.textContent = 'خطا در بارگذاری';
        showToast('خطا در پردازش تصویر.', 'error');
      }
    });
  }
}

function searchLocalMovies(query) {
  if (!window.CURATED_MOVIES) return [];
  const q = query.toLowerCase().trim();
  return window.CURATED_MOVIES.filter(m => {
    return (m.title && m.title.toLowerCase().includes(q)) ||
           (m.persianTitle && m.persianTitle.toLowerCase().includes(q));
  }).map(m => ({
    title: m.persianTitle || m.title,
    releaseYear: m.releaseYear,
    synopsis: m.synopsis,
    genres: m.genres,
    poster: m.poster
  }));
}

function parseYearSafe(val, fallbackText = '') {
  const toEn = (s) => String(s || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const raw = toEn(val);
  const m = raw.match(/\b(13\d\d|14\d\d|19\d\d|20\d\d)\b/);
  if (m) return parseInt(m[1], 10);
  if (fallbackText) {
    const fb = toEn(fallbackText);
    const fm = fb.match(/\b(13\d\d|14\d\d|19\d\d|20\d\d)\b/);
    if (fm) return parseInt(fm[1], 10);
  }
  return null;
}

// Direct JSONP IMDb suggestions (bypasses CORS without unreliable third-party proxies)
function fetchImdbSuggestJsonp(cleanQuery) {
  return new Promise((resolve) => {
    const clean = (cleanQuery || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!clean) { resolve(null); return; }
    const cbName = `imdb$${clean}`;
    const prev = window[cbName];
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      if (prev !== undefined) window[cbName] = prev;
      else try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(null);
    }, 4500);

    window[cbName] = (data) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(null);
    };

    script.src = `https://v2.sg.media-imdb.com/suggests/${clean[0]}/${clean}.json`;
    document.head.appendChild(script);
  });
}

// Direct client-side movie search for GitHub Pages (and offline/static host support)
async function searchMoviesOnlineDirect(query) {
  const q = query.trim();
  if (!q) return [];
  const cleanQ = q.toLowerCase();
  const isFarsi = /[\u0600-\u06FF]/.test(q);
  const results = [];

  function toEnDigits(str) {
    return (str || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  }

  function extractYear(desc, extract) {
    const text = toEnDigits((desc || '') + ' ' + (extract || ''));
    const exp = text.match(/(?:محصول|سال|اکران|منتشر(?:[\s\w‌]+)?)\s*(?:سال\s*)?(\d{4})/);
    if (exp) return parseInt(exp[1]);
    const dYear = toEnDigits(desc || '').match(/\b(13\d\d|14\d\d|19\d\d|20\d\d)\b/);
    if (dYear) return parseInt(dYear[1]);
    const m = text.match(/\b(13\d\d|14\d\d|19\d\d|20\d\d)\b/);
    return m ? parseInt(m[1]) : 2024;
  }

  function matchesQuery(title) {
    if (!title) return false;
    const cleanWord = cleanQ.replace(/[^a-z0-9\u0600-\u06FF]/gi, '');
    const cleanT = title.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/gi, '');
    return cleanT.includes(cleanWord) || cleanWord.includes(cleanT.slice(0, 3));
  }

  // 1. OMDB API (Open Movie Database - free, no key needed for basic search)
  if (!isFarsi) {
    const omdbKeys = ['aa9290ba', 'thewdb', 'fc1a1f65'];
    for (const apiKey of omdbKeys) {
      try {
        const omdbUrl = `https://www.omdbapi.com/?s=${encodeURIComponent(q)}&apikey=${apiKey}&type=`;
        const data = await fetch(omdbUrl, { signal: AbortSignal.timeout(4000) }).then(r => r.json()).catch(() => null);
        if (data && data.Search) {
          for (const item of data.Search.slice(0, 5)) {
            const isSeries = item.Type === 'series';
            results.push({
              title: item.Title,
              releaseYear: parseInt(item.Year) || new Date().getFullYear(),
              synopsis: '',
              poster: item.Poster && item.Poster !== 'N/A' ? item.Poster : '',
              mediaType: isSeries ? 'series' : 'movie',
              genres: [isSeries ? 'سریال' : 'درام'],
              imdbId: item.imdbID
            });
          }
          break; // got results, stop trying keys
        }
        if (data?.Error === 'Request limit reached!') continue;
        break;
      } catch (e) { continue; }
    }
  }

  // 2. IMDb Suggestions via JSONP (Gold standard for exact movie title autocomplete, no proxy needed)
  const cleanLatin = cleanQ.replace(/[^a-z0-9]/g, '');
  if (cleanLatin.length >= 2 && results.length < 5) {
    try {
      const data = await fetchImdbSuggestJsonp(cleanLatin);
      for (const it of (data?.d || [])) {
        if (it.qid === 'movie' || it.q === 'feature' || it.qid === 'tvSeries' || it.q === 'TV series') {
          if (matchesQuery(it.l)) {
            const isSeries = it.qid === 'tvSeries' || it.q === 'TV series';
            const posterUrl = Array.isArray(it.i) ? (it.i[0] || '') : (it.i?.imageUrl || '');
            if (!results.some(r => r.title?.toLowerCase() === it.l?.toLowerCase())) {
              results.push({
                title: it.l,
                releaseYear: parseYearSafe(it.y || it.yr || it.tl) || new Date().getFullYear(),
                synopsis: '',
                poster: posterUrl,
                mediaType: isSeries ? 'series' : 'movie',
                genres: [isSeries ? 'سریال' : 'درام'],
                imdbId: it.id
              });
            }
          }
        }
      }
    } catch (e) {}
  }

  // 3. Wikipedia OpenSearch (Title prefix search on Persian & English Wikipedia)
  if (results.length < 4) {
    const domain = isFarsi ? 'fa.wikipedia.org' : 'en.wikipedia.org';
    try {
      const opUrl = `https://${domain}/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=10&format=json&origin=*`;
      const opData = await fetch(opUrl, { signal: AbortSignal.timeout(3500) }).then(r => r.json());
      const titles = (opData[1] || []).filter(matchesQuery);
      for (const t of titles.slice(0, 4)) {
        try {
          const sumUrl = `https://${domain}/api/rest_v1/page/summary/${encodeURIComponent(t)}`;
          const s = await fetch(sumUrl, { signal: AbortSignal.timeout(2500) }).then(r => r.json());
          const isSeries = (s.description || '').includes('مجموعه تلویزیونی') || 
                           (s.description || '').toLowerCase().includes('television series') ||
                           t.includes('مجموعه تلویزیونی') || t.includes('(TV series)');
          const isFilm = isSeries || t.includes('فیلم') || t.includes('(film)') || 
                         (s.description || '').includes('فیلم') || 
                         (s.description || '').toLowerCase().includes('film') || 
                         (s.extract || '').includes('فیلم') || 
                         (s.extract || '').toLowerCase().includes('directed by');
          if (isFilm && s.type !== 'disambiguation') {
            const cleanTitle = s.title.replace(/\s*\(.*(فیلم|film|مجموعه تلویزیونی|tv series).*\)/i, '').trim();
            if (!results.some(r => r.title.toLowerCase() === cleanTitle.toLowerCase())) {
              const yMatch = extractYear(s.description, s.extract);
              const foundGenres = [];
              const fullText = ((s.description || '') + ' ' + (s.extract || '')).toLowerCase();
              if (/کمدی|comedy/.test(fullText)) foundGenres.push('کمدی');
              if (/اکشن|action/.test(fullText)) foundGenres.push('اکشن');
              if (/جنایی|crime/.test(fullText)) foundGenres.push('جنایی');
              if (/علمی[ -]تخیلی|sci-fi/.test(fullText)) foundGenres.push('علمی‌تخیلی');
              if (/وحشت|ترسناک|horror/.test(fullText)) foundGenres.push('وحشت');
              if (/هیجان|thriller/.test(fullText)) foundGenres.push('هیجان‌انگیز');
              if (/انیمیشن|animation/.test(fullText)) foundGenres.push('انیمیشن');
              if (/معمایی|mystery/.test(fullText)) foundGenres.push('معمایی');
              if (/ماجراجویی|adventure/.test(fullText)) foundGenres.push('ماجراجویی');
              if (/عاشقانه|romance/.test(fullText)) foundGenres.push('عاشقانه');
              if (/فانتزی|fantasy/.test(fullText)) foundGenres.push('فانتزی');
              if (/درام|drama/.test(fullText)) foundGenres.push('درام');
              if (foundGenres.length === 0) foundGenres.push(isSeries ? 'سریال' : 'درام');

              results.push({
                title: cleanTitle,
                releaseYear: yMatch || new Date().getFullYear(),
                synopsis: '',
                poster: s.thumbnail?.source || '',
                mediaType: isSeries ? 'series' : 'movie',
                genres: foundGenres
              });
            }
          }
        } catch (e) {}
      }
    } catch (e) {}
  }

  return results;
}

// ========================================================
// FETCH FROM MANUAL URL (IMDb / Wikipedia / TMDB link)
// ========================================================
async function fetchFromManualUrl(url) {
  if (!url || !url.trim()) return null;
  url = url.trim();

  const imdbMatch = url.match(/imdb\.com\/title\/(tt\d+)/i);
  const wikiMatch = url.match(/wikipedia\.org\/wiki\/([^?#]+)/i);
  const tmdbMovieMatch = url.match(/themoviedb\.org\/movie\/(\d+)/i);
  const tmdbTvMatch = url.match(/themoviedb\.org\/tv\/(\d+)/i);

  // --- IMDb ID → IMDb Suggestion (live title/poster) + OMDB (genre/plot) ---
  if (imdbMatch) {
    const imdbId = imdbMatch[1].toLowerCase();

    // Fetch live IMDb suggestion via JSONP (has up-to-date title like "Guarding Stars" & high-res poster)
    const fetchImdbLive = async () => {
      try {
        const res = await fetchImdbSuggestJsonp(imdbId);
        const item = (res?.d || []).find(it => (it.id || '').toLowerCase() === imdbId);
        if (item && item.l) {
          const posterUrl = Array.isArray(item.i) ? (item.i[0] || '') : (item.i?.imageUrl || '');
          return {
            title: item.l,
            releaseYear: parseYearSafe(item.y || item.yr || item.tl),
            poster: posterUrl,
            mediaType: (item.qid === 'tvSeries' || item.q === 'TV series') ? 'series' : 'movie'
          };
        }
      } catch (e) {}
      return null;
    };

    // Fetch OMDB details for plot & genres
    const fetchOmdbDetails = async () => {
      const omdbKeys = ['aa9290ba', 'thewdb', 'fc1a1f65', '5adf6251'];
      for (const apiKey of omdbKeys) {
        try {
          const omdbUrl = `https://www.omdbapi.com/?i=${imdbId}&plot=full&apikey=${apiKey}`;
          const data = await fetch(omdbUrl, { signal: AbortSignal.timeout(5000) }).then(r => r.json()).catch(() => null);
          if (data && data.Title && data.Response === 'True') return data;
          if (data?.Error === 'Request limit reached!') continue;
          break;
        } catch (e) { continue; }
      }
      return null;
    };

    const [liveImdb, omdbData] = await Promise.all([fetchImdbLive(), fetchOmdbDetails()]);

    if (liveImdb || omdbData) {
      const title = liveImdb?.title || omdbData?.Title || '';
      const releaseYear = liveImdb?.releaseYear || (omdbData?.Year ? parseInt(omdbData.Year) : null);
      const mediaType = liveImdb?.mediaType || (omdbData?.Type === 'series' ? 'series' : 'movie');
      const genres = omdbData?.Genre
        ? omdbData.Genre.split(',').map(g => translateGenreToPersian(g.trim())).filter(Boolean)
        : [];
      const plot = (omdbData?.Plot && omdbData.Plot !== 'N/A')
        ? await translateToPersian(omdbData.Plot)
        : '';

      let poster = liveImdb?.poster || (omdbData?.Poster && omdbData.Poster !== 'N/A' ? omdbData.Poster : '');
      if (!poster && title) {
        try {
          const wikiTitle = title + (releaseYear ? ` (${String(releaseYear).slice(0, 4)} film)` : ' (film)');
          const wikiSumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`;
          const ws = await fetch(wikiSumUrl, { signal: AbortSignal.timeout(3000) }).then(r => r.json()).catch(() => null);
          if (ws?.thumbnail?.source) poster = ws.thumbnail.source;
        } catch (e) {}
      }

      return {
        title,
        releaseYear,
        synopsis: plot,
        poster,
        mediaType,
        genres: genres.length ? genres : ['درام']
      };
    }
  }

  // --- TMDB Movie ---
  if (tmdbMovieMatch) {
    const tmdbId = tmdbMovieMatch[1];
    try {
      const tmdbFaUrl = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=4d4c68dbf6b88a8e4fb11e8a4b2b4b2b&language=fa-IR`;
      let data = await fetch(tmdbFaUrl, { signal: AbortSignal.timeout(5000) }).then(r => r.json()).catch(() => null);
      if (!data || (!data.title && !data.overview)) {
        const tmdbEnUrl = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=4d4c68dbf6b88a8e4fb11e8a4b2b4b2b&language=en-US`;
        data = await fetch(tmdbEnUrl, { signal: AbortSignal.timeout(5000) }).then(r => r.json()).catch(() => null);
      }
      if (data && data.title) {
        const genres = (data.genres || []).map(g => translateGenreToPersian(g.name));
        const poster = data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : '';
        return {
          title: data.title,
          releaseYear: parseYearSafe(data.release_date),
          synopsis: data.overview || '',
          poster,
          mediaType: 'movie',
          genres: genres.length ? genres : ['درام']
        };
      }
    } catch (e) {}
    // fallback: extract title from URL slug and search
    const slug = tmdbMovieMatch.input.split('/movie/')[1]?.replace(/\?.*/, '').replace(/-/g, ' ').replace(/^\d+\s*/, '').trim();
    if (slug) return { title: slug, _needsSearch: true };
  }

  // --- TMDB TV ---
  if (tmdbTvMatch) {
    const tmdbId = tmdbTvMatch[1];
    try {
      const tmdbFaUrl = `https://api.themoviedb.org/3/tv/${tmdbId}?api_key=4d4c68dbf6b88a8e4fb11e8a4b2b4b2b&language=fa-IR`;
      let data = await fetch(tmdbFaUrl, { signal: AbortSignal.timeout(5000) }).then(r => r.json()).catch(() => null);
      if (!data || (!data.name && !data.overview)) {
        const tmdbEnUrl = `https://api.themoviedb.org/3/tv/${tmdbId}?api_key=4d4c68dbf6b88a8e4fb11e8a4b2b4b2b&language=en-US`;
        data = await fetch(tmdbEnUrl, { signal: AbortSignal.timeout(5000) }).then(r => r.json()).catch(() => null);
      }
      if (data && data.name) {
        const genres = (data.genres || []).map(g => translateGenreToPersian(g.name));
        const poster = data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : '';
        return {
          title: data.name,
          releaseYear: parseYearSafe(data.first_air_date),
          synopsis: data.overview || '',
          poster,
          mediaType: 'series',
          genres: genres.length ? genres : ['درام']
        };
      }
    } catch (e) {}
  }

  // --- Wikipedia page ---
  if (wikiMatch) {
    const pageTitle = decodeURIComponent(wikiMatch[1]);
    const isFa = url.includes('fa.wikipedia');
    const domain = isFa ? 'fa.wikipedia.org' : 'en.wikipedia.org';
    try {
      const sumUrl = `https://${domain}/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
      const s = await fetch(sumUrl, { signal: AbortSignal.timeout(4000) }).then(r => r.json());
      if (s && s.title) {
        const isSeries = (s.description || '').toLowerCase().includes('television series') ||
                        (s.description || '').includes('مجموعه تلویزیونی');
        const cleanTitle = s.title.replace(/\s*\(.*(فیلم|film|مجموعه تلویزیونی|tv series).*\)/i, '').trim();
        const fullText = ((s.description || '') + ' ' + (s.extract || '')).toLowerCase();
        const foundGenres = [];
        if (/کمدی|comedy/.test(fullText)) foundGenres.push('کمدی');
        if (/اکشن|action/.test(fullText)) foundGenres.push('اکشن');
        if (/عاشقانه|romance/.test(fullText)) foundGenres.push('عاشقانه');
        if (/هیجان|thriller/.test(fullText)) foundGenres.push('هیجان‌انگیز');
        if (/فانتزی|fantasy/.test(fullText)) foundGenres.push('فانتزی');
        if (/درام|drama/.test(fullText)) foundGenres.push('درام');
        if (foundGenres.length === 0) foundGenres.push('درام');
        const extractedYear = parseYearSafe(s.description, s.extract);
        const story = extractPureStory(s.extract, isFa);
        const synopsis = story ? (isFa ? story : await translateToPersian(story)) : '';
        return {
          title: cleanTitle,
          releaseYear: extractedYear,
          synopsis,
          poster: s.thumbnail?.source || '',
          mediaType: isSeries ? 'series' : 'movie',
          genres: foundGenres
        };
      }
    } catch (e) {}
  }

  return null;
}

async function fetchMovieFromInternet(query, autoApplyFirst = false) {
  DOM.searchBtnSpinner.style.display = 'inline-block';
  DOM.searchBtnText.style.display = 'none';

  let results = searchLocalMovies(query);

  try {
    // If not static host, try local backend search API first
    if (!IS_STATIC_HOST) {
      try {
        const res = await fetch(`/api/search-movie?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.results && data.results.length) {
            data.results.forEach(item => {
              if (!results.some(r => r.title?.toLowerCase() === item.title?.toLowerCase())) {
                results.push(item);
              }
            });
          }
        }
      } catch (err) {}
    }

    // If static host (GitHub Pages) or local backend returned few/no results, run direct client search!
    if (results.length === 0 || IS_STATIC_HOST) {
      const onlineResults = await searchMoviesOnlineDirect(query);
      onlineResults.forEach(item => {
        if (!results.some(r => r.title?.toLowerCase() === item.title?.toLowerCase())) {
          results.push(item);
        }
      });
    }
  } catch (err) {
    console.log('Search error:', err);
  } finally {
    DOM.searchBtnSpinner.style.display = 'none';
    DOM.searchBtnText.style.display = 'inline';
  }

  if (results.length > 0) {
    renderSearchDropdown(results);
    if (autoApplyFirst) {
      applyMovieDetails(results[0]);
      DOM.fetchResultsDropdown.style.display = 'none';
      showToast(`فیلم «${results[0].title}» و سال ساخت (${results[0].releaseYear || 'نامشخص'}) خودکار بارگذاری شد!`, 'success');
    }
  } else {
    // Hide the dropdown completely so it never blocks or covers form inputs!
    DOM.fetchResultsDropdown.style.display = 'none';
    DOM.fetchResultsDropdown.innerHTML = '';
    if (autoApplyFirst) {
      showToast('فیلمی در اینترنت با این نام پیدا نشد؛ می‌توانید مشخصات و سال ساخت را دستی بنویسید.', 'info');
    }
  }
}

function renderSearchDropdown(results) {
  const dropdown = DOM.fetchResultsDropdown;
  dropdown.innerHTML = '';
  dropdown.style.display = 'block';

  // Dropdown header with close button
  const header = document.createElement('div');
  header.className = 'fetch-dropdown-header';
  header.innerHTML = `
    <span class="fetch-header-title">نتایج جستجو (${results.length} فیلم پیشنهادی):</span>
    <button type="button" class="btn-close-fetch" title="بستن این لیست">✕</button>
  `;
  header.querySelector('.btn-close-fetch').addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.style.display = 'none';
  });
  dropdown.appendChild(header);

  results.slice(0, 6).forEach(item => {
    const div = document.createElement('div');
    div.className = 'fetch-item';
    const thumb = item.poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=100&q=60';
    const yearText = item.releaseYear ? `سال ساخت: ${item.releaseYear}` : 'سال نامشخص';
    const typeLabel = item.mediaType === 'series' ? '📺 سریال' : '🎬 فیلم';
    const genreText = (item.genres && item.genres.length) ? (Array.isArray(item.genres) ? item.genres.join('، ') : item.genres) : 'درام';

    div.innerHTML = `
      <img src="${thumb}" class="fetch-thumb" alt="${escapeHTML(item.title)}" onerror="this.src='https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=100&q=60'">
      <div class="fetch-info">
        <span class="fetch-title">${escapeHTML(item.title)}</span>
        <span class="fetch-meta"><strong class="year-highlight">${yearText}</strong> • <span class="badge-type">${typeLabel}</span> • ${escapeHTML(genreText)}</span>
      </div>
      <button type="button" class="btn-select-movie-inline" title="انتخاب و پر کردن فرم">انتخاب</button>
    `;
    div.addEventListener('click', () => {
      applyMovieDetails(item);
      dropdown.style.display = 'none';
      showToast(`«${item.title}» (${typeLabel} ${item.releaseYear || ''}) انتخاب شد!`, 'success');
    });
    dropdown.appendChild(div);
  });
}

// Helper to translate any English text to Persian via Google Translate GTX API
async function translateToPersian(text) {
  if (!text || !text.trim()) return '';
  if (/[\u0600-\u06FF]/.test(text)) return text.trim();
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=fa&dt=t&q=${encodeURIComponent(text.slice(0, 1000))}`;
    const res = await fetch(url).then(r => r.json());
    if (res && res[0]) {
      const translated = res[0].map(x => x[0]).join('').trim();
      if (translated) return translated;
    }
  } catch (e) {}
  return text.trim();
}

function translateGenreToPersian(g) {
  if (!g) return 'سینمایی';
  const map = {
    'drama': 'درام',
    'comedy': 'کمدی',
    'action': 'اکشن',
    'adventure': 'ماجراجویی',
    'sci-fi': 'علمی‌تخیلی',
    'science fiction': 'علمی‌تخیلی',
    'horror': 'وحشت',
    'thriller': 'هیجان‌انگیز',
    'mystery': 'معمایی',
    'crime': 'جنایی',
    'animation': 'انیمیشن',
    'romance': 'عاشقانه',
    'romantic': 'عاشقانه',
    'fantasy': 'فانتزی',
    'family': 'خانوادگی',
    'biography': 'زندگی‌نامه‌ای',
    'documentary': 'مستند',
    'history': 'تاریخی',
    'war': 'جنگی',
    'music': 'موزیکال',
    'musical': 'موزیکال',
    'western': 'وسترن'
  };
  return map[g.toLowerCase().trim()] || g;
}

const STANDARD_GENRES = [
  'درام',
  'کمدی',
  'اکشن',
  'هیجان‌انگیز',
  'جنایی',
  'معمایی',
  'علمی‌تخیلی',
  'ماجراجویی',
  'وحشت',
  'عاشقانه',
  'انیمیشن',
  'فانتزی',
  'تاریخی',
  'جنگی',
  'مستند',
  'زندگی‌نامه‌ای',
  'خانوادگی',
  'موزیکال',
  'وسترن'
];

function initGenreChips() {
  const container = DOM.genreChipsContainer;
  if (!container) return;
  container.innerHTML = '';

  STANDARD_GENRES.forEach(g => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'genre-choice-chip';
    chip.dataset.genre = g;
    chip.innerHTML = `<span class="chip-check">✓</span><span>${g}</span>`;
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      chip.classList.toggle('active');
      updateSelectedGenresState();
    });
    container.appendChild(chip);
  });
}

function updateSelectedGenresState() {
  const selected = getSelectedGenres();
  if (DOM.movieGenres) DOM.movieGenres.value = selected.join('، ');
  if (DOM.selectedGenresCounter) {
    DOM.selectedGenresCounter.textContent = selected.length > 0 
      ? `${toPersianDigits(selected.length)} انتخاب شده` 
      : '۰ انتخاب شده';
  }
}

function getSelectedGenres() {
  if (!DOM.genreChipsContainer) return [];
  const chips = DOM.genreChipsContainer.querySelectorAll('.genre-choice-chip.active');
  return Array.from(chips).map(c => c.dataset.genre);
}

function setSelectedGenres(genres) {
  if (!DOM.genreChipsContainer) return;
  let list = [];
  if (Array.isArray(genres)) {
    list = genres;
  } else if (typeof genres === 'string') {
    list = genres.split(/[,،]+/).map(g => g.trim()).filter(Boolean);
  }

  // Ensure any custom/incoming genre is present as a chip
  list.forEach(g => {
    if (g) {
      let existing = DOM.genreChipsContainer.querySelector(`[data-genre="${g}"]`);
      if (!existing) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'genre-choice-chip active';
        chip.dataset.genre = g;
        chip.innerHTML = `<span class="chip-check">✓</span><span>${g}</span>`;
        chip.addEventListener('click', (e) => {
          e.preventDefault();
          chip.classList.toggle('active');
          updateSelectedGenresState();
        });
        DOM.genreChipsContainer.appendChild(chip);
      }
    }
  });

  const allChips = DOM.genreChipsContainer.querySelectorAll('.genre-choice-chip');
  allChips.forEach(chip => {
    const g = chip.dataset.genre;
    const isMatch = list.some(target => target.toLowerCase() === g.toLowerCase() || target.includes(g) || g.includes(target));
    chip.classList.toggle('active', isMatch);
  });
  updateSelectedGenresState();
}

function setMediaType(type) {
  const isSeries = type === 'series';
  if (DOM.radioTypeMovie) DOM.radioTypeMovie.checked = !isSeries;
  if (DOM.radioTypeSeries) DOM.radioTypeSeries.checked = isSeries;
  if (DOM.labelTypeMovie) DOM.labelTypeMovie.classList.toggle('active', !isSeries);
  if (DOM.labelTypeSeries) DOM.labelTypeSeries.classList.toggle('active', isSeries);

  const titleLabel = document.getElementById('movieTitleLabel');
  if (titleLabel) titleLabel.innerHTML = (isSeries ? 'نام سریال' : 'نام فیلم') + ' <span class="required">*</span>';

  const releaseYearLabel = document.getElementById('movieReleaseYearLabel');
  if (releaseYearLabel) releaseYearLabel.innerHTML = (isSeries ? 'سال شروع پخش سریال' : 'سال ساخت فیلم') + ' <span class="required">*</span>';

  const synopsisLabel = document.getElementById('movieSynopsisLabel');
  if (synopsisLabel) synopsisLabel.innerHTML = (isSeries ? 'خلاصه داستان سریال' : 'خلاصه داستان فیلم') + ' <span class="required">*</span>';

  const posterLabel = document.getElementById('posterLabel');
  if (posterLabel) posterLabel.innerHTML = (isSeries ? 'پوستر سریال' : 'پوستر فیلم') + ' <span class="badge-auto-field">بارگذاری خودکار</span>';

  const posterIconBig = document.getElementById('posterIconBig');
  if (posterIconBig) posterIconBig.textContent = isSeries ? '📺' : '🎬';

  const favLabel = document.getElementById('favCheckboxLabel');
  if (favLabel) favLabel.textContent = isSeries ? '❤️ افزودن به سریال‌های محبوب و برگزیده من' : '❤️ افزودن به فیلم‌های محبوب و برگزیده من';

  if (DOM.movieTitle) {
    DOM.movieTitle.placeholder = isSeries 
      ? 'نام سریال را بنویسید (مثلاً: Game of Thrones، زخم کاری، Breaking Bad...)'
      : 'نام فیلم را بنویسید (مثلاً: Inception، مارمولک، Dune...)';
  }
}

function getMediaType() {
  const checked = document.querySelector('input[name="mediaType"]:checked');
  return checked ? checked.value : 'movie';
}

function setupMediaTypeRadios() {
  if (DOM.radioTypeMovie) {
    DOM.radioTypeMovie.addEventListener('change', () => setMediaType('movie'));
  }
  if (DOM.radioTypeSeries) {
    DOM.radioTypeSeries.addEventListener('change', () => setMediaType('series'));
  }
  if (DOM.labelTypeMovie) {
    DOM.labelTypeMovie.addEventListener('click', () => setMediaType('movie'));
  }
  if (DOM.labelTypeSeries) {
    DOM.labelTypeSeries.addEventListener('click', () => setMediaType('series'));
  }
}

// Check if a text mainly talks about cast, crew, or production rather than the plot
function isActorOrProductionText(text) {
  if (!text) return true;
  return /با نقش‌آفرینی|به کارگردانی|بازیگران|ستارگان|starring|directed by|stars |screenplay by/i.test(text);
}

// Extract ONLY the pure story / plot section, filtering out actors, directors, box office, etc.
function extractPureStory(extract, isFa) {
  if (!extract) return '';
  const plotRegex = isFa 
    ? /==+\s*(?:خلاصه\s*(?:فیلم|داستان)?|داستان|موضوع)\s*==+([\s\S]*?)(?:\n==+ [^=]+ ==+|$)/i
    : /==+\s*(?:plot|premise|synopsis|storyline|story)\s*==+([\s\S]*?)(?:\n==+ [^=]+ ==+|$)/i;

  const match = extract.match(plotRegex);
  if (match && match[1]?.trim()) {
    let plot = match[1].trim();
    plot = plot.replace(/==+[^=]+==+/g, '').replace(/\n+/g, ' ').trim();
    const sentences = plot.split(/(?<=[.!?؟。])\s+/);
    let result = '';
    for (const s of sentences) {
      if ((result + ' ' + s).length > 500 && result.length > 80) break;
      result += (result ? ' ' : '') + s;
    }
    return result || plot.slice(0, 450);
  }

  // Fallback: If no explicit plot heading, take intro and strip cast/crew sentences
  let intro = extract.split(/\n==/)[0].trim();
  const sentences = intro.split(/(?<=[.!?؟。])\s+/);
  const cleanSentences = sentences.filter(s => {
    if (/\b(directed by|written by|produced by|starring|stars|premiered|screenplay|grossed|box office|distributed by|budget of)\b/i.test(s)) return false;
    if (/is a \d{4} .* (film|movie|series)/i.test(s) && !/(tells the story|follows|centers on|about)/i.test(s)) return false;
    if (/به کارگردانی|به نویسندگی|تهیه‌کنندگی|با بازی|نقش‌آفرینی|به ایفای نقش|در گیشه|توزیع‌شده|فیلم‌برداری|موسیقی متن/i.test(s)) return false;
    if (/یک فیلم .* (است که در سال|محصول سال)/i.test(s) && !/(داستان|روایت|درباره)/i.test(s)) return false;
    return true;
  });

  let cleanIntro = cleanSentences.join(' ').trim();
  return cleanIntro || intro.slice(0, 350);
}

// Fetch pure story/plot from Wikipedia (English or Persian) and translate if needed
async function fetchPureMovieStory(title, year) {
  if (!title) return '';
  const isFa = /[\u0600-\u06FF]/.test(title);
  const domains = isFa ? ['fa.wikipedia.org', 'en.wikipedia.org'] : ['en.wikipedia.org', 'fa.wikipedia.org'];

  for (const domain of domains) {
    const isDomainFa = domain.startsWith('fa');
    const cands = [];
    if (isDomainFa) {
      if (year) cands.push(`${title} (فیلم ${year})`);
      cands.push(`${title} (فیلم)`);
      cands.push(title);
    } else {
      if (year) cands.push(`${title} (${year} film)`);
      cands.push(`${title} (film)`);
      cands.push(title);
    }

    for (const cand of cands) {
      try {
        const url = `https://${domain}/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(cand)}&format=json&origin=*`;
        const res = await fetch(url, { signal: AbortSignal.timeout(3500) }).then(r => r.json());
        const page = Object.values(res.query?.pages || {})[0];
        if (page && page.extract && page.extract.length > 50) {
          const story = extractPureStory(page.extract, isDomainFa);
          if (story && story.trim().length > 25) {
            return isDomainFa ? story.trim() : await translateToPersian(story.trim());
          }
        }
      } catch (e) {}
    }
  }
  return '';
}

async function applyMovieDetails(data) {
  DOM.movieTitle.value = data.title || '';
  const parsedYear = parseYearSafe(data.releaseYear);
  if (parsedYear) {
    DOM.movieReleaseYear.value = parsedYear;
  } else if (data.imdbId) {
    try {
      const omdbRes = await fetch(`https://www.omdbapi.com/?i=${encodeURIComponent(data.imdbId)}&apikey=aa9290ba`, { signal: AbortSignal.timeout(3000) }).then(r => r.json()).catch(() => null);
      const y = parseYearSafe(omdbRes?.Year);
      DOM.movieReleaseYear.value = y || new Date().getFullYear();
    } catch (e) {
      DOM.movieReleaseYear.value = new Date().getFullYear();
    }
  } else {
    DOM.movieReleaseYear.value = new Date().getFullYear();
  }

  if (data.mediaType) {
    setMediaType(data.mediaType);
  }

  const checkDup = findDuplicateMovie(data.title || '', data.mediaType || getMediaType(), data.releaseYear || null, STATE.isEditMode ? DOM.editMovieId.value : '');
  if (checkDup && checkDup.exactYear) {
    showToast(`توجه: «${checkDup.movie.title}» قبلاً در لیست شما ثبت شده است!`, 'error');
  }

  if (data.genres && data.genres.length) {
    const genres = Array.isArray(data.genres) ? data.genres.map(translateGenreToPersian) : [translateGenreToPersian(data.genres)];
    setSelectedGenres(genres);
  }
  if (data.poster) {
    DOM.moviePoster.value = data.poster;
    updatePosterPreview(data.poster);
  }

  // Fetch pure movie story/plot (excluding actors, directors, production info)
  DOM.movieSynopsis.value = 'در حال دریافت خلاصه موضوع و داستان فیلم...';

  let story = '';
  if (data.synopsis && !isActorOrProductionText(data.synopsis) && data.synopsis.length > 35) {
    story = data.synopsis;
    if (!/[\u0600-\u06FF]/.test(story)) {
      story = await translateToPersian(story);
    }
  }

  if (!story) {
    story = await fetchPureMovieStory(data.title, data.releaseYear);
  }

  DOM.movieSynopsis.value = story || 'خلاصه موضوع و داستان این اثر ثبت نشده است.';
}

// Compress and resize an image File to a base64 data URL (max 400px wide, 80% JPEG)
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX_W = 400;
        const MAX_H = 600;
        let { width, height } = img;
        if (width > MAX_W) { height = Math.round(height * MAX_W / width); width = MAX_W; }
        if (height > MAX_H) { width = Math.round(width * MAX_H / height); height = MAX_H; }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function updatePosterPreview(url) {
  if (url && url.trim()) {
    DOM.posterPreviewImg.src = url.trim();
    DOM.posterPreviewImg.style.display = 'block';
    if (DOM.posterPlaceholderText) DOM.posterPlaceholderText.style.display = 'none';
    if (DOM.posterThumbPreview) DOM.posterThumbPreview.style.borderStyle = 'solid';
  } else {
    DOM.posterPreviewImg.style.display = 'none';
    if (DOM.posterPlaceholderText) DOM.posterPlaceholderText.style.display = 'flex';
    if (DOM.posterThumbPreview) DOM.posterThumbPreview.style.borderStyle = 'dashed';
  }
}

// ========================================================
// RATING SYSTEM ONLY VIA CLICKABLE STARS
// ========================================================
function setupStarRating() {
  const container = DOM.starRatingContainer;
  container.innerHTML = '';

  for (let i = 1; i <= 10; i++) {
    const star = document.createElement('span');
    star.className = 'star-interactive';
    star.textContent = '★';
    star.dataset.score = i;
    star.title = `${i} ستاره`;

    star.addEventListener('mouseenter', () => updateStarDisplay(i));
    star.addEventListener('mouseleave', () => updateStarDisplay(STATE.currentRating));
    star.addEventListener('click', () => {
      setRating(i);
    });

    container.appendChild(star);
  }

  setRating(9);
}

function setRating(score) {
  STATE.currentRating = score;
  updateStarDisplay(score);
  DOM.ratingDisplayBadge.textContent = `★ ${score} / ۱۰`;
}

function updateStarDisplay(score) {
  const stars = DOM.starRatingContainer.querySelectorAll('.star-interactive');
  stars.forEach((star, idx) => {
    if (idx < score) {
      star.classList.add('active');
    } else {
      star.classList.remove('active');
    }
  });
}

// ========================================================
// MODAL CONTROLS & SUBMIT
// ========================================================
function populateCollectionSuggestions() {
  if (!DOM.collectionSuggestionsList) return;
  const cols = Array.from(new Set(
    STATE.movies.map(m => (m.collection || '').trim()).filter(Boolean)
  )).sort((a, b) => a.localeCompare(b, 'fa'));
  DOM.collectionSuggestionsList.innerHTML = cols.map(c => `<option value="${escapeHTML(c)}"></option>`).join('');
}

function openAddModal() {
  if (!STATE.user) {
    showToast('برای ثبت فیلم، لطفاً ابتدا وارد حساب کاربری خود شوید یا حساب جدید بسازید.', 'info');
    DOM.authModal.classList.add('open');
    return;
  }
  STATE.isEditMode = false;
  DOM.editMovieId.value = '';
  DOM.movieModalTitle.textContent = 'ثبت فیلم در تاریخچه';
  DOM.btnSubmitMovieText.textContent = 'ذخیره در تاریخچه';
  DOM.movieForm.reset();
  populateCollectionSuggestions();

  DOM.movieReleaseYear.value = new Date().getFullYear();
  DOM.movieWatchYear.value = getCurrentShamsiYear();
  setMediaType('movie');
  setSelectedGenres(['درام']);
  setRating(9);
  updatePosterPreview('');
  DOM.fetchResultsDropdown.style.display = 'none';
  if (DOM.movieManualUrl) DOM.movieManualUrl.value = '';
  if (DOM.moviePosterManual) DOM.moviePosterManual.value = '';
  if (DOM.moviePosterFile) DOM.moviePosterFile.value = '';
  if (DOM.posterFileNameLabel) DOM.posterFileNameLabel.textContent = 'فایلی انتخاب نشده';
  if (DOM.movieCollection) DOM.movieCollection.value = '';

  DOM.movieModal.classList.add('open');
  DOM.movieTitle.focus();
}

function openEditModal(movie) {
  STATE.isEditMode = true;
  DOM.editMovieId.value = movie.id;
  DOM.movieModalTitle.textContent = 'ویرایش فیلم / سریال';
  DOM.btnSubmitMovieText.textContent = 'ذخیره تغییرات';
  populateCollectionSuggestions();

  DOM.movieTitle.value = movie.title || '';
  DOM.movieReleaseYear.value = movie.releaseYear || new Date().getFullYear();
  DOM.movieWatchYear.value = movie.watchYear || getCurrentShamsiYear();
  setMediaType(movie.mediaType || 'movie');
  setSelectedGenres(movie.genres || ['درام']);
  DOM.movieSynopsis.value = movie.synopsis || '';
  DOM.moviePoster.value = movie.poster || '';
  DOM.movieReview.value = movie.review || '';
  DOM.movieIsFavorite.checked = !!movie.isFavorite;
  if (DOM.movieCollection) DOM.movieCollection.value = movie.collection || '';
  if (DOM.movieManualUrl) DOM.movieManualUrl.value = '';
  if (DOM.moviePosterManual) DOM.moviePosterManual.value = (movie.poster && movie.poster.startsWith('http')) ? movie.poster : '';
  if (DOM.moviePosterFile) DOM.moviePosterFile.value = '';
  if (DOM.posterFileNameLabel) DOM.posterFileNameLabel.textContent = 'فایلی انتخاب نشده';

  setRating(movie.rating || 9);
  updatePosterPreview(movie.poster);

  DOM.movieModal.classList.add('open');
}

function closeMovieModal() {
  DOM.movieModal.classList.remove('open');
  DOM.fetchResultsDropdown.style.display = 'none';
}

function normalizeTitleParts(rawTitle) {
  if (!rawTitle) return [];
  const norm = (s) => s
    .toLowerCase()
    .replace(/[\u200c\u200f]/g, ' ')
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[^a-z0-9\u0600-\u06FF]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = String(rawTitle).split('|').map(norm).filter(Boolean);
  const full = norm(String(rawTitle).replace(/\|/g, ' '));
  if (full && !parts.includes(full)) parts.push(full);
  return parts;
}

function findDuplicateMovie(title, mediaType, releaseYear, excludeId = '') {
  const inputParts = normalizeTitleParts(title);
  if (inputParts.length === 0) return null;

  let sameTitleDiffYear = null;
  for (const m of STATE.movies) {
    if (excludeId && m.id === excludeId) continue;
    const mType = m.mediaType || 'movie';
    if (mType !== mediaType) continue;

    const existingParts = normalizeTitleParts(m.title);
    const hasTitleMatch = inputParts.some(p => existingParts.includes(p));
    if (!hasTitleMatch) continue;

    if (!releaseYear || !m.releaseYear || Number(m.releaseYear) === Number(releaseYear)) {
      return { movie: m, exactYear: true };
    }
    if (!sameTitleDiffYear) {
      sameTitleDiffYear = { movie: m, exactYear: false };
    }
  }
  return sameTitleDiffYear;
}

async function handleMovieFormSubmit(e) {
  e.preventDefault();

  const title = DOM.movieTitle.value.trim();
  const releaseYear = parseInt(DOM.movieReleaseYear.value) || new Date().getFullYear();
  const watchYear = parseInt(DOM.movieWatchYear.value) || getCurrentShamsiYear();
  const mediaType = getMediaType();

  const excludeId = STATE.isEditMode ? DOM.editMovieId.value : '';
  const dup = findDuplicateMovie(title, mediaType, releaseYear, excludeId);
  if (dup) {
    const typeText = mediaType === 'series' ? 'سریال' : 'فیلم';
    if (dup.exactYear) {
      showToast(`این ${typeText} («${dup.movie.title}») قبلاً در تاریخچه شما ثبت شده است و امکان ثبت تکراری وجود ندارد.`, 'error');
      return;
    }
    const okToSaveDiffYear = confirm(
      `${typeText}ی با نام مشابه «${dup.movie.title}» (سال ${dup.movie.releaseYear}) قبلاً در تاریخچه شما ثبت شده است.\nآیا مطمئن هستید که این نسخه متفاوتی است؟`
    );
    if (!okToSaveDiffYear) return;
  }
  let genres = getSelectedGenres();
  if (!genres || genres.length === 0) genres = [mediaType === 'series' ? 'سریال' : 'درام'];
  const synopsis = DOM.movieSynopsis.value.trim();
  const rating = STATE.currentRating;
  const poster = DOM.moviePoster.value.trim() || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80';
  const review = DOM.movieReview.value.trim();
  const isFavorite = DOM.movieIsFavorite.checked;
  const collection = DOM.movieCollection ? DOM.movieCollection.value.trim() : '';

  const payload = {
    title,
    releaseYear,
    watchYear,
    mediaType,
    synopsis,
    genres,
    collection,
    rating,
    poster,
    review,
    isFavorite
  };

  const submitBtn = document.getElementById('btnSubmitMovie');
  const prevBtnDisabled = submitBtn ? submitBtn.disabled : false;
  if (submitBtn) submitBtn.disabled = true;

  try {
    if (STATE.isEditMode) {
      const id = DOM.editMovieId.value;
      const idx = STATE.movies.findIndex(m => m.id === id);
      if (idx !== -1) {
        STATE.movies[idx] = { ...STATE.movies[idx], ...payload, updatedAt: new Date().toISOString() };
      }
      saveLocalMovies();
      applyFiltersAndSort();
      updateStatsSummary();

      if (supabaseClient && STATE.user && idx !== -1) {
        const { ok, error: updErr } = await saveMovieToSupabase(STATE.movies[idx], STATE.user.id);
        if (!ok) {
          console.error('Supabase update error:', updErr);
          showToast('هشدار: تغییرات روی سرور ذخیره نشد (' + (updErr?.message || 'خطای دسترسی') + ')', 'error');
          return;
        }
      }

      closeMovieModal();
      showToast('مشخصات فیلم با موفقیت ویرایش و ذخیره شد.', 'success');

      if (!IS_STATIC_HOST) {
        apiCall(`/api/movies/${id}`, 'PUT', payload).catch(e => console.warn(e));
      }
    } else {
      const movieObj = {
        id: 'mov-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        userId: STATE.user?.id || 'usr-guest',
        ...payload,
        createdAt: new Date().toISOString()
      };

      STATE.movies.unshift(movieObj);
      saveLocalMovies();
      applyFiltersAndSort();
      updateStatsSummary();

      if (supabaseClient && STATE.user) {
        const { ok, error: insErr } = await saveMovieToSupabase(movieObj, STATE.user.id);
        if (!ok) {
          console.error('Supabase movie insert error:', insErr);
          showToast('هشدار در ذخیره ابری: ' + (insErr?.message || ''), 'error');
          return;
        }
      } else {
        showToast('فیلم به صورت محلی ذخیره شد. برای دسترسی از گوشی وارد حساب شوید.', 'info');
      }

      closeMovieModal();
      if (supabaseClient && STATE.user) {
        showToast(`فیلم «${title}» با موفقیت در تاریخچه ذخیره شد!`, 'success');
      }

      if (!IS_STATIC_HOST) {
        apiCall('/api/movies', 'POST', movieObj).catch(e => console.warn(e));
      }
    }
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    if (submitBtn) submitBtn.disabled = prevBtnDisabled;
  }
}

// ========================================================
// VIEW DETAILS MODAL
// ========================================================
function openViewModal(movie) {
  STATE.selectedMovieForView = movie;

  DOM.viewModalHero.style.backgroundImage = `url('${movie.poster || ''}')`;
  DOM.viewPosterImg.src = movie.poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80';
  DOM.viewFavoriteBadge.style.display = movie.isFavorite ? 'block' : 'none';

  const typeText = movie.mediaType === 'series' ? '📺 سریال' : '🎬 فیلم';
  DOM.viewReleaseYearBadge.textContent = `${typeText} • سال ساخت: ${movie.releaseYear || 'نامشخص'}`;
  DOM.viewWatchYearBadge.textContent = `سالی که دیدم: ${toPersianDigits(movie.watchYear || getCurrentShamsiYear())}`;
  DOM.viewMovieTitle.textContent = movie.title;

  DOM.viewGenresContainer.innerHTML = (movie.genres || []).map(g => `<span class="genre-tag">${g}</span>`).join('');

  DOM.viewRatingNumber.textContent = movie.rating;
  const numStars = Math.round(movie.rating || 0);
  DOM.viewStarsContainer.textContent = '★'.repeat(numStars) + '☆'.repeat(10 - numStars);
  DOM.viewRatingDescriptor.textContent = RATING_DESCRIPTORS[movie.rating] || `${movie.rating} از ۱۰`;

  DOM.viewSynopsis.textContent = movie.synopsis || 'خلاصه داستانی ثبت نشده است.';

  if (movie.review) {
    DOM.viewReviewSection.style.display = 'flex';
    DOM.viewReviewText.textContent = `"${movie.review}"`;
  } else {
    DOM.viewReviewSection.style.display = 'none';
  }

  DOM.viewModal.classList.add('open');
}

function closeViewModal() {
  DOM.viewModal.classList.remove('open');
}

// ========================================================
// FAVORITE & DELETE
// ========================================================
async function toggleFavorite(id) {
  const movie = STATE.movies.find(m => m.id === id);
  if (!movie) return;

  const newFavState = !movie.isFavorite;
  movie.isFavorite = newFavState;
  movie.updatedAt = new Date().toISOString();
  saveLocalMovies();

  if (supabaseClient && STATE.user) {
    try {
      const { ok, error } = await saveMovieToSupabase(movie, STATE.user.id);
      if (!ok) console.warn('Supabase toggle fav error:', error);
    } catch (e) {
      console.warn('Supabase toggle fav error:', e);
    }
  } else {
    try {
      await apiCall(`/api/movies/${id}`, 'PUT', { isFavorite: newFavState });
    } catch (e) {}
  }

  showToast(newFavState ? `«${movie.title}» به برگزیده‌ها اضافه شد.` : 'از برگزیده‌ها حذف شد.', 'info');
  applyFiltersAndSort();
  updateStatsSummary();
}

async function deleteMovie(id) {
  const movie = STATE.movies.find(m => m.id === id);
  const title = movie ? movie.title : 'این فیلم';

  if (!confirm(`آیا از حذف فیلم «${title}» از تاریخچه مطمئن هستید؟`)) {
    return;
  }

  // 1. Record ID in deleted set so it can NEVER be resurrected by sync
  try {
    const deletedIds = JSON.parse(localStorage.getItem('cinelog_deleted_movie_ids') || '[]');
    if (!deletedIds.includes(id)) deletedIds.push(id);
    localStorage.setItem('cinelog_deleted_movie_ids', JSON.stringify(deletedIds));
  } catch (e) {}

  // 2. Immediately remove from local state and update UI
  STATE.movies = STATE.movies.filter(m => m.id !== id);
  saveLocalMovies();
  applyFiltersAndSort();
  updateStatsSummary();
  closeViewModal();
  showToast(`فیلم «${title}» از تاریخچه حذف شد.`, 'info');

  // 3. Supabase delete if active
  if (supabaseClient && STATE.user) {
    try {
      await supabaseClient.from('movies').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase delete movie error:', e);
    }
  }

  // 5. Backend server delete call
  try {
    await apiCall(`/api/movies/${id}`, 'DELETE');
  } catch (e) {
    console.warn('Backend server delete error:', e);
  }
}

// ========================================================
// AUTH MODAL
// ========================================================
function setupAuthModal() {
  const handleOpenAuthModal = (e) => {
    if (e) e.preventDefault();
    updateUserUI();
    updateCloudStatusUI();
    DOM.authModal.classList.add('open');
  };

  DOM.userProfileBtn.addEventListener('click', handleOpenAuthModal);
  DOM.userProfileBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    handleOpenAuthModal(e);
  }, { passive: false });

  DOM.btnCloseAuthModal.addEventListener('click', () => {
    DOM.authModal.classList.remove('open');
  });

  DOM.tabLogin.addEventListener('click', () => {
    DOM.tabLogin.classList.add('active');
    DOM.tabRegister.classList.remove('active');
    DOM.loginForm.style.display = 'block';
    DOM.registerForm.style.display = 'none';
  });

  DOM.tabRegister.addEventListener('click', () => {
    DOM.tabRegister.classList.add('active');
    DOM.tabLogin.classList.remove('active');
    DOM.loginForm.style.display = 'none';
    DOM.registerForm.style.display = 'block';
  });

  DOM.avatarPickerGrid.querySelectorAll('.avatar-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.avatarPickerGrid.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

function usernameToSafeEmail(username) {
  const trimmed = (username || '').trim().toLowerCase();
  const ascii = trimmed.replace(/[^a-z0-9_.-]/g, '');
  if (ascii.length >= 2) {
    return `${ascii}@cinelog.app`;
  }
  let hex = '';
  for (let i = 0; i < trimmed.length; i++) {
    hex += trimmed.charCodeAt(i).toString(16);
  }
  return `u_${hex.slice(0, 16)}@cinelog.app`;
}

  DOM.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = DOM.loginUsername.value.trim();
    const password = DOM.loginPassword.value.trim();

    if (!username) {
      showToast('لطفاً نام کاربری یا آدرس ایمیل را وارد کنید.', 'error');
      return;
    }

    if (!password) {
      showToast('لطفاً رمز عبور خود را وارد کنید.', 'error');
      return;
    }

    if (supabaseClient) {
      try {
        let loginEmail = username;
        if (!loginEmail.includes('@')) {
          try {
            const { data: prof } = await supabaseClient
              .from('profiles')
              .select('email')
              .ilike('username', username)
              .maybeSingle();
            if (prof && prof.email) {
              loginEmail = prof.email;
            } else {
              loginEmail = usernameToSafeEmail(username);
            }
          } catch (e) {
            loginEmail = usernameToSafeEmail(username);
          }
        }

        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: loginEmail,
          password: password
        });

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            throw new Error('نام کاربری یا رمز عبور اشتباه است.');
          }
          throw new Error(error.message);
        }

        let profile = null;
        try {
          const { data: prof } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();
          profile = prof;
        } catch (e) {}

        STATE.user = {
          id: data.user.id,
          name: profile?.name || data.user.user_metadata?.name || username,
          username: profile?.username || data.user.user_metadata?.username || username,
          email: data.user.email,
          avatar: profile?.avatar || data.user.user_metadata?.avatar || '🎬',
          bio: profile?.bio || 'دفترچه خاطرات سینمایی من'
        };

        updateUserUI();
        DOM.authModal.classList.remove('open');
        showToast(`خوش آمدید، ${STATE.user.name}! 🎬`, 'success');
        await migrateLocalMoviesToSupabase(STATE.user.id);
        await loadMovies();
        return;
      } catch (err) {
        showToast(err.message || 'نام کاربری یا رمز عبور اشتباه است.', 'error');
        return;
      }
    }

    try {
      const data = await apiCall('/api/login', 'POST', { username, password });
      STATE.token = data.token;
      STATE.user = data.user;
      localStorage.setItem('cinelog_token', data.token);
      localStorage.setItem('cinelog_user', JSON.stringify(data.user));
      updateUserUI();
      DOM.authModal.classList.remove('open');
      showToast(`خوش آمدید، ${STATE.user.name || STATE.user.username}! 🎬`, 'success');
      await loadMovies();
    } catch (err) {
      showToast(err.message || 'نام کاربری یا رمز عبور اشتباه است.', 'error');
    }
  });

  DOM.registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = DOM.regName.value.trim();
    const rawEmail = DOM.regEmail ? DOM.regEmail.value.trim() : '';
    const username = DOM.regUsername.value.trim();
    const password = DOM.regPassword.value.trim();
    const activeAvatar = DOM.avatarPickerGrid.querySelector('.avatar-opt.active')?.dataset.avatar || '🎬';

    if (!username) {
      showToast('لطفاً نام کاربری را وارد کنید.', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('رمز عبور باید حداقل ۶ کاراکتر باشد.', 'error');
      return;
    }

    let cleanEmail = '';
    if (rawEmail && rawEmail.includes('@') && rawEmail.includes('.')) {
      cleanEmail = rawEmail.toLowerCase();
    } else {
      cleanEmail = usernameToSafeEmail(username);
    }

    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: {
              name,
              username: username.toLowerCase(),
              avatar: activeAvatar
            }
          }
        });

        if (error) {
          if (error.message.includes('User already registered') || error.message.includes('already exists')) {
            throw new Error('این نام کاربری یا ایمیل قبلاً ثبت شده است. لطفاً وارد شوید یا نام دیگری برگزینید.');
          }
          if (error.message.includes('Password should be at least')) {
            throw new Error('رمز عبور باید حداقل ۶ کاراکتر باشد.');
          }
          throw new Error(error.message);
        }

        if (!data.user) {
          throw new Error('ثبت نام انجام نشد. لطفاً دوباره تلاش کنید.');
        }

        try {
          await supabaseClient.from('profiles').upsert({
            id: data.user.id,
            name: name || username,
            username: username.toLowerCase(),
            email: cleanEmail,
            avatar: activeAvatar,
            bio: 'دفترچه خاطرات سینمایی من'
          });
        } catch (e) {
          console.warn('Profile upsert warning:', e);
        }

        STATE.user = {
          id: data.user.id,
          name: name || username,
          username: username.toLowerCase(),
          email: cleanEmail,
          avatar: activeAvatar,
          bio: 'دفترچه خاطرات سینمایی من'
        };

        updateUserUI();
        DOM.authModal.classList.remove('open');
        showToast(`حساب شما با موفقیت ساخته شد! خوش آمدید، ${STATE.user.name}. 🎉`, 'success');
        await migrateLocalMoviesToSupabase(STATE.user.id);
        await loadMovies();
        return;
      } catch (err) {
        showToast(err.message || 'خطا در ثبت‌نام ابری.', 'error');
        return;
      }
    }

    try {
      const data = await apiCall('/api/register', 'POST', {
        name,
        email: cleanEmail,
        username,
        password,
        avatar: activeAvatar
      });
      STATE.token = data.token;
      STATE.user = data.user;
      localStorage.setItem('cinelog_token', data.token);
      updateUserUI();
      DOM.authModal.classList.remove('open');
      showToast(`حساب شما با موفقیت ساخته شد! خوش آمدید، ${STATE.user.name}.`, 'success');
      await loadMovies();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Clear legacy Google client id so no automatic Google popups are triggered
  localStorage.removeItem('cinelog_google_client_id');

  DOM.btnSwitchAccount.addEventListener('click', () => {
    DOM.authLoggedInView.style.display = 'none';
    DOM.authFormView.style.display = 'block';
  });

  DOM.btnGoogleLogin?.addEventListener('click', async () => {
    if (supabaseClient) {
      try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin + window.location.pathname
          }
        });
        if (error) throw error;
        return;
      } catch (err) {
        showToast(err.message || 'خطا در اتصال به حساب گوگل', 'error');
        return;
      }
    }

    showToast('برای ورود با اکانت گوگل، ابتدا باید مشخصات پروژه Supabase در فایل config.js یا تنظیمات ابری ثبت شود.', 'info');
    if (DOM.supabaseUrlInput) {
      DOM.supabaseUrlInput.scrollIntoView({ behavior: 'smooth' });
      DOM.supabaseUrlInput.focus();
    }
  });

  DOM.btnLogout.addEventListener('click', async () => {
    if (supabaseClient) {
      try {
        await supabaseClient.auth.signOut();
      } catch (e) {}
    }
    try {
      await apiCall('/api/logout', 'POST');
    } catch (e) {}

    STATE.token = '';
    STATE.user = null;
    localStorage.removeItem('cinelog_token');
    localStorage.removeItem('cinelog_local_user');
    updateUserUI();
    showToast('از حساب خارج شدید.', 'info');
    await loadMovies();
  });

  // Cloud Sync (Supabase) Event Listeners
  DOM.btnToggleCloudSync?.addEventListener('click', () => {
    const isHidden = DOM.cloudSyncBody.style.display === 'none';
    DOM.cloudSyncBody.style.display = isHidden ? 'block' : 'none';
    if (DOM.cloudSyncArrow) {
      DOM.cloudSyncArrow.classList.toggle('rotated', isHidden);
    }
  });

  DOM.btnSaveCloudSync?.addEventListener('click', async () => {
    const url = (DOM.supabaseUrlInput.value || '').trim();
    const key = (DOM.supabaseKeyInput.value || '').trim();

    if (!url || !key) {
      showToast('لطفاً آدرس پروژه (Project URL) و کلید عمومی (anon key) را وارد کنید.', 'error');
      return;
    }

    if (!url.startsWith('https://') && !url.startsWith('http://')) {
      showToast('آدرس پروژه باید با https:// شروع شود.', 'error');
      return;
    }

    try {
      if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        throw new Error('کتابخانه Supabase لود نشده است. اتصال اینترنت خود را بررسی کنید.');
      }

      showToast('در حال بررسی اتصال به دیتابیس ابری...', 'info');
      const testClient = window.supabase.createClient(url, key);
      await testClient.from('profiles').select('id').limit(1);

      localStorage.setItem('cinelog_supabase_url', url);
      localStorage.setItem('cinelog_supabase_anon_key', key);

      if (!IS_STATIC_HOST) {
        try {
          await fetch('/api/cloud-config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, key })
          });
        } catch (e) {}
      }

      initSupabase();
      updateCloudStatusUI();
      showToast('اتصال به سرور ابری با موفقیت برقرار شد! 🎉 تمام دستگاه‌ها هم‌اکنون به این اکانت وصل می‌شوند.', 'success');
      await initAuth();
    } catch (err) {
      showToast('خطا در اتصال به Supabase: ' + (err.message || 'مشخصات وارد شده نامعتبر است.'), 'error');
    }
  });

  DOM.btnDisconnectCloudSync?.addEventListener('click', async () => {
    if (!confirm('آیا مایل به قطع ارتباط با سرور ابری هستید؟')) return;
    localStorage.removeItem('cinelog_supabase_url');
    localStorage.removeItem('cinelog_supabase_anon_key');
    if (!IS_STATIC_HOST) {
      try {
        await fetch('/api/cloud-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: '', key: '' })
        });
      } catch (e) {}
    }
    if (supabaseClient) {
      try { await supabaseClient.auth.signOut(); } catch (e) {}
      supabaseClient = null;
    }
    updateCloudStatusUI();
    showToast('اتصال ابری قطع شد. به حالت آفلاین بازگشتید.', 'info');
    await initAuth();
  });

  DOM.btnShareCloudSync?.addEventListener('click', () => {
    const { url, key } = getSupabaseConfig();
    if (!url || !key) {
      showToast('هنوز سرور ابری متصل نشده است.', 'error');
      return;
    }
    const payload = btoa(encodeURIComponent(JSON.stringify({ url, key })));
    const fullUrl = `${window.location.origin}${window.location.pathname}#connect=${payload}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullUrl).then(() => {
        showToast('لینک سریع کپی شد! این لینک را در گوشی خود باز کنید تا در ۱ ثانیه همگام شود. 📱', 'success');
      }).catch(() => {
        prompt('این لینک را کپی کرده و در مرورگر گوشی باز کنید:', fullUrl);
      });
    } else {
      prompt('این لینک را کپی کرده و در مرورگر گوشی باز کنید:', fullUrl);
    }
  });
}

// Google Identity Services Credential Handler
window.handleGoogleCredentialResponse = async function(response) {
  try {
    showToast('در حال تایید ورود با سرورهای گوگل...', 'info');
    const data = await apiCall('/api/google-login', 'POST', { credential: response.credential });
    STATE.token = data.token;
    STATE.user = data.user;
    localStorage.setItem('cinelog_token', data.token);
    updateUserUI();
    DOM.authModal.classList.remove('open');
    showToast(`با حساب گوگل با موفقیت وارد شدید! خوش آمدید، ${STATE.user.name || STATE.user.username} 🎬`, 'success');
    await loadMovies();
  } catch (err) {
    showToast(err.message || 'خطا در ورود با گوگل', 'error');
  }
};

// ========================================================
// STATS & CHARTS MODAL
// ========================================================
function openStatsModal() {
  const movies = STATE.movies;

  const ratingBuckets = { '۱۰ ستاره (شاهکار)': 0, '۹ ستاره (عالی)': 0, '۸ ستاره (خیلی خوب)': 0, '۷ ستاره (خوب)': 0, 'کمتر از ۷ ستاره': 0 };
  movies.forEach(m => {
    const r = m.rating || 0;
    if (r >= 10) ratingBuckets['۱۰ ستاره (شاهکار)']++;
    else if (r >= 9) ratingBuckets['۹ ستاره (عالی)']++;
    else if (r >= 8) ratingBuckets['۸ ستاره (خیلی خوب)']++;
    else if (r >= 7) ratingBuckets['۷ ستاره (خوب)']++;
    else ratingBuckets['کمتر از ۷ ستاره']++;
  });

  const maxRatingCount = Math.max(...Object.values(ratingBuckets), 1);
  DOM.ratingBarsContainer.innerHTML = Object.entries(ratingBuckets).map(([label, count]) => {
    const pct = ((count / maxRatingCount) * 100).toFixed(0);
    return `
      <div class="chart-bar-row">
        <span class="chart-bar-label">${label}</span>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width: ${pct}%"></div>
        </div>
        <span class="chart-bar-count">${toPersianDigits(count)}</span>
      </div>
    `;
  }).join('');

  const yearCounts = {};
  movies.forEach(m => {
    const y = m.watchYear || 'نامشخص';
    yearCounts[y] = (yearCounts[y] || 0) + 1;
  });

  const sortedYears = Object.entries(yearCounts).sort((a, b) => b[0] - a[0]);
  const maxYearCount = Math.max(...Object.values(yearCounts), 1);
  DOM.yearsBarsContainer.innerHTML = sortedYears.map(([year, count]) => {
    const pct = ((count / maxYearCount) * 100).toFixed(0);
    return `
      <div class="chart-bar-row">
        <span class="chart-bar-label">${toPersianDigits(year)}</span>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="width: ${pct}%; background: linear-gradient(90deg, #8b5cf6, #c084fc)"></div>
        </div>
        <span class="chart-bar-count">${toPersianDigits(count)}</span>
      </div>
    `;
  }).join('');

  const genreCounts = {};
  movies.forEach(m => {
    (m.genres || []).forEach(g => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
  });

  const sortedGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);
  DOM.topGenresContainer.innerHTML = sortedGenres.map(([g, count]) => {
    return `<div class="genre-cloud-chip">${g} <span>(${toPersianDigits(count)})</span></div>`;
  }).join('');

  DOM.statsModal.classList.add('open');
}

// ========================================================
// BACKUP / EXPORT
// ========================================================
function exportDataBackup() {
  const exportPayload = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    user: STATE.user,
    moviesCount: STATE.movies.length,
    movies: STATE.movies
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cinelog-history-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('فایل پشتیبان JSON دانلود شد.', 'success');
}

function handleImportBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (event) => {
    try {
      const raw = event.target.result;
      const data = JSON.parse(raw);
      const importedMovies = Array.isArray(data) ? data : (data.movies || []);

      if (!Array.isArray(importedMovies) || importedMovies.length === 0) {
        showToast('فایل پشتیبان معتبر نیست یا فیلمی در آن یافت نشد.', 'error');
        return;
      }

      const existingMap = new Map(STATE.movies.map(m => [m.id, m]));
      importedMovies.forEach(m => {
        if (m.id && m.title) {
          existingMap.set(m.id, { ...existingMap.get(m.id), ...m });
        }
      });
      STATE.movies = Array.from(existingMap.values());
      saveLocalMovies();

      if (data.user && (!STATE.user || STATE.user.id === 'usr-guest')) {
        STATE.user = data.user;
        localStorage.setItem('cinelog_user', JSON.stringify(data.user));
        updateUserUI();
      }

      if (supabaseClient && STATE.user) {
        try {
          const rows = STATE.movies.map(m => movieToDb(m, STATE.user.id));
          await supabaseClient.from('movies').upsert(rows);
        } catch (err) {
          console.warn('Import cloud sync error:', err);
        }
      }

      applyFiltersAndSort();
      updateStatsSummary();
      showToast(`پشتیبان با موفقیت بازیابی شد (${toPersianDigits(importedMovies.length)} فیلم)! 🎉`, 'success');
    } catch (err) {
      showToast('خطا در خواندن فایل پشتیبان: فرمت JSON نامعتبر است.', 'error');
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
}

// ========================================================
// EVENT LISTENERS
// ========================================================
function setupEventListeners() {
  DOM.btnOpenAddMovie.addEventListener('click', openAddModal);
  DOM.btnEmptyAdd.addEventListener('click', openAddModal);
  DOM.btnCloseMovieModal.addEventListener('click', closeMovieModal);
  DOM.btnCancelMovieModal.addEventListener('click', closeMovieModal);
  DOM.movieForm.addEventListener('submit', handleMovieFormSubmit);

  // Only close view, auth, and stats modal when clicking the backdrop.
  // movieModal intentionally stays open so typed text / search results are NEVER lost by outside clicks!
  [DOM.viewModal, DOM.authModal, DOM.statsModal].forEach(modal => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  });

  // Clicking outside the movie search dropdown closes only the dropdown, NOT the modal
  document.addEventListener('click', (e) => {
    if (DOM.fetchResultsDropdown && !DOM.fetchResultsDropdown.contains(e.target) && e.target !== DOM.movieTitle && e.target !== DOM.btnSearchOnline) {
      DOM.fetchResultsDropdown.style.display = 'none';
    }
  });

  // Auto-hide search dropdown when focusing on other form fields
  [DOM.movieReleaseYear, DOM.movieWatchYear, DOM.movieGenres, DOM.movieSynopsis, DOM.moviePoster, DOM.movieReview].forEach(input => {
    input?.addEventListener('focus', () => {
      if (DOM.fetchResultsDropdown) DOM.fetchResultsDropdown.style.display = 'none';
    });
  });

  // Pressing Escape hides search dropdown
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && DOM.fetchResultsDropdown) {
      DOM.fetchResultsDropdown.style.display = 'none';
    }
  });

  DOM.btnCloseViewModal.addEventListener('click', closeViewModal);
  DOM.btnViewEdit.addEventListener('click', () => {
    closeViewModal();
    if (STATE.selectedMovieForView) openEditModal(STATE.selectedMovieForView);
  });
  DOM.btnViewDelete.addEventListener('click', () => {
    if (STATE.selectedMovieForView) deleteMovie(STATE.selectedMovieForView.id);
  });

  DOM.moviePoster.addEventListener('input', (e) => {
    updatePosterPreview(e.target.value);
  });

  DOM.searchInput.addEventListener('input', applyFiltersAndSort);
  DOM.btnClearSearch.addEventListener('click', () => {
    DOM.searchInput.value = '';
    applyFiltersAndSort();
  });
  if (DOM.filterMediaType) DOM.filterMediaType.addEventListener('change', applyFiltersAndSort);
  DOM.filterWatchYear.addEventListener('change', applyFiltersAndSort);
  DOM.filterRating.addEventListener('change', applyFiltersAndSort);
  DOM.sortBy.addEventListener('change', applyFiltersAndSort);
  if (DOM.tabAllMovies) DOM.tabAllMovies.addEventListener('click', () => setActiveMainTab('all'));
  if (DOM.tabCollections) DOM.tabCollections.addEventListener('click', () => setActiveMainTab('collections'));

  DOM.btnViewGrid.addEventListener('click', () => {
    STATE.viewMode = 'grid';
    DOM.btnViewGrid.classList.add('active');
    DOM.btnViewList.classList.remove('active');
    DOM.moviesContainer.className = 'movies-grid';
  });

  DOM.btnViewList.addEventListener('click', () => {
    STATE.viewMode = 'list';
    DOM.btnViewList.classList.add('active');
    DOM.btnViewGrid.classList.remove('active');
    DOM.moviesContainer.className = 'movies-grid list-view';
  });

  // Event delegation for genre pills (works for dynamic genres too)
  if (DOM.genrePillsContainer) {
    DOM.genrePillsContainer.addEventListener('click', (e) => {
      const pill = e.target.closest('.pill');
      if (!pill) return;
      DOM.genrePillsContainer.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      STATE.activeGenre = pill.dataset.genre || 'all';
      applyFiltersAndSort();
    });
  }

  // Clickable top stats cards as quick filters
  if (DOM.statCardAll) {
    DOM.statCardAll.addEventListener('click', () => {
      resetFiltersToDefault();
      applyFiltersAndSort();
      showToast('همه آثار نمایش داده شدند.', 'info');
    });
  }
  if (DOM.statCardTopRated) {
    DOM.statCardTopRated.addEventListener('click', () => {
      if (DOM.sortBy) DOM.sortBy.value = 'ratingDesc';
      if (DOM.filterRating) DOM.filterRating.value = 'all';
      applyFiltersAndSort();
      showToast('مرتب‌سازی بر اساس بیشترین امتیاز شما انجام شد.', 'info');
    });
  }
  if (DOM.statCardThisYear) {
    DOM.statCardThisYear.addEventListener('click', () => {
      const curYear = String(getCurrentShamsiYear());
      if (DOM.filterWatchYear) {
        DOM.filterWatchYear.value = DOM.filterWatchYear.value === curYear ? 'all' : curYear;
      }
      applyFiltersAndSort();
    });
  }
  if (DOM.statCardFavorites) {
    DOM.statCardFavorites.addEventListener('click', () => {
      if (DOM.filterRating) {
        DOM.filterRating.value = DOM.filterRating.value === 'fav' ? 'all' : 'fav';
      }
      applyFiltersAndSort();
    });
  }

  DOM.btnOpenStats.addEventListener('click', openStatsModal);
  DOM.btnCloseStatsModal.addEventListener('click', () => DOM.statsModal.classList.remove('open'));
  DOM.btnExportData.addEventListener('click', exportDataBackup);

  DOM.btnImportData?.addEventListener('click', () => {
    DOM.importFileInput?.click();
  });
  DOM.importFileInput?.addEventListener('change', handleImportBackup);

  DOM.btnCopyNetworkUrl?.addEventListener('click', () => {
    const text = DOM.localNetworkUrl?.textContent || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('آدرس شبکه محلی کپی شد! در مرورگر گوشی باز کنید.', 'success');
      });
    } else {
      prompt('آدرس را کپی کرده و در گوشی باز کنید:', text);
    }
  });

  if (DOM.btnClearAllMovies) {
    DOM.btnClearAllMovies.addEventListener('click', async () => {
      if (STATE.movies.length === 0) {
        showToast('لیست فیلم‌های شما هم‌اکنون کاملاً خالی است.', 'info');
        return;
      }
      if (!confirm('آیا از پاک کردن تمامی فیلم‌های ثبت‌شده مطمئن هستید؟ تمام لیست خالی خواهد شد.')) {
        return;
      }
      try {
        const deletedIds = JSON.parse(localStorage.getItem('cinelog_deleted_movie_ids') || '[]');
        STATE.movies.forEach(m => { if (m?.id && !deletedIds.includes(m.id)) deletedIds.push(m.id); });
        localStorage.setItem('cinelog_deleted_movie_ids', JSON.stringify(deletedIds));
      } catch (e) {}

      STATE.movies = [];
      STATE.filteredMovies = [];
      saveLocalMovies();
      renderMovies();
      updateStatsSummary();
      showToast('تمامی محتویات و فیلم‌های ثبت‌شده با موفقیت پاک شدند.', 'success');
      if (DOM.authModal) DOM.authModal.classList.remove('open');

      try {
        pushToCloudDatabase({ movies: [] });
      } catch (e) {}

      if (supabaseClient && STATE.user) {
        try {
          await supabaseClient.from('movies').delete().eq('user_id', STATE.user.id);
        } catch (e) {
          console.warn('Supabase clear all error:', e);
        }
      } else {
        try {
          await apiCall('/api/movies', 'DELETE');
        } catch (e) {}
      }
    });
  }

  if (DOM.btnCreateDesktopShortcut) {
    DOM.btnCreateDesktopShortcut.addEventListener('click', async () => {
      try {
        const res = await apiCall('/api/create-desktop-shortcut', 'POST');
        showToast('آیکون و شورتکات سینما لاگ با موفقیت روی دسک‌تاپ ساخته شد! 🎬', 'success');
      } catch (err) {
        showToast('خطا در ساخت آیکون دسک‌تاپ: ' + err.message, 'error');
      }
    });
  }
}

function resetFiltersToDefault() {
  if (DOM.searchInput) DOM.searchInput.value = '';
  if (DOM.btnClearSearch) DOM.btnClearSearch.style.display = 'none';
  if (DOM.filterMediaType) DOM.filterMediaType.value = 'all';
  if (DOM.filterWatchYear) DOM.filterWatchYear.value = 'all';
  if (DOM.filterRating) DOM.filterRating.value = 'all';
  if (DOM.sortBy) DOM.sortBy.value = 'watchDateDesc';
  STATE.activeGenre = 'all';
  if (DOM.genrePillsContainer) {
    DOM.genrePillsContainer.querySelectorAll('.pill').forEach(p => {
      p.classList.toggle('active', p.dataset.genre === 'all');
    });
  }
}

// ========================================================
// INITIALIZE
// ========================================================
window.addEventListener('DOMContentLoaded', async () => {
  resetFiltersToDefault();
  initGenreChips();
  setupMediaTypeRadios();
  setupStarRating();
  setupLiveMovieSearch();
  setupAuthModal();
  setupEventListeners();
  if (DOM.movieReleaseYear) DOM.movieReleaseYear.value = new Date().getFullYear();
  if (DOM.movieWatchYear) DOM.movieWatchYear.value = getCurrentShamsiYear();
  await initAuth();
});

// Background auto-sync when switching back to tab or phone app
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (supabaseClient && STATE.user) loadMovies(false);
  }
});

// Periodic background sync every 30 seconds
setInterval(() => {
  if (document.visibilityState === 'visible') {
    if (supabaseClient && STATE.user) loadMovies(false);
  }
}, 30000);
