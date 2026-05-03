const jwt = require('jsonwebtoken');

class TokenService {
  constructor(envConfig) {
    this.env = envConfig;
  }

  createAccessToken(user) {
    return jwt.sign({ email: user.email }, this.env.jwtAccessSecret, {
      subject: String(user.id),
      expiresIn: this.env.jwtAccessExpires,
    });
  }

  createRefreshToken(user) {
    return jwt.sign({ email: user.email }, this.env.jwtRefreshSecret, {
      subject: String(user.id),
      expiresIn: this.env.jwtRefreshExpires,
    });
  }
}

const env = require('../config/env');
module.exports = new TokenService(env);
