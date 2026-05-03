const express = require('express');
const healthService = require('../services/health.service');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const isDbConnected = await healthService.checkDatabaseConnection();
    if (!isDbConnected) {
      throw new Error('Database connection failed');
    }
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
