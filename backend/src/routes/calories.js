const express = require('express');
const { body, query, validationResult } = require('express-validator');
const CalorieLog = require('../models/CalorieLog');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/',
  authMiddleware,
  body('mealName').notEmpty(),
  body('calories').isFloat({ min: 0, max: 5000 }),
  body('proteinGrams').optional().isFloat({ min: 0 }),
  body('carbsGrams').optional().isFloat({ min: 0 }),
  body('fatGrams').optional().isFloat({ min: 0 }),
  body('date').optional().isISO8601(),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const calorieLog = new CalorieLog({
        userId: req.userId,
        ...req.body
      });

      await calorieLog.save();
      res.status(201).json(calorieLog);
    } catch (error) {
      res.status(500).json({
        error: { code: 'SERVER_ERROR', message: error.message }
      });
    }
  }
);

router.get('/',
  authMiddleware,
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const filter = { userId: req.userId };
      if (req.query.startDate || req.query.endDate) {
        filter.date = {};
        if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
        if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
      }

      const logs = await CalorieLog.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit);

      const total = await CalorieLog.countDocuments(filter);

      res.json({
        logs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      res.status(500).json({
        error: { code: 'SERVER_ERROR', message: error.message }
      });
    }
  }
);

module.exports = router;
