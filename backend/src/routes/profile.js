const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        error: { code: 'USER_NOT_FOUND', message: 'User not found' }
      });
    }
    
    // Convert to plain object and add id field
    const userObj = user.toObject();
    userObj.id = userObj._id;
    
    res.json(userObj);
  } catch (error) {
    res.status(500).json({
      error: { code: 'SERVER_ERROR', message: error.message }
    });
  }
});

router.put('/',
  authMiddleware,
  body('age').optional().isInt({ min: 13, max: 120 }),
  body('height').optional().isFloat({ min: 100, max: 250 }),
  body('currentWeight').optional().isFloat({ min: 30, max: 300 }),
  body('gender').optional().isIn(['male', 'female', 'other']),
  body('goal').optional().isIn(['fat_loss', 'muscle_gain', 'maintain']),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const updates = {};
      ['age', 'height', 'currentWeight', 'gender', 'goal'].forEach(field => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      });

      const user = await User.findByIdAndUpdate(
        req.userId,
        updates,
        { new: true, runValidators: true }
      ).select('-password');

      // Convert to plain object and add id field
      const userObj = user.toObject();
      userObj.id = userObj._id;

      res.json(userObj);
    } catch (error) {
      res.status(500).json({
        error: { code: 'SERVER_ERROR', message: error.message }
      });
    }
  }
);

module.exports = router;
