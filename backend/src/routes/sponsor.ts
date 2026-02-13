import { Router, Request, Response } from 'express';
import { campaignLifecycleManager } from '../managers/CampaignLifecycleManager';
import { getFactoryContract } from '../utils/contracts';

const router = Router();

// POST /api/sponsor-campaign - Request sponsored campaign creation
router.post('/sponsor-campaign', async (req: Request, res: Response) => {
  try {
    const {
      creatorAddress,
      minimum,
      name,
      description,
      image,
      category,
      targetUSDC,
      targetUSDT,
      durationDays,
    } = req.body;

    // Validate required fields
    if (!creatorAddress || !name || !description || !category || !targetUSDC || !targetUSDT || !durationDays) {
      res.status(400).json({ success: false, error: 'Missing required fields' });
      return;
    }

    const result = await campaignLifecycleManager.createSponsoredCampaign({
      creatorAddress,
      minimum: minimum || '1',
      name,
      description,
      image: image || '',
      category,
      targetUSDC,
      targetUSDT,
      durationDays: parseInt(durationDays),
    });

    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error: unknown) {
    console.error('Sponsor campaign error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /api/check-eligibility/:address - Check if user is eligible for sponsorship
router.get('/check-eligibility/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const factory = getFactoryContract();

    const isEligible = await factory.isEligibleForSponsorship(address);
    const hasBeenSponsored = await factory.hasBeenSponsored(address);

    res.json({ isEligible, hasBeenSponsored });
  } catch (error: unknown) {
    console.error('Check eligibility error:', error);
    res.status(500).json({ error: 'Failed to check eligibility' });
  }
});

export default router;
