require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true })); // parses x-www-form-urlencoded


const { connectDB } = require('./db');
const authRoutes = require('./controllers/auth');
const PORT = process.env.PORT || 3000;



// connect to db
connectDB().catch(e => {
    console.log("DB Connection error");
    console.log(e);
});

// auth routes, signup is for testing
app.post('/auth/signup', authRoutes.signup);
app.post('/auth/login', authRoutes.login);
app.get('/auth/check', authRoutes.check);
app.post('/auth/logout', authRoutes.logout);

app.get('/', (req, res) => {
  res.send('Server is running');
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});