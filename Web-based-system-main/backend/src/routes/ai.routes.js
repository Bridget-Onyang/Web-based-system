const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const { askAssistant } = require('../services/ai.service');

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

const askSchema = z.object({
  message: z.string().min(2).max(1200),
  context: z
    .object({
      soil: z.union([z.string(), z.number()]).optional(),
      temp: z.union([z.string(), z.number()]).optional(),
      harvest: z.union([z.string(), z.number()]).optional(),
      sort: z.union([z.string(), z.number()]).optional(),
    })
    .optional(),
});

router.post('/chat', requireAuth, aiLimiter, async (req, res, next) => {
  try {
    const input = askSchema.parse(req.body);
    const reply = await askAssistant(input.message, input.context || {});
    res.json({ reply });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
