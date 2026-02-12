'use client';

import { useParams } from 'next/navigation';
import { useAccount, useReadContract } from 'wagmi';
import { formatDistanceToNow } from 'date-fns';
import { Header } from '../../../components/layout/Header';
import { ContributeSection } from './ContributeSection';
import { SpendingRequests } from './SpendingRequests';
import { CAMPAIGN_ABI } from '../../../lib/contracts/abis';
import { formatTokenAmount } from '../../../lib/utils/format';
import { getCategoryByValue, getCategoryColor } from '../../../lib/config/categories';
import { SocialShare } from '../../../components/campaign/SocialShare';
import { parseSummary, calculateProgress } from '../../../lib/utils/campaign';
import { formatAddress } from '../../../lib/utils/format';

export default function CampaignDetailPage() {
  const params = useParams();
  const { address: userAddress } = useAccount();
  const campaignAddress = params.address as `0x${string}`;

  const { data: summary, refetch } = useReadContract({
    address: campaignAddress,
    abi: CAMPAIGN_ABI,
    functionName: 'getSummary',
  });

  if (!summary) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading campaign...</p>
          </div>
        </main>
      </div>
    );
  }

  const {
    minimum, requestCount, contributorsCount, manager,
    name, description, image, category,
    targetUSDC, targetUSDT, usdcRaised, usdtRaised,
    deadline
  } = parseSummary(summary);
  const { totalRaised: totalRaisedUSD, totalTarget: totalTargetUSD, progress } = calculateProgress(parseSummary(summary));

  const isManager = manager?.toLowerCase() === userAddress?.toLowerCase();
  const deadlineDate = deadline ? new Date(Number(deadline) * 1000) : null;
  const isExpired = deadlineDate ? deadlineDate < new Date() : false;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Campaign Image */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
              <div className="relative aspect-video">
                <div 
                  className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500"
                  style={{
                    backgroundImage: image ? `url(${image})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                  {isExpired ? (
                    <div className="px-4 py-2 bg-red-100 text-red-700 rounded-full font-semibold border border-red-200 backdrop-blur-sm">
                      ✗ Ended
                    </div>
                  ) : (
                    <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-semibold border border-blue-200 backdrop-blur-sm">
                      🔥 Active
                    </div>
                  )}
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                  <div className={`px-4 py-2 rounded-full font-semibold border backdrop-blur-sm ${getCategoryColor(category)}`}>
                    {getCategoryByValue(category).emoji} {getCategoryByValue(category).label}
                  </div>
                </div>
              </div>
            </div>

            {/* Campaign Info */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                    <h1 className="text-4xl font-bold mb-2">{name}</h1>
                    <p className="text-gray-600">
                        by {formatAddress(manager)}
                        {isManager && (
                          <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                            You
                          </span>
                )}
               </p>
            </div>
    
            {/* Social Share Button */}
            <SocialShare 
                campaignName={name}
                campaignDescription={description}
                campaignAddress={campaignAddress}
            />
         </div>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-3xl font-bold text-blue-600">
                    ${totalRaisedUSD.toFixed(2)}
                  </span>
                  <span className="text-gray-600">
                    of ${totalTargetUSD.toFixed(2)} goal
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                
                <div className="flex justify-between mt-2 text-sm text-gray-600">
                  <span>{progress.toFixed(1)}% funded</span>
                  <span>{contributorsCount?.toString() || '0'} contributors</span>
                </div>
              </div>

              {/* Token Breakdown */}
              <div className="grid grid-cols-2 gap-4 py-4 border-t border-b">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">USDC Raised</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatTokenAmount(usdcRaised, 6)}
                  </div>
                  <div className="text-xs text-gray-500">
                    Target: {formatTokenAmount(targetUSDC, 6)}
                  </div>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">USDT Raised</div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatTokenAmount(usdtRaised, 6)}
                  </div>
                  <div className="text-xs text-gray-500">
                    Target: {formatTokenAmount(targetUSDT, 6)}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 py-4 border-b">
                <div>
                  <div className="text-sm text-gray-600">Min. Contribution</div>
                  <div className="text-lg font-semibold">
                    ${(Number(minimum) / 1e6).toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Time Left</div>
                  <div className="text-lg font-semibold">
                    {deadlineDate ? (
                      isExpired ? 'Ended' : formatDistanceToNow(deadlineDate)
                    ) : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Requests</div>
                  <div className="text-lg font-semibold">
                    {requestCount?.toString() || '0'}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6">
                <h3 className="text-xl font-semibold mb-3">About This Campaign</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{description}</p>
              </div>
            </div>

            {/* Spending Requests Section */}
            <SpendingRequests 
              campaignAddress={campaignAddress}
              isManager={isManager}
              contributorsCount={contributorsCount}
              refetchSummary={refetch}
            />

          </div>

          {/* Sidebar - Right Column */}
          <div className="space-y-6">
            
            {/* Contribute Section */}
            {!isExpired && (
              <ContributeSection 
                campaignAddress={campaignAddress}
                minimum={minimum}
                isExpired={isExpired}
                refetchSummary={refetch}
              />
            )}

            {/* Campaign Details Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h3 className="font-semibold mb-4">Campaign Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Contract</span>
                  <a 
                    href={`https://explorer.shadownet.etherlink.com/address/${campaignAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-mono text-xs"
                  >
                    {formatAddress(campaignAddress)}
                  </a>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Manager</span>
                  <span className="font-mono text-xs">
                    {formatAddress(manager)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Contributors</span>
                  <span>{contributorsCount?.toString() || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Deadline</span>
                  <span className="text-xs">
                    {deadlineDate?.toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Network</span>
                  <span className="text-xs">Shadownet (127823)</span>
                </div>
              </div>
            </div>

            {/* Quick Stats Card */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100">
              <h3 className="font-semibold mb-4 text-gray-800">Campaign Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">Progress</span>
                  <span className="font-bold text-blue-600">{progress.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">Total Raised</span>
                  <span className="font-bold text-green-600">${totalRaisedUSD.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">Backers</span>
                  <span className="font-bold text-purple-600">{contributorsCount?.toString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">Pending Requests</span>
                  <span className="font-bold text-orange-600">{requestCount?.toString()}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}