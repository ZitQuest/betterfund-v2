'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { Header } from '../../components/layout/Header';
import { FACTORY_ADDRESS } from '../../lib/config/tokens';
import { FACTORY_ABI } from '../../lib/contracts/abis';
import { CATEGORIES } from '../../lib/config/categories';
import { parseTokenAmount } from '../../lib/utils/format';
import toast from 'react-hot-toast';

export default function CreateCampaignPage() {
  const router = useRouter();
  const { isConnected } = useAccount();
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    imageUrl: '',
    category: 'tech',
    minimumContribution: '1',
    targetUSDC: '',
    targetUSDT: '',
    durationDays: '30',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!formData.targetUSDC && !formData.targetUSDT) {
      toast.error('Please set at least one target amount');
      return;
    }

    try {
      const minContribution = parseTokenAmount(formData.minimumContribution, 6);
      const targetUSDC = formData.targetUSDC ? parseTokenAmount(formData.targetUSDC, 6) : 0n;
      const targetUSDT = formData.targetUSDT ? parseTokenAmount(formData.targetUSDT, 6) : 0n;
      const duration = parseInt(formData.durationDays);

      writeContract({
        address: FACTORY_ADDRESS,
        abi: FACTORY_ABI,
        functionName: 'createCampaign',
        args: [
          minContribution,
          formData.name,
          formData.description,
          formData.imageUrl || 'https://via.placeholder.com/400',
          formData.category,
          targetUSDC,
          targetUSDT,
          BigInt(duration),
        ],
      });

      toast.success('Creating campaign...');
    } catch (error: unknown) {
      console.error('Error creating campaign:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create campaign');
    }
  };

  if (isSuccess) {
    toast.success('Campaign created successfully!');
    router.push('/campaigns');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Create Campaign</h1>
          <p className="text-gray-600">
            Launch your crowdfunding campaign with USDC and USDT support
          </p>
        </div>

        {!isConnected ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">🔒</div>
            <h3 className="text-2xl font-semibold mb-2">Connect Your Wallet</h3>
            <p className="text-gray-600">
              Please connect your wallet to create a campaign
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="My Awesome Project"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Tell people about your project..."
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Image URL (optional)
              </label>
              <input
                type="url"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.emoji} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Contribution (USD) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.minimumContribution}
                onChange={(e) => setFormData({ ...formData, minimumContribution: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1.00"
              />
            </div>

            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold mb-3">Funding Targets</h3>
              <p className="text-sm text-gray-600 mb-4">
                Set targets for USDC and/or USDT. Contributors can use either stablecoin.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    USDC Target
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.targetUSDC}
                    onChange={(e) => setFormData({ ...formData, targetUSDC: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="1000.00"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    USDT Target
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.targetUSDT}
                    onChange={(e) => setFormData({ ...formData, targetUSDT: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="1000.00"
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Duration (days) *
              </label>
              <select
                value={formData.durationDays}
                onChange={(e) => setFormData({ ...formData, durationDays: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
                <option value="60">60 days</option>
                <option value="90">90 days</option>
              </select>
            </div>

            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Estimated Cost:</span>
                <span className="font-semibold text-green-600">~$0.10</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                vs $30-50 on Ethereum mainnet 🎉
              </p>
            </div>

            <button
              type="submit"
              disabled={isPending || isConfirming}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-lg hover:shadow-xl transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isPending || isConfirming ? 'Creating Campaign...' : 'Create Campaign'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}