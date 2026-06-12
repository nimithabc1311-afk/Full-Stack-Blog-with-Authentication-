const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// ===== FILE PATHS =====
const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const POSTS_FILE = path.join(__dirname, 'data', 'posts.json');

// ===== INIT DATA FILES =====
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');
if (!fs.existsSync(POSTS_FILE)) fs.writeFileSync(POSTS_FILE, '[]');

// ===== HELPERS =====
const readJSON  = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'));
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// ===== MIDDLEWARE =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'nimitha-blog-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// ===== AUTH MIDDLEWARE =====
const requireAuth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Please login first' });
  next();
};

// ===========================
// ===== AUTH ROUTES =====
// ===========================

// REGISTER
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields are required' });

  const users = readJSON(USERS_FILE);
  if (users.find(u => u.email === email))
    return res.status(400).json({ error: 'Email already registered' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: uuidv4(), name, email, password: hashedPassword, createdAt: new Date().toISOString() };
  users.push(newUser);
  writeJSON(USERS_FILE, users);

  req.session.user = { id: newUser.id, name: newUser.name, email: newUser.email };
  res.json({ message: 'Registered successfully', user: req.session.user });
});

// LOGIN
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  const users = readJSON(USERS_FILE);
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'Invalid email or password' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid email or password' });

  req.session.user = { id: user.id, name: user.name, email: user.email };
  res.json({ message: 'Logged in successfully', user: req.session.user });
});

// LOGOUT
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

// GET CURRENT USER
app.get('/api/me', (req, res) => {
  if (!req.session.user) return res.json({ user: null });
  res.json({ user: req.session.user });
});

// ===========================
// ===== BLOG POST ROUTES =====
// ===========================

// GET ALL POSTS
app.get('/api/posts', (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const sorted = posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(sorted);
});

// GET SINGLE POST
app.get('/api/posts/:id', (req, res) => {
  const posts = readJSON(POSTS_FILE);
  const post = posts.find(p => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
});

// CREATE POST
app.post('/api/posts', requireAuth, (req, res) => {
  const { title, content, category } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content are required' });

  const posts = readJSON(POSTS_FILE);
  const newPost = {
    id: uuidv4(),
    title,
    content,
    category: category || 'General',
    author: req.session.user.name,
    authorId: req.session.user.id,
    createdAt: new Date().toISOString()
  };
  posts.push(newPost);
  writeJSON(POSTS_FILE, posts);
  res.json(newPost);
});

// DELETE POST
app.delete('/api/posts/:id', requireAuth, (req, res) => {
  let posts = readJSON(POSTS_FILE);
  const post = posts.find(p => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.session.user.id)
    return res.status(403).json({ error: 'You can only delete your own posts' });

  posts = posts.filter(p => p.id !== req.params.id);
  writeJSON(POSTS_FILE, posts);
  res.json({ message: 'Post deleted' });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`✅ Blog server running at http://localhost:${PORT}`);
});
