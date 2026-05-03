const express = require('express');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const env = require('../config/env');
const userService = require('../services/user.service');
const tokenService = require('../services/token.service');

const router = express.Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  farmName: z.string().min(1),
  location: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);

    const existing = await userService.findByEmail(input.email);
    if (existing) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    const user = await userService.create(input);
    const accessToken = tokenService.createAccessToken(user);
    const refreshToken = tokenService.createRefreshToken(user);

    return res.status(201).json({ user, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const user = await userService.findByEmail(input.email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const ok = await userService.verifyPassword(user, input.password);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      farm_name: user.farm_name,
      location: user.location,
    };

    const accessToken = tokenService.createAccessToken(safeUser);
    const refreshToken = tokenService.createRefreshToken(safeUser);

    return res.json({ user: safeUser, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken;
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken is required' });
    }

    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    const user = await userService.findById(payload.sub);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const accessToken = tokenService.createAccessToken({ id: user.id, email: user.email });
    return res.json({ accessToken });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await userService.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (err) {
    next(err);
  }
});

const updateProfileSchema = z.object({
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  farm_name: z.string().optional(),
  location: z.string().optional(),
  soil_threshold: z.number().optional(),
  temp_threshold: z.number().optional(),
  harvest_threshold: z.number().optional(),
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const input = updateProfileSchema.parse(req.body);
    const updatedUser = await userService.updateById(req.user.id, input);
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: updatedUser });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
