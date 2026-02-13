import cron from 'node-cron';
import { gasPoolManager } from '../managers/GasPoolManager';
import { transactionTracker } from '../managers/TransactionTracker';
import { campaignLifecycleManager } from '../managers/CampaignLifecycleManager';

export function setupCronJobs(): void {
  // Check gas pool balance every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      await gasPoolManager.recordBalance();
      await gasPoolManager.checkAndAlert();
      console.log('[CRON] Gas pool balance checked');
    } catch (error) {
      console.error('[CRON] Gas pool check failed:', error);
    }
  });

  // Monitor campaign deadlines every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    try {
      await campaignLifecycleManager.monitorCampaignDeadlines();
      console.log('[CRON] Campaign deadlines checked');
    } catch (error) {
      console.error('[CRON] Campaign deadline check failed:', error);
    }
  });

  // Generate daily analytics snapshot at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      await transactionTracker.generateDailySnapshot();
      console.log('[CRON] Daily analytics snapshot generated');
    } catch (error) {
      console.error('[CRON] Daily snapshot failed:', error);
    }
  });

  // Attempt to resume sponsorship every 10 minutes (if paused)
  cron.schedule('*/10 * * * *', async () => {
    if (gasPoolManager.isPaused()) {
      try {
        await gasPoolManager.resumeSponsorship();
      } catch (error) {
        console.error('[CRON] Resume check failed:', error);
      }
    }
  });

  console.log('Cron jobs scheduled');
}
