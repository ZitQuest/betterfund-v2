'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useReadContract } from 'wagmi';
import { Header } from '../../components/layout/Header';
import { FACTORY_ADDRESS } from '../../lib/config/tokens';
import { FACTORY_ABI, CAMPAIGN_ABI } from '../../lib/contracts/abis';
import { CATEGORIES } from '../../lib/config/categories';
import { getCategoryByValue, getCategoryColor } from '../../lib/config/categories';
import Link from 'next/link';
import { parseSummary, calculateProgress } from '../../lib/utils/campaign';

interface CampaignCardData {
  address: string;
  name: string;
  description: string;
  image: string;
  category: string;
  totalRaised: number;
  totalTarget: number;
  progress: number;
  contributorsCount: number;
  deadline: bigint;
}

export default function CampaignsPage() {
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get('category');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl || 'all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const effectiveCategory = categoryFromUrl || selectedCategory;

  const { data: campaigns, isLoading } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getDeployedCampaigns',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Explore Campaigns
          </h1>
          <p className="text-gray-600">
            Discover and support amazing projects with USDC and USDT
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Search campaigns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={effectiveCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.emoji} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">🔥 Active</option>
                <option value="funded">🎯 Funded</option>
                <option value="ended">⏰ Ended</option>
              </select>
            </div>
          </div>

          {/* Sort */}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSortBy('newest')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  sortBy === 'newest'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Newest
              </button>
              <button
                onClick={() => setSortBy('funded')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  sortBy === 'funded'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Most Funded
              </button>
              <button
                onClick={() => setSortBy('ending')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  sortBy === 'ending'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Ending Soon
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                <div className="aspect-video bg-gray-200 rounded-lg mb-4" />
                <div className="h-6 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : campaigns && campaigns.length > 0 ? (
          <FilteredCampaignGrid 
            campaigns={campaigns}
            searchQuery={searchQuery}
            selectedCategory={effectiveCategory}
            selectedStatus={selectedStatus}
            sortBy={sortBy}
          />
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <div className="text-6xl mb-4">🚀</div>
            <h3 className="text-2xl font-semibold mb-2">No campaigns yet</h3>
            <p className="text-gray-600 mb-6">Be the first to create one!</p>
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

function FilteredCampaignGrid({ 
  campaigns, 
  searchQuery, 
  selectedCategory, 
  selectedStatus,
  sortBy 
}: { 
  campaigns: readonly string[];
  searchQuery: string;
  selectedCategory: string;
  selectedStatus: string;
  sortBy: string;
}) {
  const [campaignsData, setCampaignsData] = useState<CampaignCardData[]>([]);

  const filteredAndSortedCampaigns = useMemo(() => {
    let filtered = campaignsData;

    if (searchQuery) {
      filtered = filtered.filter(c => 
        c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(c => c.category === selectedCategory);
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(c => {
        const isExpired = c.deadline ? new Date(Number(c.deadline) * 1000) < new Date() : false;
        const targetMet = c.progress >= 100;
        
        if (selectedStatus === 'active') return !isExpired;
        if (selectedStatus === 'funded') return targetMet;
        if (selectedStatus === 'ended') return isExpired;
        return true;
      });
    }

    if (sortBy === 'funded') {
      filtered = [...filtered].sort((a, b) => b.totalRaised - a.totalRaised);
    } else if (sortBy === 'ending') {
      filtered = [...filtered].sort((a, b) => {
        const aTime = a.deadline ? Number(a.deadline) : Infinity;
        const bTime = b.deadline ? Number(b.deadline) : Infinity;
        return aTime - bTime;
      });
    }

    return filtered;
  }, [campaignsData, searchQuery, selectedCategory, selectedStatus, sortBy]);

  return (
    <>
      {campaigns.map((address) => (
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

      {filteredAndSortedCampaigns.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-2xl font-semibold mb-2">No campaigns found</h3>
          <p className="text-gray-600">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedCampaigns.map((campaign) => (
            <CampaignCard key={campaign.address} data={campaign} />
          ))}
        </div>
      )}
    </>
  );
}

function CampaignDataLoader({ 
  address, 
  onDataLoaded 
}: { 
  address: string; 
  onDataLoaded: (data: Omit<CampaignCardData, 'address'>) => void;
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
        name: parsed.name, description: parsed.description, image: parsed.image, category: parsed.category,
        totalRaised, totalTarget, progress,
        contributorsCount: Number(parsed.contributorsCount),
        deadline: parsed.deadline
      });
    }
  }, [summary, onDataLoaded]);

  return null;
}

function CampaignCard({ data }: { data: CampaignCardData }) {
  const { address, name, description, image, category, totalRaised, progress, contributorsCount, deadline } = data;

  const deadlineDate = deadline ? new Date(Number(deadline) * 1000) : null;
  const isExpired = deadlineDate ? deadlineDate < new Date() : false;
  const targetMet = progress >= 100;

  let status = 'active';
  if (isExpired && !targetMet) status = 'failed';
  else if (targetMet) status = 'funded';

  const statusConfig = {
    failed: { label: 'Failed', color: 'bg-red-100 text-red-700', emoji: '✗' },
    funded: { label: 'Funded', color: 'bg-blue-100 text-blue-700', emoji: '🎯' },
    active: { label: 'Active', color: 'bg-orange-100 text-orange-700', emoji: '🔥' },
  }[status] as { label: string; color: string; emoji: string };

  return (
    <Link href={`/campaigns/${address}`}>
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
        <div className="relative">
          <div 
            className="aspect-video bg-gradient-to-br from-blue-400 to-purple-500"
            style={{
              backgroundImage: image ? `url(${image})` : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div className="absolute top-3 right-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig.color} backdrop-blur-sm border`}>
              {statusConfig.emoji} {statusConfig.label}
            </span>
          </div>
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border ${getCategoryColor(category)}`}>
              {getCategoryByValue(category).emoji} {getCategoryByValue(category).label}
            </span>
          </div>
        </div>
        
        <div className="p-6">
          <h3 className="text-xl font-bold mb-2 line-clamp-1">{name}</h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">{description}</p>
          
          <div className="mb-4">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-2xl font-bold text-blue-600">
                ${totalRaised.toFixed(2)}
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
          
          <div className="flex justify-between items-center text-sm text-gray-600">
            <div>{contributorsCount} contributors</div>
            <div className="text-blue-600 font-medium">View Details →</div>
          </div>
        </div>
      </div>
    </Link>
  );
}