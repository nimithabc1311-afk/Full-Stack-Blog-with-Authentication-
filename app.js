// ===== STATE =====
let currentUser = null;
let allPosts = [];

// ===== ON LOAD =====
window.onload = async () => {
  await checkAuth();
  await loadPosts();
};

// ===== PAGE NAVIGATION =====
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  if (page === 'home') loadPosts();
}

// ===== CHECK AUTH =====
async function checkAuth() {
  const res  = await fetch('/api/me');
  const data = await res.json();
  currentUser = data.user;
  updateNavbar();
}

// ===== UPDATE NAVBAR =====
function updateNavbar() {
  const navUser    = document.getElementById('nav-user');
  const btnLogin   = document.getElementById('btn-login');
  const btnRegister= document.getElementById('btn-register');
  const btnLogout  = document.getElementById('btn-logout');
  const btnWrite   = document.getElementById('btn-write');

  if (currentUser) {
    navUser.textContent     = `👤 ${currentUser.name}`;
    btnLogin.style.display  = 'none';
    btnRegister.style.display = 'none';
    btnLogout.style.display = 'inline-block';
    btnWrite.style.display  = 'inline-block';
  } else {
    navUser.textContent     = '';
    btnLogin.style.display  = 'inline-block';
    btnRegister.style.display = 'inline-block';
    btnLogout.style.display = 'none';
    btnWrite.style.display  = 'none';
  }
}

// ===== REGISTER =====
async function register() {
  const name     = document.getElementById('register-name').value.trim();
  const email    = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const errEl    = document.getElementById('register-error');

  errEl.style.display = 'none';

  if (!name || !email || !password) {
    showError(errEl, 'Please fill in all fields.');
    return;
  }
  if (password.length < 6) {
    showError(errEl, 'Password must be at least 6 characters.');
    return;
  }

  const res  = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();

  if (!res.ok) { showError(errEl, data.error); return; }

  currentUser = data.user;
  updateNavbar();
  showPage('home');
}

// ===== LOGIN =====
async function login() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');

  errEl.style.display = 'none';

  if (!email || !password) {
    showError(errEl, 'Please enter email and password.');
    return;
  }

  const res  = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();

  if (!res.ok) { showError(errEl, data.error); return; }

  currentUser = data.user;
  updateNavbar();
  showPage('home');
}

// ===== LOGOUT =====
async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  currentUser = null;
  updateNavbar();
  showPage('home');
}

// ===== LOAD POSTS =====
async function loadPosts() {
  const res  = await fetch('/api/posts');
  allPosts   = await res.json();
  renderPosts(allPosts);
}

// ===== FILTER POSTS =====
function filterPosts() {
  const category = document.getElementById('filter-category').value;
  if (category === 'all') {
    renderPosts(allPosts);
  } else {
    renderPosts(allPosts.filter(p => p.category === category));
  }
}

// ===== RENDER POSTS =====
function renderPosts(posts) {
  const grid = document.getElementById('posts-grid');

  if (posts.length === 0) {
    grid.innerHTML = '<p class="no-posts">No posts yet. Be the first to write one! ✍️</p>';
    return;
  }

  grid.innerHTML = posts.map(post => {
    const excerpt = post.content.length > 120
      ? post.content.substring(0, 120) + '...'
      : post.content;

    const isOwner = currentUser && currentUser.id === post.authorId;
    const deleteBtn = isOwner
      ? `<button class="delete-post-btn" onclick="deletePost(event, '${post.id}')">🗑 Delete</button>`
      : '';

    return `
      <div class="post-card" onclick="viewPost('${post.id}')">
        <span class="post-category">${post.category}</span>
        <h3>${escapeHTML(post.title)}</h3>
        <p class="post-excerpt">${escapeHTML(excerpt)}</p>
        <div class="post-meta">
          <span class="post-author">✍️ ${escapeHTML(post.author)}</span>
          <span>${formatDate(post.createdAt)}</span>
          ${deleteBtn}
        </div>
      </div>
    `;
  }).join('');
}

// ===== VIEW SINGLE POST =====
async function viewPost(id) {
  const res  = await fetch(`/api/posts/${id}`);
  const post = await res.json();

  document.getElementById('single-post-content').innerHTML = `
    <div class="single-post">
      <span class="post-category">${post.category}</span>
      <h1>${escapeHTML(post.title)}</h1>
      <div class="meta">
        <span>✍️ <span>${escapeHTML(post.author)}</span></span>
        <span>📅 ${formatDate(post.createdAt)}</span>
      </div>
      <div class="content">${escapeHTML(post.content)}</div>
    </div>
  `;

  showPage('post');
}

// ===== CREATE POST =====
async function createPost() {
  const title    = document.getElementById('post-title').value.trim();
  const content  = document.getElementById('post-content').value.trim();
  const category = document.getElementById('post-category').value;
  const errEl    = document.getElementById('write-error');
  const sucEl    = document.getElementById('write-success');

  errEl.style.display = 'none';
  sucEl.style.display = 'none';

  if (!title) { showError(errEl, 'Please enter a title.'); return; }
  if (!content) { showError(errEl, 'Please write some content.'); return; }

  const res  = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content, category })
  });
  const data = await res.json();

  if (!res.ok) { showError(errEl, data.error); return; }

  sucEl.textContent   = '✅ Post published successfully!';
  sucEl.style.display = 'block';

  document.getElementById('post-title').value   = '';
  document.getElementById('post-content').value = '';

  setTimeout(() => { showPage('home'); }, 1200);
}

// ===== DELETE POST =====
async function deletePost(event, id) {
  event.stopPropagation();
  if (!confirm('Delete this post?')) return;

  const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
  if (res.ok) {
    await loadPosts();
  }
}

// ===== HELPERS =====
function showError(el, msg) {
  el.textContent   = msg;
  el.style.display = 'block';
}

function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}
