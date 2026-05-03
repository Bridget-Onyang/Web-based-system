const pool = require('../db/pool');

class FarmService {
  constructor(dbPool) {
    this.db = dbPool;
  }

  // --- Fields ---
  async getFields(userId) {
    const result = await this.db.query(
      `SELECT id, name, crop, size_acres, planted_date, notes, created_at
       FROM fields
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async createField(userId, data) {
    const result = await this.db.query(
      `INSERT INTO fields (user_id, name, crop, size_acres, planted_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, crop, size_acres, planted_date, notes, created_at`,
      [
        userId,
        data.name,
        data.crop,
        data.sizeAcres ?? null,
        data.plantedDate || null,
        data.notes || null,
      ]
    );
    return result.rows[0];
  }

  async deleteField(userId, fieldId) {
    const result = await this.db.query(
      'DELETE FROM fields WHERE id = $1 AND user_id = $2 RETURNING id',
      [fieldId, userId]
    );
    return result.rowCount > 0;
  }

  // --- Notes ---
  async getNotes(userId) {
    const result = await this.db.query(
      `SELECT id, title, body, tag, created_at
       FROM notes
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async createNote(userId, data) {
    const result = await this.db.query(
      `INSERT INTO notes (user_id, title, body, tag)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, body, tag, created_at`,
      [userId, data.title, data.body, data.tag || null]
    );
    return result.rows[0];
  }

  async deleteNote(userId, noteId) {
    const result = await this.db.query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id',
      [noteId, userId]
    );
    return result.rowCount > 0;
  }

  // --- Telemetry ---
  async getTelemetry(userId) {
    const result = await this.db.query(
      `SELECT id, soil_pct, temp_pct, harvest_pct, sort_pct, measured_at
       FROM telemetry_history
       WHERE user_id = $1
       ORDER BY measured_at DESC
       LIMIT 500`,
      [userId]
    );
    return result.rows;
  }

  async createTelemetry(userId, data) {
    const result = await this.db.query(
      `INSERT INTO telemetry_history (user_id, soil_pct, temp_pct, harvest_pct, sort_pct)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, soil_pct, temp_pct, harvest_pct, sort_pct, measured_at`,
      [userId, data.soilPct, data.tempPct, data.harvestPct, data.sortPct]
    );
    return result.rows[0];
  }

  async deleteTelemetryById(userId, telemetryId) {
    const result = await this.db.query(
      'DELETE FROM telemetry_history WHERE id = $1 AND user_id = $2 RETURNING id',
      [telemetryId, userId]
    );
    return result.rowCount > 0;
  }

  async deleteAllTelemetry(userId) {
    await this.db.query('DELETE FROM telemetry_history WHERE user_id = $1', [userId]);
    return true;
  }

  // --- Tasks ---
  async getTasks(userId) {
    const result = await this.db.query(
      `SELECT id, name, due_date, field_name, type, done, created_at
       FROM calendar_tasks
       WHERE user_id = $1
       ORDER BY due_date ASC, created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async createTask(userId, data) {
    const result = await this.db.query(
      `INSERT INTO calendar_tasks (user_id, name, due_date, field_name, type, done)
       VALUES ($1, $2, $3, $4, $5, false)
       RETURNING id, name, due_date, field_name, type, done, created_at`,
      [userId, data.name, data.date, data.field || null, data.type || null]
    );
    return result.rows[0];
  }

  async toggleTask(userId, taskId) {
    const result = await this.db.query(
      `UPDATE calendar_tasks
       SET done = NOT done
       WHERE id = $1 AND user_id = $2
       RETURNING id, name, due_date, field_name, type, done, created_at`,
      [taskId, userId]
    );
    return result.rows[0] || null;
  }

  async deleteTask(userId, taskId) {
    const result = await this.db.query(
      'DELETE FROM calendar_tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [taskId, userId]
    );
    return result.rowCount > 0;
  }

  // --- Alerts ---
  async getAlerts(userId) {
    const result = await this.db.query(
      `SELECT id, module, message, severity, created_at
       FROM alerts
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [userId]
    );
    return result.rows;
  }

  async createAlert(userId, data) {
    const result = await this.db.query(
      `INSERT INTO alerts (user_id, module, message, severity)
       VALUES ($1, $2, $3, $4)
       RETURNING id, module, message, severity, created_at`,
      [userId, data.module, data.message, data.severity || 'warn']
    );
    return result.rows[0];
  }

  async deleteAllAlerts(userId) {
    await this.db.query('DELETE FROM alerts WHERE user_id = $1', [userId]);
    return true;
  }

  // --- Profits ---
  async getProfits(userId) {
    const result = await this.db.query(
      `SELECT id, season, crop, yield_kg, raw_revenue, packaged_revenue, total_costs, raw_profit, packaged_profit, created_at
       FROM profit_entries
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async createProfit(userId, data) {
    const result = await this.db.query(
      `INSERT INTO profit_entries (user_id, season, crop, yield_kg, raw_revenue, packaged_revenue, total_costs, raw_profit, packaged_profit)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, season, crop, yield_kg, raw_revenue, packaged_revenue, total_costs, raw_profit, packaged_profit, created_at`,
      [
        userId,
        data.season,
        data.crop,
        data.yieldKg,
        data.rawRevenue,
        data.packagedRevenue,
        data.totalCosts,
        data.rawProfit,
        data.packagedProfit,
      ]
    );
    return result.rows[0];
  }

  async deleteProfit(userId, profitId) {
    const result = await this.db.query(
      'DELETE FROM profit_entries WHERE id = $1 AND user_id = $2 RETURNING id',
      [profitId, userId]
    );
    return result.rowCount > 0;
  }
}

module.exports = new FarmService(pool);