import { ethers } from 'ethers';
import { config } from '../utils/config';
import { getFactoryContract, getGasPoolWallet } from '../utils/contracts';
import { sendAlert } from '../utils/alerts';
import { query } from '../db';
import { transactionTracker } from './TransactionTracker';
import { gasPoolManager } from './GasPoolManager';

interface CreateSponsoredCampaignParams {
  creatorAddress: string;
  minimum: string;
  name: string;
  description: string;
  image: string;
  category: string;
  targetUSDC: string;
  targetUSDT: string;
  durationDays: number;
}

export class CampaignLifecycleManager {
  async createSponsoredCampaign(params: CreateSponsoredCampaignParams): Promise<{
    success: boolean;
    campaignAddress?: string;
    txHash?: string;
    error?: string;
  }> {
    // Check if sponsorship is paused
    if (gasPoolManager.isPaused()) {
      return { success: false, error: 'Sponsorship is currently paused due to low gas pool balance' };
    }

    try {
      const factory = getFactoryContract();

      // Check eligibility on-chain
      const isEligible = await factory.isEligibleForSponsorship(params.creatorAddress);
      if (!isEligible) {
        return { success: false, error: 'User has already been sponsored' };
      }

      // Send the sponsored creation transaction
      const tx = await factory.createCampaignSponsored(
        params.creatorAddress,
        ethers.parseUnits(params.minimum, 6),
        params.name,
        params.description,
        params.image,
        params.category,
        ethers.parseUnits(params.targetUSDC, 6),
        ethers.parseUnits(params.targetUSDT, 6),
        params.durationDays
      );

      const receipt = await tx.wait();

      // Extract campaign address from events
      let campaignAddress: string | undefined;
      for (const log of receipt.logs) {
        try {
          const parsed = factory.interface.parseLog({ topics: log.topics as string[], data: log.data });
          if (parsed?.name === 'CampaignCreated') {
            campaignAddress = parsed.args[0];
          }
        } catch {
          // Skip logs we can't parse
        }
      }

      // Track the transaction
      await transactionTracker.trackTransaction({
        txHash: tx.hash,
        txType: 'CREATE_CAMPAIGN',
        fromAddress: getGasPoolWallet().address,
        toAddress: config.factoryAddress,
        campaignAddress,
        creatorAddress: params.creatorAddress,
        sponsored: true,
      });

      // Record campaign in DB
      if (campaignAddress) {
        const contributionDeadline = new Date();
        contributionDeadline.setHours(contributionDeadline.getHours() + 24);

        await query(
          `INSERT INTO campaigns (campaign_address, creator_address, name, category, sponsored, contribution_deadline)
           VALUES ($1, $2, $3, $4, true, $5)
           ON CONFLICT (campaign_address) DO NOTHING`,
          [campaignAddress, params.creatorAddress, params.name, params.category, contributionDeadline.toISOString()]
        );
      }

      // Send notification
      await sendAlert({
        type: 'sponsorship_created',
        severity: 'info',
        message: `Sponsored campaign created for ${params.creatorAddress.slice(0, 8)}...`,
        data: {
          creator: params.creatorAddress,
          campaign: campaignAddress || 'unknown',
          name: params.name,
          txHash: tx.hash,
        },
      });

      return { success: true, campaignAddress, txHash: tx.hash };
    } catch (error: unknown) {
      console.error('Failed to create sponsored campaign:', error);

      const errorMessage = error instanceof Error ? error.message : String(error);

      await sendAlert({
        type: 'error',
        severity: 'critical',
        message: `Failed to create sponsored campaign: ${errorMessage}`,
        data: { creator: params.creatorAddress, error: errorMessage },
      });

      return { success: false, error: errorMessage };
    }
  }

  async monitorCampaignDeadlines(): Promise<void> {
    // Find campaigns approaching their contribution deadline (within 4 hours)
    const warningResult = await query(
      `SELECT * FROM campaigns
       WHERE sponsored = true
       AND contribution_received = false
       AND status = 'active'
       AND contribution_deadline BETWEEN NOW() AND NOW() + INTERVAL '4 hours'`
    );

    for (const campaign of warningResult.rows) {
      await query(
        `UPDATE campaigns SET status = 'deadline_warning', updated_at = NOW() WHERE id = $1`,
        [campaign.id]
      );

      await sendAlert({
        type: 'deadline_warning',
        severity: 'warning',
        message: `Campaign ${campaign.name} contribution deadline approaching`,
        data: {
          campaign: campaign.campaign_address,
          creator: campaign.creator_address,
          deadline: campaign.contribution_deadline,
        },
      });
    }

    // Find campaigns past their deadline
    const passedResult = await query(
      `SELECT * FROM campaigns
       WHERE sponsored = true
       AND contribution_received = false
       AND status IN ('active', 'deadline_warning')
       AND contribution_deadline < NOW()`
    );

    for (const campaign of passedResult.rows) {
      await query(
        `UPDATE campaigns SET status = 'deadline_passed', updated_at = NOW() WHERE id = $1`,
        [campaign.id]
      );

      await sendAlert({
        type: 'deadline_passed',
        severity: 'warning',
        message: `Campaign ${campaign.name} missed contribution deadline`,
        data: {
          campaign: campaign.campaign_address,
          creator: campaign.creator_address,
        },
      });
    }
  }

  async markContributionReceived(campaignAddress: string): Promise<void> {
    await query(
      `UPDATE campaigns SET contribution_received = true, status = 'funded', updated_at = NOW()
       WHERE campaign_address = $1`,
      [campaignAddress]
    );
  }

  async getCampaignStats(): Promise<{
    totalCampaigns: number;
    activeCampaigns: number;
    sponsoredCampaigns: number;
    pendingContributions: number;
  }> {
    const result = await query(
      `SELECT
         COUNT(*) as total,
         COUNT(*) FILTER (WHERE status = 'active') as active,
         COUNT(*) FILTER (WHERE sponsored = true) as sponsored,
         COUNT(*) FILTER (WHERE sponsored = true AND contribution_received = false AND status IN ('active', 'deadline_warning')) as pending_contributions
       FROM campaigns`
    );

    const row = result.rows[0];
    return {
      totalCampaigns: parseInt(row.total),
      activeCampaigns: parseInt(row.active),
      sponsoredCampaigns: parseInt(row.sponsored),
      pendingContributions: parseInt(row.pending_contributions),
    };
  }
}

export const campaignLifecycleManager = new CampaignLifecycleManager();
