
const Post = require('../models/post');
const User = require('../models/users');

// Create a new post
async function createPost(req, res) {
    try {
        const { title, content } = req.body;
        
        // req.user is a full user document from auth middleware; store just the id
        const author = req.user._id || req.user.id || req.user; 
        
        if (!title || !content) {
            return res.status(400).json({ 
                success: false, 
                message: 'Title and content are required' 
            });
        }

        const postData = {
            title,
            content,
            author
        };

        // Add image URL if image was uploaded
        if (req.file) {
            // For local storage, we need to serve the image via HTTP
            postData.image = `/uploads/${req.file.filename}`; // Local file path
        }

        const post = new Post(postData);
        await post.save();
        
        // Populate author details
        await post.populate('author', 'name email');
        
        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: post
        });
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

// Get all posts with pagination
async function getPosts(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await Post.find()
            .populate('author', 'name email')
            .populate('comments.user', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPosts = await Post.countDocuments();
        const totalPages = Math.ceil(totalPosts / limit);

        res.status(200).json({
            success: true,
            data: {
                posts,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalPosts,
                    hasNext: page < totalPages,
                    hasPrev: page > 1
                }
            }
        });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

// Get a single post by ID
async function getPost(req, res) {
    try {
        const { id } = req.params;
        
        const post = await Post.findById(id)
            .populate('author', 'name email')
            .populate('comments.user', 'name email');

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        res.status(200).json({
            success: true,
            data: post
        });
    } catch (error) {
        console.error('Error fetching post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

// Update a post
async function updatePost(req, res) {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        const userId = req.user.id;

        const post = await Post.findById(id);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Check if user is the author
        if (post.author.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this post'
            });
        }

        const updateData = { updatedAt: new Date() };
        
        if (title) updateData.title = title;
        if (content) updateData.content = content;
        
        // Add new image if uploaded
        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        }

        const updatedPost = await Post.findByIdAndUpdate(id, updateData, { new: true })
            .populate('author', 'name email')
            .populate('comments.user', 'name email');

        res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: updatedPost
        });
    } catch (error) {
        console.error('Error updating post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

// Delete a post
async function deletePost(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const post = await Post.findById(id);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        // Check if user is the author
        if (post.author.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this post'
            });
        }

        await Post.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

// Like/Unlike a post
async function toggleLike(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const post = await Post.findById(id);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const isLiked = post.likes.includes(userId);
        
        if (isLiked) {
            post.likes.pull(userId);
        } else {
            post.likes.push(userId);
        }

        await post.save();

        res.status(200).json({
            success: true,
            message: isLiked ? 'Post unliked' : 'Post liked',
            data: {
                likes: post.likes.length,
                isLiked: !isLiked
            }
        });
    } catch (error) {
        console.error('Error toggling like:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

// Add comment to a post
async function addComment(req, res) {
    try {
        const { id } = req.params;
        const { text } = req.body;
        const userId = req.user.id;

        if (!text) {
            return res.status(400).json({
                success: false,
                message: 'Comment text is required'
            });
        }

        const post = await Post.findById(id);
        
        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const comment = {
            user: userId,
            text
        };

        post.comments.push(comment);
        await post.save();

        // Populate the new comment with user details
        await post.populate('comments.user', 'name email');

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            data: post.comments[post.comments.length - 1]
        });
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

module.exports = {
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment
}