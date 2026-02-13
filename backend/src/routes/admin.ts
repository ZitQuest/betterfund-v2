import { Router, Request, Response } from 'express';
import { gasPoolManager } from '../managers/GasPoolManager';
import { transactionTracker } from '../managers/TransactionTracker';
import { campaignLifecycleManager } from '../managers/CampaignLifecycleManager';
import { query } from '../db';

const router = Router();

// GET /admin/dashboard - Full dashboard data
router.get('/dashboard', async (_req: Request, res: Response) => {
  try {
    const [gasPool, platformAnalytics, campaignStats, recentTransactions] = await Promise.all([
      gasPoolManager.getStatus(),
      transactionTracker.getPlatformAnalytics(),
      campaignLifecycleManager.getCampaignStats(),
      transactionTracker.getRecentTransactions(20),
    ]);

    res.json({
      gasPool,
      platform: {
        totalCampaigns: campaignStats.totalCampaigns,
        activeCampaigns: campaignStats.activeCampaigns,
        totalGasSpent: platformAnalytics.totalGasSpentXtz.toFixed(6),
        totalTransactions: platformAnalytics.totalTransactions,
      },
      campaigns: campaignStats,
      recentTransactions,
    });
  } catch (error: unknown) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// GET /admin/gas-pool - Gas pool status
router.get('/gas-pool', async (_req: Request, res: Response) => {
  try {
    const status = await gasPoolManager.getStatus();
    res.json(status);
  } catch (error: unknown) {
    console.error('Gas pool status error:', error);
    res.status(500).json({ error: 'Failed to fetch gas pool status' });
  }
});

// GET /admin/analytics - Platform analytics
router.get('/analytics', async (_req: Request, res: Response) => {
  try {
    const analytics = await transactionTracker.getPlatformAnalytics();
    res.json(analytics);
  } catch (error: unknown) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// GET /admin/analytics/daily - Daily analytics history
router.get('/analytics/daily', async (_req: Request, res: Response) => {
  try {
    const result = await query(
      `SELECT * FROM daily_analytics ORDER BY date DESC LIMIT 30`
    );
    res.json(result.rows);
  } catch (error: unknown) {
    console.error('Daily analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch daily analytics' });
  }
});

// GET /admin/alerts - Recent alerts
router.get('/alerts', async (_req: Request, res: Response) => {
  try {
    const result = await query(
      `SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50`
    );
    res.json(result.rows);
  } catch (error: unknown) {
    console.error('Alerts error:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// POST /admin/gas-pool/resume - Resume sponsorship
router.post('/gas-pool/resume', async (_req: Request, res: Response) => {
  try {
    await gasPoolManager.resumeSponsorship();
    res.json({ success: true, message: 'Sponsorship resumed' });
  } catch (_error: unknown) {
    res.status(500).json({ error: 'Failed to resume sponsorship' });
  }
});

export default router;
