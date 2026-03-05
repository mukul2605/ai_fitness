const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ChatSession = require('../models/ChatSession');

// Get all chat sessions for a user
router.get('/sessions', auth, async (req, res) => {
  try {
    const sessions = await ChatSession.find({ userId: req.userId })
      .select('title lastMessageAt createdAt messages')
      .sort({ lastMessageAt: -1 })
      .limit(50);

    // Add preview of last message
    const sessionsWithPreview = sessions.map(session => ({
      id: session._id,
      title: session.title,
      lastMessageAt: session.lastMessageAt,
      createdAt: session.createdAt,
      messageCount: session.messages.length,
      preview: session.messages.length > 0 
        ? session.messages[session.messages.length - 1].content.substring(0, 100)
        : ''
    }));

    res.json(sessionsWithPreview);
  } catch (error) {
    console.error('Error fetching chat sessions:', error);
    res.status(500).json({ error: 'Failed to fetch chat sessions' });
  }
});

// Get a specific chat session
router.get('/sessions/:sessionId', auth, async (req, res) => {
  try {
    const session = await ChatSession.findOne({
      _id: req.params.sessionId,
      userId: req.userId
    });

    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    res.json({
      id: session._id,
      title: session.title,
      messages: session.messages,
      createdAt: session.createdAt,
      lastMessageAt: session.lastMessageAt
    });
  } catch (error) {
    console.error('Error fetching chat session:', error);
    res.status(500).json({ error: 'Failed to fetch chat session' });
  }
});

// Create a new chat session
router.post('/sessions', auth, async (req, res) => {
  try {
    const { title } = req.body;

    const session = new ChatSession({
      userId: req.userId,
      title: title || 'New Chat',
      messages: []
    });

    await session.save();

    res.status(201).json({
      id: session._id,
      title: session.title,
      messages: session.messages,
      createdAt: session.createdAt
    });
  } catch (error) {
    console.error('Error creating chat session:', error);
    res.status(500).json({ error: 'Failed to create chat session' });
  }
});

// Add a message to a chat session
router.post('/sessions/:sessionId/messages', auth, async (req, res) => {
  try {
    const { role, content } = req.body;

    if (!role || !content) {
      return res.status(400).json({ error: 'Role and content are required' });
    }

    const session = await ChatSession.findOne({
      _id: req.params.sessionId,
      userId: req.userId
    });

    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    session.messages.push({ role, content, timestamp: new Date() });
    
    // Auto-generate title from first user message if still "New Chat"
    if (session.title === 'New Chat' && role === 'user' && session.messages.length === 1) {
      session.title = content.substring(0, 50) + (content.length > 50 ? '...' : '');
    }

    await session.save();

    res.json({
      id: session._id,
      title: session.title,
      messages: session.messages
    });
  } catch (error) {
    console.error('Error adding message:', error);
    res.status(500).json({ error: 'Failed to add message' });
  }
});

// Delete a chat session
router.delete('/sessions/:sessionId', auth, async (req, res) => {
  try {
    const session = await ChatSession.findOneAndDelete({
      _id: req.params.sessionId,
      userId: req.userId
    });

    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    res.json({ message: 'Chat session deleted successfully' });
  } catch (error) {
    console.error('Error deleting chat session:', error);
    res.status(500).json({ error: 'Failed to delete chat session' });
  }
});

// Update chat session title
router.patch('/sessions/:sessionId', auth, async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const session = await ChatSession.findOneAndUpdate(
      { _id: req.params.sessionId, userId: req.userId },
      { title },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    res.json({
      id: session._id,
      title: session.title
    });
  } catch (error) {
    console.error('Error updating chat session:', error);
    res.status(500).json({ error: 'Failed to update chat session' });
  }
});

module.exports = router;
