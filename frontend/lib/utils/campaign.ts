export interface CampaignSummary {
  minimum: bigint;
  requestCount: bigint;
  contributorsCount: bigint;
  manager: string;
  name: string;
  description: string;
  image: string;
  category: string;
  targetUSDC: bigint;
  targetUSDT: bigint;
  usdcRaised: bigint;
  usdtRaised: bigint;
  deadline: bigint;
}

export function parseSummary(summary: readonly [bigint, bigint, bigint, string, string, string, string, string, bigint, bigint, bigint, bigint, bigint]): CampaignSummary {
  const [
    minimum, requestCount, contributorsCount, manager,
    name, description, image, category,
    targetUSDC, targetUSDT, usdcRaised, usdtRaised,
    deadline
  ] = summary;

  return {
    minimum, requestCount, contributorsCount, manager,
    name, description, image, category,
    targetUSDC, targetUSDT, usdcRaised, usdtRaised,
    deadline,
  };
}

export function calculateProgress(summary: CampaignSummary) {
  const totalRaised = Number(summary.usdcRaised) / 1e6 + Number(summary.usdtRaised) / 1e6;
  const totalTarget = Number(summary.targetUSDC) / 1e6 + Number(summary.targetUSDT) / 1e6;
  const progress = totalTarget > 0 ? (totalRaised / totalTarget) * 100 : 0;
  return { totalRaised, totalTarget, progress };
}

export type CampaignStatus = 'active' | 'funded' | 'failed';

const STATUS_CONFIG = {
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700', emoji: '✗' },
  funded: { label: 'Funded', color: 'bg-blue-100 text-blue-700', emoji: '🎯' },
  active: { label: 'Active', color: 'bg-orange-100 text-orange-700', emoji: '🔥' },
} as const;

export function getCampaignStatus(summary: CampaignSummary): { status: CampaignStatus; label: string; color: string; emoji: string } {
  const { progress } = calculateProgress(summary);
  const isExpired = summary.deadline ? new Date(Number(summary.deadline) * 1000) < new Date() : false;
  const targetMet = progress >= 100;

  let status: CampaignStatus = 'active';
  if (isExpired && !targetMet) status = 'failed';
  else if (targetMet) status = 'funded';

  return { status, ...STATUS_CONFIG[status] };
}
