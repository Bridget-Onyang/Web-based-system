const bcrypt = require('bcryptjs');
const pool = require('../db/pool');

class UserService {
  constructor(dbPool) {
    this.db = dbPool;
  }

  async findByEmail(email) {
    const result = await this.db.query('SELECT * FROM users WHERE email = $1 LIMIT 1', [email]);
    return result.rows[0] || null;
  }

  async findById(id) {
    const result = await this.db.query(
      'SELECT id, email, first_name, last_name, farm_name, location, soil_threshold, temp_threshold, harvest_threshold, created_at FROM users WHERE id = $1 LIMIT 1', 
      [id]
    );
    return result.rows[0] || null;
  }

  async updateById(id, payload) {
    const result = await this.db.query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           farm_name = COALESCE($3, farm_name),
           location = COALESCE($4, location),
           soil_threshold = COALESCE($5, soil_threshold),
           temp_threshold = COALESCE($6, temp_threshold),
           harvest_threshold = COALESCE($7, harvest_threshold),
           updated_at = NOW()
       WHERE id = $8
       RETURNING id, email, first_name, last_name, farm_name, location, soil_threshold, temp_threshold, harvest_threshold, updated_at`,
      [
        payload.first_name, 
        payload.last_name, 
        payload.farm_name, 
        payload.location,
        payload.soil_threshold,
        payload.temp_threshold,
        payload.harvest_threshold,
        id
      ]
    );
    return result.rows[0] || null;
  }

  async create(payload) {
    const passwordHash = await bcrypt.hash(payload.password, 12);

    const result = await this.db.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, farm_name, location)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, first_name, last_name, farm_name, location, created_at`,
      [
        payload.email,
        passwordHash,
        payload.firstName,
        payload.lastName || null,
        payload.farmName,
        payload.location || null,
      ]
    );

    return result.rows[0];
  }

  async verifyPassword(user, plainPassword) {
    return bcrypt.compare(plainPassword, user.password_hash);
  }
}

// Export a singleton instance using the default DB pool
module.exports = new UserService(pool);
