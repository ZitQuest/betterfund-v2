'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import { Header } from '../../components/layout/Header';
import { FACTORY_ADDRESS } from '../../lib/config/tokens';
import { FACTORY_ABI, CAMPAIGN_ABI } from '../../lib/contracts/abis';
import Link from 'next/link';
import { parseSummary, calculateProgress, getCampaignStatus } from '../../lib/utils/campaign';

export default function MyCampaignsPage() {
  const { address, isConnected } = useAccount();
  const [now] = useState(() => Date.now());

  const { data: myCampaigns, isLoading } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getCampaignsByCreator',
    args: address ? [address] : undefined,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            My Campaigns
          </h1>
          <p className="text-gray-600">
            Manage your crowdfunding campaigns
          </p>
        </div>

        {!isConnected ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <div className="text-6xl mb-4">🔒</div>
            <h3 className="text-2xl font-semibold mb-2">Connect Your Wallet</h3>
            <p className="text-gray-600 mb-6">
              Please connect your wallet to view your campaigns
            </p>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                <div className="aspect-video bg-gray-200 rounded-lg mb-4" />
                <div className="h-6 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : myCampaigns && myCampaigns.length > 0 ? (
          <>
            <AggregateStatsCards campaigns={myCampaigns} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myCampaigns.map((address) => (
                <MyCampaignCard key={address} address={address} now={now} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-2xl font-semibold mb-2">No campaigns yet</h3>
            <p className="text-gray-600 mb-6">
              Create your first campaign to get started
            </p>
            <Link
              href="/create"
              className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition"
            >
              Create Campaign
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function StatsCard({ 
  title, 
  value, 
  icon, 
  color 
}: { 
  title: string; 
  value: string; 
  icon: string; 
  color: string;
}) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
  }[color];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="text-3xl">{icon}</div>
      </div>
      <div className={`text-3xl font-bold bg-gradient-to-r ${colorClasses} bg-clip-text text-transparent mb-1`}>
        {value}
      </div>
      <div className="text-sm text-gray-600">{title}</div>
    </div>
  );
}

interface CampaignStats {
  raised: number;
  contributors: number;
  active: boolean;
}

function AggregateStatsCards({ campaigns }: { campaigns: readonly string[] }) {
  const [stats, setStats] = useState<Record<string, CampaignStats>>({});

  const totals = Object.values(stats).reduce(
    (acc, s) => ({
      raised: acc.raised + s.raised,
      contributors: acc.contributors + s.contributors,
      active: acc.active + (s.active ? 1 : 0),
    }),
    { raised: 0, contributors: 0, active: 0 }
  );

  return (
    <>
      {campaigns.map((address) => (
        <CampaignStatsReader
          key={address}
          address={address}
          onStats={(data) => {
            setStats(prev => {
              if (prev[address]) return prev;
              return { ...prev, [address]: data };
            });
          }}
        />
      ))}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Campaigns" value={campaigns.length.toString()} icon="🚀" color="blue" />
        <StatsCard title="Total Raised" value={`$${totals.raised.toFixed(2)}`} icon="💰" color="green" />
        <StatsCard title="Total Contributors" value={totals.contributors.toString()} icon="👥" color="purple" />
        <StatsCard title="Active Campaigns" value={totals.active.toString()} icon="🔥" color="orange" />
      </div>
    </>
  );
}

function CampaignStatsReader({ address, onStats }: { address: string; onStats: (data: CampaignStats) => void }) {
  const { data: summary } = useReadContract({
    address: address as `0x${string}`,
    abi: CAMPAIGN_ABI,
    functionName: 'getSummary',
  });

  useEffect(() => {
    if (summary) {
      const parsed = parseSummary(summary);
      const { totalRaised } = calculateProgress(parsed);
      const isExpired = parsed.deadline ? new Date(Number(parsed.deadline) * 1000) < new Date() : false;

      onStats({
        raised: totalRaised,
        contributors: Number(parsed.contributorsCount),
        active: !isExpired,
      });
    }
  }, [summary, onStats]);

  return null;
}

function MyCampaignCard({ address, now }: { address: string; now: number }) {
  const { data: summary } = useReadContract({
    address: address as `0x${string}`,
    abi: CAMPAIGN_ABI,
    functionName: 'getSummary',
  });

  if (!summary) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
        <div className="aspect-video bg-gray-200 rounded-lg mb-4" />
        <div className="h-6 bg-gray-200 rounded mb-2" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </div>
    );
  }

  const parsed = parseSummary(summary);
  const { totalRaised: totalRaisedUSD, progress } = calculateProgress(parsed);
  const statusConfig = getCampaignStatus(parsed);

  const { name, image, contributorsCount, requestCount, deadline } = parsed;
  const deadlineDate = deadline ? new Date(Number(deadline) * 1000) : null;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300">
      <div 
        className="aspect-video bg-gradient-to-br from-blue-400 to-purple-500"
        style={{
          backgroundImage: image ? `url(${image})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold line-clamp-1 flex-1">{name}</h3>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusConfig.color}`}>
            {statusConfig.emoji} {statusConfig.label}
          </span>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-2xl font-bold text-blue-600">
              ${totalRaisedUSD.toFixed(2)}
            </span>
            <span className="text-sm text-gray-500">
              {progress.toFixed(0)}%
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4 text-center text-sm">
          <div>
            <div className="font-semibold text-gray-700">{contributorsCount.toString()}</div>
            <div className="text-xs text-gray-500">Contributors</div>
          </div>
          <div>
            <div className="font-semibold text-gray-700">{requestCount.toString()}</div>
            <div className="text-xs text-gray-500">Requests</div>
          </div>
          <div>
            <div className="font-semibold text-gray-700">
              {deadlineDate ? Math.max(0, Math.ceil((deadlineDate.getTime() - now) / (1000 * 60 * 60 * 24))) : 0}
            </div>
            <div className="text-xs text-gray-500">Days Left</div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            href={`/campaigns/${address}`}
            className="flex-1 py-2 text-center bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
          >
            View Campaign
          </Link>
          <button
            onClick={() => navigator.clipboard.writeText(address)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm"
            title="Copy address"
          >
            📋
          </button>
        </div>
      </div>
    </div>
  );
}