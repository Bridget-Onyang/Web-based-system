const express = require('express');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const farmService = require('../services/farm.service');

const router = express.Router();
router.use(requireAuth);

const fieldSchema = z.object({
  name: z.string().min(1),
  crop: z.string().min(1),
  sizeAcres: z.number().nonnegative().optional(),
  plantedDate: z.string().optional(),
  notes: z.string().optional(),
});

const noteSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  tag: z.string().optional(),
});

const telemetrySchema = z.object({
  soilPct: z.number(),
  tempPct: z.number(),
  harvestPct: z.number(),
  sortPct: z.number(),
});

const taskSchema = z.object({
  name: z.string().min(1),
  date: z.string().min(1),
  field: z.string().optional(),
  type: z.string().optional(),
});

const alertSchema = z.object({
  module: z.string().min(1),
  message: z.string().min(1),
  severity: z.string().optional(),
});

const profitSchema = z.object({
  season: z.string().min(1),
  crop: z.string().min(1),
  yieldKg: z.number(),
  rawRevenue: z.number(),
  packagedRevenue: z.number(),
  totalCosts: z.number(),
  rawProfit: z.number(),
  packagedProfit: z.number(),
});

router.get('/fields', async (req, res, next) => {
  try {
    const fields = await farmService.getFields(req.user.id);
    res.json({ fields });
  } catch (err) {
    next(err);
  }
});

router.post('/fields', async (req, res, next) => {
  try {
    const input = fieldSchema.parse(req.body);
    const field = await farmService.createField(req.user.id, input);
    res.status(201).json({ field });
  } catch (err) {
    next(err);
  }
});

router.delete('/fields/:id', async (req, res, next) => {
  try {
    const ok = await farmService.deleteField(req.user.id, req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Field not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.get('/notes', async (req, res, next) => {
  try {
    const notes = await farmService.getNotes(req.user.id);
    res.json({ notes });
  } catch (err) {
    next(err);
  }
});

router.post('/notes', async (req, res, next) => {
  try {
    const input = noteSchema.parse(req.body);
    const note = await farmService.createNote(req.user.id, input);
    res.status(201).json({ note });
  } catch (err) {
    next(err);
  }
});

router.delete('/notes/:id', async (req, res, next) => {
  try {
    const ok = await farmService.deleteNote(req.user.id, req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Note not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.get('/telemetry', async (req, res, next) => {
  try {
    const readings = await farmService.getTelemetry(req.user.id);
    res.json({ readings });
  } catch (err) {
    next(err);
  }
});

router.post('/telemetry', async (req, res, next) => {
  try {
    const input = telemetrySchema.parse(req.body);
    const reading = await farmService.createTelemetry(req.user.id, input);
    res.status(201).json({ reading });
  } catch (err) {
    next(err);
  }
});

router.delete('/telemetry/:id', async (req, res, next) => {
  try {
    const ok = await farmService.deleteTelemetryById(req.user.id, req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Reading not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/telemetry', async (req, res, next) => {
  try {
    await farmService.deleteAllTelemetry(req.user.id);
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.get('/tasks', async (req, res, next) => {
  try {
    const tasks = await farmService.getTasks(req.user.id);
    return res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

router.post('/tasks', async (req, res, next) => {
  try {
    const input = taskSchema.parse(req.body);
    const task = await farmService.createTask(req.user.id, input);
    return res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch('/tasks/:id/toggle', async (req, res, next) => {
  try {
    const task = await farmService.toggleTask(req.user.id, req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const ok = await farmService.deleteTask(req.user.id, req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.get('/alerts', async (req, res, next) => {
  try {
    const alerts = await farmService.getAlerts(req.user.id);
    return res.json({ alerts });
  } catch (err) {
    next(err);
  }
});

router.post('/alerts', async (req, res, next) => {
  try {
    const input = alertSchema.parse(req.body);
    const alert = await farmService.createAlert(req.user.id, input);
    return res.status(201).json({ alert });
  } catch (err) {
    next(err);
  }
});

router.delete('/alerts', async (req, res, next) => {
  try {
    await farmService.deleteAllAlerts(req.user.id);
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.get('/profits', async (req, res, next) => {
  try {
    const profits = await farmService.getProfits(req.user.id);
    return res.json({ profits });
  } catch (err) {
    next(err);
  }
});

router.post('/profits', async (req, res, next) => {
  try {
    const input = profitSchema.parse(req.body);
    const profit = await farmService.createProfit(req.user.id, input);
    return res.status(201).json({ profit });
  } catch (err) {
    next(err);
  }
});

router.delete('/profits/:id', async (req, res, next) => {
  try {
    const ok = await farmService.deleteProfit(req.user.id, req.params.id);
    if (!ok) {
      return res.status(404).json({ error: 'Profit entry not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
