const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const aiRoutes = require('./routes/ai.routes');
const farmRoutes = require('./routes/farm.routes');
const { errorHandler } = require('./middleware/error');

class App {
  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  initializeMiddlewares() {
    this.app.use(helmet());
    this.app.use(cors()); // Allow all origins for easier local development
    this.app.use(express.json({ limit: '1mb' }));
    this.app.use(morgan('dev'));
  }

  initializeRoutes() {
    this.app.get('/', (req, res) => {
      res.json({ name: 'FarmWatch API', status: 'running' });
    });

    this.app.use('/api/health', healthRoutes);
    this.app.use('/api/auth', authRoutes);
    this.app.use('/api/ai', aiRoutes);
    this.app.use('/api/farm', farmRoutes);
    
    // Catch unhandled routes
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Route not found' });
    });
  }

  initializeErrorHandling() {
    this.app.use(errorHandler);
  }

  getInstance() {
    return this.app;
  }
}

module.exports = new App().getInstance();
