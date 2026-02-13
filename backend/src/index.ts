import express from 'express';
import cors from 'cors';
import { config } from './utils/config';
import sponsorRoutes from './routes/sponsor';
import adminRoutes from './routes/admin';
import { setupCronJobs } from './cron/jobs';

const app = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

// Routes
app.use('/api', sponsorRoutes);
app.use('/admin', adminRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(config.port, () => {
  console.log(`BetterFund backend running on port ${config.port}`);

  // Setup cron jobs
  setupCronJobs();
});
