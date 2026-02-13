import { ethers } from 'ethers';
import { getProvider } from '../utils/contracts';
import { query } from '../db';

export type TransactionType = 'CREATE_CAMPAIGN' | 'CONTRIBUTE' | 'APPROVE_REQUEST' | 'FINALIZE_REQUEST';

interface TransactionRecord {
  id: number;
  tx_hash: string;
  tx_type: TransactionType;
  from_address: string;
  to_address: string;
  campaign_address: string | null;
  creator_address: string | null;
  sponsored: boolean;
  status: string;
  gas_used: string | null;
  gas_price: string | null;
  gas_cost_wei: string | null;
  gas_cost_xtz: number | null;
  block_number: number | null;
  created_at: string;
  confirmed_at: string | null;
}

interface TrackTransactionParams {
  txHash: string;
  txType: TransactionType;
  fromAddress: string;
  toAddress: string;
  campaignAddress?: string;
  creatorAddress?: string;
  sponsored?: boolean;
}

export class TransactionTracker {
  async trackTransaction(params: TrackTransactionParams): Promise<void> {
    const { txHash, txType, fromAddress, toAddress, campaignAddress, creatorAddress, sponsored } = params;

    // Insert pending transaction
    await query(
      `INSERT INTO transactions (tx_hash, tx_type, from_address, to_address, campaign_address, creator_address, sponsored, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       ON CONFLICT (tx_hash) DO NOTHING`,
      [txHash, txType, fromAddress, toAddress, campaignAddress || null, creatorAddress || null, sponsored || false]
    );

    // Wait for confirmation and update gas costs
    this.confirmTransaction(txHash).catch(err =>
      console.error(`Failed to confirm tx ${txHash}:`, err)
    );
  }

  private async confirmTransaction(txHash: string): Promise<void> {
    const provider = getProvider();
    const receipt = await provider.waitForTransaction(txHash, 1, 60000);

    if (!receipt) {
      await query(
        `UPDATE transactions SET status = 'failed' WHERE tx_hash = $1`,
        [txHash]
      );
      return;
    }

    const gasUsed = receipt.gasUsed.toString();
    const gasPrice = receipt.gasPrice?.toString() || '0';
    const gasCostWei = (receipt.gasUsed * (receipt.gasPrice || 0n)).toString();
    const gasCostXtz = parseFloat(ethers.formatEther(receipt.gasUsed * (receipt.gasPrice || 0n)));

    await query(
      `UPDATE transactions
       SET status = $1, gas_used = $2, gas_price = $3, gas_cost_wei = $4, gas_cost_xtz = $5,
           block_number = $6, confirmed_at = NOW()
       WHERE tx_hash = $7`,
      [
        receipt.status === 1 ? 'confirmed' : 'failed',
        gasUsed,
        gasPrice,
        gasCostWei,
        gasCostXtz,
        receipt.blockNumber,
        txHash,
      ]
    );
  }

  async getCampaignGasUsage(campaignAddress: string): Promise<{ totalGasXtz: number; transactionCount: number }> {
    const result = await query(
      `SELECT COALESCE(SUM(gas_cost_xtz), 0) as total_gas, COUNT(*) as tx_count
       FROM transactions
       WHERE campaign_address = $1 AND status = 'confirmed'`,
      [campaignAddress]
    );

    return {
      totalGasXtz: parseFloat(result.rows[0].total_gas),
      transactionCount: parseInt(result.rows[0].tx_count),
    };
  }

  async getPlatformAnalytics(): Promise<{
    totalTransactions: number;
    totalGasSpentXtz: number;
    sponsoredTransactions: number;
    avgGasPerTransaction: number;
  }> {
    const result = await query(
      `SELECT
         COUNT(*) as total_tx,
         COALESCE(SUM(gas_cost_xtz), 0) as total_gas,
         COUNT(*) FILTER (WHERE sponsored = true) as sponsored_tx,
         COALESCE(AVG(gas_cost_xtz), 0) as avg_gas
       FROM transactions
       WHERE status = 'confirmed'`
    );

    const row = result.rows[0];
    return {
      totalTransactions: parseInt(row.total_tx),
      totalGasSpentXtz: parseFloat(row.total_gas),
      sponsoredTransactions: parseInt(row.sponsored_tx),
      avgGasPerTransaction: parseFloat(row.avg_gas),
    };
  }

  async generateDailySnapshot(): Promise<void> {
    const today = new Date().toISOString().split('T')[0];

    const stats = await query(
      `SELECT
         COUNT(*) FILTER (WHERE tx_type = 'CREATE_CAMPAIGN') as campaigns_created,
         COUNT(*) FILTER (WHERE tx_type = 'CREATE_CAMPAIGN' AND sponsored = true) as sponsored_campaigns,
         COALESCE(SUM(gas_cost_xtz), 0) as total_gas,
         COUNT(*) as total_tx,
         COALESCE(AVG(gas_cost_xtz) FILTER (WHERE tx_type = 'CREATE_CAMPAIGN'), 0) as avg_gas_campaign
       FROM transactions
       WHERE DATE(created_at) = $1 AND status = 'confirmed'`,
      [today]
    );

    const row = stats.rows[0];
    await query(
      `INSERT INTO daily_analytics (date, campaigns_created, sponsored_campaigns, total_gas_spent_xtz, total_transactions, avg_gas_per_campaign_xtz)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (date) DO UPDATE SET
         campaigns_created = EXCLUDED.campaigns_created,
         sponsored_campaigns = EXCLUDED.sponsored_campaigns,
         total_gas_spent_xtz = EXCLUDED.total_gas_spent_xtz,
         total_transactions = EXCLUDED.total_transactions,
         avg_gas_per_campaign_xtz = EXCLUDED.avg_gas_per_campaign_xtz`,
      [today, row.campaigns_created, row.sponsored_campaigns, row.total_gas, row.total_tx, row.avg_gas_campaign]
    );
  }

  async getRecentTransactions(limit: number = 20): Promise<TransactionRecord[]> {
    const result = await query(
      `SELECT * FROM transactions ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
}

export const transactionTracker = new TransactionTracker();
