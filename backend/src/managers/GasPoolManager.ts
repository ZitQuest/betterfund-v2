import { ethers } from 'ethers';
import { config } from '../utils/config';
import { getProvider, getGasPoolWallet } from '../utils/contracts';
import { sendAlert } from '../utils/alerts';
import { query } from '../db';

export class GasPoolManager {
  private paused = false;

  async getCurrentBalance(): Promise<{ wei: bigint; xtz: number }> {
    const provider = getProvider();
    const wallet = getGasPoolWallet();
    const balance = await provider.getBalance(wallet.address);
    const xtz = parseFloat(ethers.formatEther(balance));
    return { wei: balance, xtz };
  }

  async recordBalance(): Promise<void> {
    const { wei, xtz } = await this.getCurrentBalance();
    await query(
      'INSERT INTO gas_pool_balance (balance_wei, balance_xtz) VALUES ($1, $2)',
      [wei.toString(), xtz]
    );
  }

  async checkAndAlert(): Promise<void> {
    const { xtz } = await this.getCurrentBalance();

    if (xtz < config.refillThresholdXtz) {
      await sendAlert({
        type: 'critical_balance',
        severity: 'critical',
        message: `Gas pool balance CRITICAL: ${xtz.toFixed(4)} XTZ (threshold: ${config.refillThresholdXtz} XTZ)`,
        data: { balance: xtz.toFixed(4), threshold: config.refillThresholdXtz },
      });

      if (!this.paused) {
        await this.pauseSponsorship();
      }
    } else if (xtz < config.alertThresholdXtz) {
      await sendAlert({
        type: 'low_balance',
        severity: 'warning',
        message: `Gas pool balance low: ${xtz.toFixed(4)} XTZ (threshold: ${config.alertThresholdXtz} XTZ)`,
        data: { balance: xtz.toFixed(4), threshold: config.alertThresholdXtz },
      });
    }
  }

  async estimateMonthlyBurn(): Promise<number> {
    const result = await query(
      `SELECT COALESCE(SUM(gas_cost_xtz), 0) as total_gas
       FROM transactions
       WHERE created_at >= NOW() - INTERVAL '30 days'
       AND status = 'confirmed'`
    );
    return parseFloat(result.rows[0].total_gas) || 0;
  }

  async predictRunway(): Promise<{ daysRemaining: number; estimatedDepletionDate: string }> {
    const { xtz: currentBalance } = await this.getCurrentBalance();
    const monthlyBurn = await this.estimateMonthlyBurn();

    if (monthlyBurn === 0) {
      return {
        daysRemaining: 999,
        estimatedDepletionDate: 'N/A - No recent spending',
      };
    }

    const dailyBurn = monthlyBurn / 30;
    const daysRemaining = Math.floor(currentBalance / dailyBurn);
    const depletionDate = new Date();
    depletionDate.setDate(depletionDate.getDate() + daysRemaining);

    return {
      daysRemaining,
      estimatedDepletionDate: depletionDate.toISOString(),
    };
  }

  async pauseSponsorship(): Promise<void> {
    this.paused = true;
    console.log('Sponsorship PAUSED due to low balance');
    await sendAlert({
      type: 'critical_balance',
      severity: 'critical',
      message: 'Gas pool sponsorship has been PAUSED due to critically low balance',
    });
  }

  async resumeSponsorship(): Promise<void> {
    const { xtz } = await this.getCurrentBalance();
    if (xtz >= config.minBalanceXtz) {
      this.paused = false;
      console.log('Sponsorship RESUMED');
      await sendAlert({
        type: 'refill_needed',
        severity: 'info',
        message: `Gas pool sponsorship RESUMED. Balance: ${xtz.toFixed(4)} XTZ`,
      });
    }
  }

  isPaused(): boolean {
    return this.paused;
  }

  async getStatus(): Promise<{
    balance: number;
    isPaused: boolean;
    runway: { daysRemaining: number; estimatedDepletionDate: string };
    monthlyBurn: number;
  }> {
    const { xtz } = await this.getCurrentBalance();
    const runway = await this.predictRunway();
    const monthlyBurn = await this.estimateMonthlyBurn();

    return {
      balance: xtz,
      isPaused: this.paused,
      runway,
      monthlyBurn,
    };
  }
}

export const gasPoolManager = new GasPoolManager();
