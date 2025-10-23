require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();
app.use(express.urlencoded({ extended: true })); // parses x-www-form-urlencoded
app.use(cookieParser());
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static('uploads'));


const multer = require('multer');
const { connectDB } = require('./db');
const authRoutes = require('./controllers/auth');
const postRoutes = require('./controllers/post');
const { authenticateToken } = require('./middleware/auth');
// Cloudinary upload removed; using local storage only
const uploadLocal = require('./middleware/upload-local');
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

// post routes
app.post('/posts', authenticateToken, uploadLocal.single('image'), postRoutes.createPost);
// Test routes removed after stabilizing local upload

app.get('/posts', postRoutes.getPosts);
app.get('/posts/:id', postRoutes.getPost);
app.put('/posts/:id', authenticateToken, uploadLocal.single('image'), postRoutes.updatePost);
app.delete('/posts/:id', authenticateToken, postRoutes.deletePost);
app.post('/posts/:id/like', authenticateToken, postRoutes.toggleLike);
app.post('/posts/:id/comments', authenticateToken, postRoutes.addComment);

app.get('/', (req, res) => {
  res.send('Server is running');
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name. Expected field name is "image".'
      });
    }
  }
  
  console.error('Server Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});