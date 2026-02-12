'use client';

import { useState, useMemo, useEffect } from 'react';
import { useReadContract } from 'wagmi';
import { Header } from '../../components/layout/Header';
import { FACTORY_ADDRESS } from '../../lib/config/tokens';
import { FACTORY_ABI, CAMPAIGN_ABI } from '../../lib/contracts/abis';
import { CATEGORIES } from '../../lib/config/categories';
import Link from 'next/link';
import { parseSummary, calculateProgress } from '../../lib/utils/campaign';

interface CampaignDataItem {
  address: string;
  name: string;
  description: string;
  category: string;
  totalRaised: number;
  totalTarget: number;
  progress: number;
  contributorsCount: number;
  deadline: bigint;
}

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Platform Analytics
          </h1>
          <p className="text-gray-600">
            Real-time insights into BetterFund&apos;s crowdfunding ecosystem
          </p>
        </div>

        <PlatformStats />
      </main>
    </div>
  );
}

function PlatformStats() {
  const { data: campaigns } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getDeployedCampaigns',
  });

  const [campaignsData, setCampaignsData] = useState<CampaignDataItem[]>([]);

  const stats = useMemo(() => {
    const totalCampaigns = campaignsData.length;
    const totalRaised = campaignsData.reduce((sum, c) => sum + (c.totalRaised || 0), 0);
    const totalContributors = campaignsData.reduce((sum, c) => sum + (c.contributorsCount || 0), 0);
    const activeCampaigns = campaignsData.filter(c => {
      const isExpired = c.deadline ? new Date(Number(c.deadline) * 1000) < new Date() : false;
      return !isExpired;
    }).length;
    const successfulCampaigns = campaignsData.filter(c => c.progress >= 100).length;
    const successRate = totalCampaigns > 0 ? (successfulCampaigns / totalCampaigns) * 100 : 0;
    const avgRaised = totalCampaigns > 0 ? totalRaised / totalCampaigns : 0;

    const categoryBreakdown = CATEGORIES.map(cat => ({
      ...cat,
      count: campaignsData.filter(c => c.category === cat.value).length,
      raised: campaignsData
        .filter(c => c.category === cat.value)
        .reduce((sum, c) => sum + (c.totalRaised || 0), 0),
    })).filter(c => c.count > 0);

    return {
      totalCampaigns,
      totalRaised,
      totalContributors,
      activeCampaigns,
      successfulCampaigns,
      successRate,
      avgRaised,
      categoryBreakdown,
    };
  }, [campaignsData]);

  return (
    <>
      {campaigns?.map((address) => (
        <CampaignDataLoader 
          key={address} 
          address={address}
          onDataLoaded={(data) => {
            setCampaignsData(prev => {
              const exists = prev.find(c => c.address === address);
              if (exists) return prev;
              return [...prev, { ...data, address }];
            });
          }}
        />
      ))}

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Campaigns"
          value={stats.totalCampaigns}
          icon="🚀"
          color="blue"
        />
        <StatCard
          title="Total Raised"
          value={`$${stats.totalRaised.toFixed(2)}`}
          icon="💰"
          color="green"
        />
        <StatCard
          title="Contributors"
          value={stats.totalContributors}
          icon="👥"
          color="purple"
        />
        <StatCard
          title="Active Campaigns"
          value={stats.activeCampaigns}
          icon="🔥"
          color="orange"
        />
      </div>

      {/* Success Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <h3 className="text-xl font-bold mb-6">Success Metrics</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">Success Rate</span>
                <span className="text-2xl font-bold text-green-600">
                  {stats.successRate.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all"
                  style={{ width: `${stats.successRate}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {stats.successfulCampaigns} of {stats.totalCampaigns} campaigns reached their goal
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">Average Raised</span>
                <span className="text-2xl font-bold text-blue-600">
                  ${stats.avgRaised.toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-gray-500">Per campaign</p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">Avg Contributors</span>
                <span className="text-2xl font-bold text-purple-600">
                  {stats.totalCampaigns > 0 ? (stats.totalContributors / stats.totalCampaigns).toFixed(1) : 0}
                </span>
              </div>
              <p className="text-sm text-gray-500">Per campaign</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg">
          <h3 className="text-xl font-bold mb-6">Platform Comparison</h3>
          
          <div className="space-y-4">
            <ComparisonRow 
              label="Deployment Cost"
              betterfund="$0.10"
              ethereum="$50.00"
              savings="99.8%"
            />
            <ComparisonRow 
              label="Contribution Fee"
              betterfund="$0.01"
              ethereum="$20.00"
              savings="99.95%"
            />
            <ComparisonRow 
              label="Average Gas"
              betterfund="0.001 XTZ"
              ethereum="0.05 ETH"
              savings="~$150"
            />
          </div>

          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">💚</span>
              <span className="font-semibold text-green-700">Eco-Friendly</span>
            </div>
            <p className="text-sm text-green-700">
              Etherlink&apos;s energy-efficient consensus uses 99.9% less energy than Ethereum PoW
            </p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
        <h3 className="text-xl font-bold mb-6">Category Breakdown</h3>
        
        {stats.categoryBreakdown.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No campaigns yet</p>
        ) : (
          <div className="space-y-4">
            {stats.categoryBreakdown
              .sort((a, b) => b.raised - a.raised)
              .map((cat) => (
                <div key={cat.value}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{cat.emoji}</span>
                      <span className="font-medium">{cat.label}</span>
                      <span className="text-sm text-gray-500">({cat.count})</span>
                    </div>
                    <span className="font-bold text-blue-600">
                      ${cat.raised.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all"
                      style={{ 
                        width: `${stats.totalRaised > 0 ? (cat.raised / stats.totalRaised) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Top Performing Campaigns</h3>
          <Link 
            href="/campaigns"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            View All →
          </Link>
        </div>
        
        <div className="space-y-4">
          {campaignsData
            .sort((a, b) => (b.totalRaised || 0) - (a.totalRaised || 0))
            .slice(0, 5)
            .map((campaign, idx) => (
              <Link 
                key={campaign.address}
                href={`/campaigns/${campaign.address}`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold">{campaign.name}</h4>
                    <p className="text-sm text-gray-600">
                      {campaign.contributorsCount} contributors • {campaign.progress?.toFixed(0)}% funded
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600">
                    ${campaign.totalRaised?.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500">raised</div>
                </div>
              </Link>
            ))}
        </div>
      </div>
    </>
  );
}

function CampaignDataLoader({ 
  address, 
  onDataLoaded 
}: { 
  address: string; 
  onDataLoaded: (data: Omit<CampaignDataItem, 'address'>) => void;
}) {
  const { data: summary } = useReadContract({
    address: address as `0x${string}`,
    abi: CAMPAIGN_ABI,
    functionName: 'getSummary',
  });

  useEffect(() => {
    if (summary) {
      const parsed = parseSummary(summary);
      const { totalRaised, totalTarget, progress } = calculateProgress(parsed);

      onDataLoaded({
        name: parsed.name, description: parsed.description, category: parsed.category,
        totalRaised, totalTarget, progress,
        contributorsCount: Number(parsed.contributorsCount),
        deadline: parsed.deadline
      });
    }
  }, [summary, onDataLoaded]);

  return null;
}

function StatCard({ 
  title, 
  value, 
  icon, 
  color 
}: { 
  title: string; 
  value: string | number; 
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
      <div className="flex items-center justify-between mb-3">
        <div className="text-4xl">{icon}</div>
      </div>
      <div className={`text-3xl font-bold bg-gradient-to-r ${colorClasses} bg-clip-text text-transparent mb-1`}>
        {value}
      </div>
      <div className="text-sm text-gray-600">{title}</div>
    </div>
  );
}

function ComparisonRow({ 
  label, 
  betterfund, 
  ethereum, 
  savings 
}: { 
  label: string; 
  betterfund: string; 
  ethereum: string; 
  savings: string;
}) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-gray-100">
      <span className="text-gray-700 font-medium">{label}</span>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm text-green-600 font-semibold">{betterfund}</div>
          <div className="text-xs text-gray-500">BetterFund</div>
        </div>
        <div className="text-gray-400">vs</div>
        <div className="text-right">
          <div className="text-sm text-red-600 line-through">{ethereum}</div>
          <div className="text-xs text-gray-500">Ethereum</div>
        </div>
        <div className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
          Save {savings}
        </div>
      </div>
    </div>
  );
}