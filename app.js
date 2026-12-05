const express = require('express');
const logger = require('./logger');

const app = express();
const port = 3000;

// ---------- Middlewares (run for EVERY route) ----------

// Lets Express read JSON bodies (needed for /login)
app.use(express.json());

// Logs the date, method and URL of each request
app.use(logger);

// Middleware 1: prints "Hello1"
app.use((req, res, next) => {
    console.log('Hello1');
    next();
});

// Middleware 2: prints "Hello2"
app.use((req, res, next) => {
    console.log('Hello2');
    next();
});

// ---------- Helper: builds a full HTML page ----------
const buildPage = (title, content) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
</head>
<body>
    ${content}
</body>
</html>
`;

// ---------- Data ----------
const users = [
    { username: 'admin123', password: 'admin123', role: 'admin' },
    { username: 'admin234', password: 'admin234', role: 'admin' },
    { username: 'user123', password: 'user123', role: 'user' },
    { username: 'user678', password: 'user678', role: 'user' },
];

// Currently logged-in user
let currentUser = null;

// ---------- Routes ----------

// Login (POST with JSON body: { "username": "...", "password": "..." })
app.post('/login', (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
        return res.status(400).json({
            error: 'Username and password are required'
        });
    }

    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        return res.status(401).json({
            error: 'Invalid username or password'
        });
    }

    currentUser = user;
    res.json({
        message: 'Successful login',
        user: { username: user.username, role: user.role }
    });
});

// Logout
app.post('/logout', (req, res) => {
    currentUser = null;
    res.json({
        message: 'Logout successful'
    });
});

// Every route that starts with /users (/users, /users/5, /users/a/b ...)
app.use('/users', (req, res) => {
    const usersHTML = users
        .map(user => `<li>Username: ${user.username} | Role: ${user.role}</li>`)
        .join('');

    res.send(buildPage(
        'Users Page',
        `<h1>Users List</h1>
         <ul>${usersHTML}</ul>`
    ));
});

// Every other route
app.use((req, res) => {
    res.send(buildPage(
        'Home',
        '<h1>Welcome! This is another route.</h1>'
    ));
});

// ---------- Start the server ----------
app.listen(port, () => {
    console.log(`The application is running on http://localhost:${port}`);
});
