# Image Upload Guide for Campus Connect

## Overview
Your backend now supports image uploads through HTTP requests using Cloudinary for cloud storage. Images are handled via multipart/form-data requests.

## Setup Required

### 1. Environment Variables
Add these to your `.env` file:
```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

### 2. Cloudinary Account Setup
1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Get your cloud name, API key, and API secret from the dashboard
3. Add them to your `.env` file

## API Endpoints

### Create Post with Image
**POST** `/posts`
- **Authentication**: Required (JWT token in cookie)
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `title` (string, required)
  - `content` (string, required)
  - `image` (file, optional) - Image file to upload

**Example using curl:**
```bash
curl -X POST http://localhost:3000/posts \
  -H "Cookie: token=your-jwt-token" \
  -F "title=My Post" \
  -F "content=Check out this image!" \
  -F "image=@/path/to/image.jpg"
```

### Update Post with Image
**PUT** `/posts/:id`
- **Authentication**: Required (JWT token in cookie)
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `title` (string, optional)
  - `content` (string, optional)
  - `image` (file, optional) - New image to replace existing one

### Get Posts
**GET** `/posts`
- **Query Parameters**:
  - `page` (number, optional) - Page number (default: 1)
  - `limit` (number, optional) - Posts per page (default: 10)

### Get Single Post
**GET** `/posts/:id`

### Delete Post
**DELETE** `/posts/:id`
- **Authentication**: Required (JWT token in cookie)

### Like/Unlike Post
**POST** `/posts/:id/like`
- **Authentication**: Required (JWT token in cookie)

### Add Comment
**POST** `/posts/:id/comments`
- **Authentication**: Required (JWT token in cookie)
- **Body**: `{ "text": "Your comment" }`

## Frontend Integration Examples

### JavaScript/Fetch API
```javascript
// Create post with image
const formData = new FormData();
formData.append('title', 'My Post');
formData.append('content', 'Check out this image!');
formData.append('image', fileInput.files[0]); // File from input

fetch('/posts', {
  method: 'POST',
  credentials: 'include', // Include cookies for auth
  body: formData
})
.then(response => response.json())
.then(data => console.log(data));
```

### React Example
```jsx
const handleImageUpload = async (file) => {
  const formData = new FormData();
  formData.append('title', postTitle);
  formData.append('content', postContent);
  formData.append('image', file);

  try {
    const response = await fetch('/posts', {
      method: 'POST',
      credentials: 'include',
      body: formData
    });
    const result = await response.json();
    console.log('Post created:', result);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### HTML Form
```html
<form action="/posts" method="POST" enctype="multipart/form-data">
  <input type="text" name="title" placeholder="Post Title" required>
  <textarea name="content" placeholder="Post Content" required></textarea>
  <input type="file" name="image" accept="image/*">
  <button type="submit">Create Post</button>
</form>
```

## Image Specifications

- **Supported Formats**: JPG, JPEG, PNG, GIF, WEBP
- **Maximum Size**: 5MB
- **Auto-resize**: Images are automatically resized to max 800x600px
- **Storage**: Images are stored in Cloudinary under the 'campus-connect' folder

## Response Format

All responses follow this format:
```json
{
  "success": true/false,
  "message": "Description of what happened",
  "data": { /* Response data */ }
}
```

## Error Handling

Common error responses:
- `400` - Bad Request (missing required fields)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (not authorized for this action)
- `404` - Not Found (post doesn't exist)
- `500` - Internal Server Error

## Testing

You can test the endpoints using tools like:
- Postman
- Insomnia
- curl (command line)
- Your frontend application

Make sure to authenticate first by logging in to get the JWT token cookie.

