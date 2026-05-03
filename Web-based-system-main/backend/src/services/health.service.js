const pool = require('../db/pool');

class HealthService {
  constructor(dbPool) {
    this.db = dbPool;
  }

  async checkDatabaseConnection() {
    try {
      await this.db.query('SELECT 1');
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new HealthService(pool);