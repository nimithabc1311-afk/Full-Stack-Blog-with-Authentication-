# 📝 Full-Stack Blog with Authentication

A full-stack blog web application built using **Node.js, Express, and Vanilla JavaScript** with user authentication.

**Developed by: Nimitha BC**

---

## 📌 Features

- 🔐 User Register & Login with hashed passwords (bcrypt)
- 📝 Create and publish blog posts
- 🗂️ Filter posts by category
- 🗑️ Delete your own posts
- 👤 Session-based authentication
- 💾 Data stored in JSON files (no database setup needed)
- 📱 Fully responsive — works on mobile

---

## 🛠️ Technologies Used

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Auth | bcryptjs, express-session |
| Storage | JSON files (fs module) |

---

## 🚀 How to Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/fullstack-blog-auth.git
cd fullstack-blog-auth
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the server
```bash
npm start
```

### 4. Open in browser
```
http://localhost:3000
```

---

## 📁 Project Structure

```
fullstack-blog-auth/
│
├── server.js              → Backend server (Express)
├── package.json           → Project dependencies
├── .gitignore             → Ignore node_modules
│
├── public/                → Frontend files
│   ├── index.html         → Main HTML page
│   ├── css/
│   │   └── style.css      → All styles
│   └── js/
│       └── app.js         → Frontend JavaScript
│
└── data/                  → JSON data storage
    ├── users.json         → Registered users
    └── posts.json         → Blog posts
```

---

## 🔐 How Authentication Works

1. User registers → password is **hashed** using bcrypt before saving
2. User logs in → password is **compared** with the stored hash
3. On success → a **session** is created (stays active for 24 hours)
4. Protected routes check for a valid session before allowing access

---

## 📸 Pages

- **Home** — View all blog posts, filter by category
- **Register** — Create a new account
- **Login** — Login to existing account
- **Write** — Create and publish a new post (auth required)
- **Post View** — Read full blog post

---

*This project was built as part of an internship assignment.*
