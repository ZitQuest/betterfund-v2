'use client';

import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { CAMPAIGN_ABI, ERC20_ABI } from '../../../lib/contracts/abis';
import { TOKENS } from '../../../lib/config/tokens';
import { parseTokenAmount, formatTokenAmount } from '../../../lib/utils/format';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';


interface ContributeSectionProps {
  campaignAddress: `0x${string}`;
  minimum: bigint;
  isExpired: boolean;
  refetchSummary: () => void;
}

export function ContributeSection({ 
  campaignAddress, 
  minimum, 
  isExpired, 
  refetchSummary 
}: ContributeSectionProps) {
  const [showDirect, setShowDirect] = useState(false);

  if (isExpired) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <div className="text-center py-4">
          <div className="text-4xl mb-2">⏰</div>
          <p className="text-gray-600 font-medium">Campaign has ended</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Web3Contribute 
        campaignAddress={campaignAddress}
        minimum={minimum}
        refetchSummary={refetchSummary}
      />

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <button
          onClick={() => setShowDirect(!showDirect)}
          className="w-full flex justify-between items-center"
        >
          <div className="text-left">
            <h3 className="font-semibold">Direct Transfer</h3>
            <p className="text-sm text-gray-600">Send tokens directly</p>
          </div>
          <div className="text-blue-600">{showDirect ? '▲' : '▼'}</div>
        </button>

        {showDirect && (
          <DirectTransfer campaignAddress={campaignAddress} />
        )}
      </div>
    </div>
  );
}

function Web3Contribute({ 
  campaignAddress, 
  minimum, 
  refetchSummary 
}: { 
  campaignAddress: `0x${string}`; 
  minimum: bigint; 
  refetchSummary: () => void;
}) {
  const { address, isConnected } = useAccount();
  const [amount, setAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState<'USDC' | 'USDT'>('USDC');

  const tokenAddress = TOKENS[selectedToken].address as `0x${string}`;
  const tokenDecimals = TOKENS[selectedToken].decimals;

  const { data: balance } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  });

  const { data: allowance } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, campaignAddress] : undefined,
  });

  const { writeContract: approve, data: approveHash, isPending: isApproving } = useWriteContract();
  const { writeContract: contribute, data: contributeHash, isPending: isContributing } = useWriteContract();
  
  const { isLoading: isApprovingTx } = useWaitForTransactionReceipt({ hash: approveHash });
  const { isLoading: isContributingTx, isSuccess: isContributeSuccess } = useWaitForTransactionReceipt({ hash: contributeHash });

  const handleApprove = () => {
    if (!amount) {
      toast.error('Please enter an amount');
      return;
    }

    const amountBigInt = parseTokenAmount(amount, tokenDecimals);
    
    approve({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [campaignAddress, amountBigInt],
    });

    toast.success('Approving...');
  };

  const handleContribute = () => {
    const amountBigInt = parseTokenAmount(amount, tokenDecimals);

    contribute({
      address: campaignAddress,
      abi: CAMPAIGN_ABI,
      functionName: 'contribute',
      args: [amountBigInt, selectedToken === 'USDC'],
    });

    toast.success('Contributing...');
  };

 useEffect(() => {
    if (isContributeSuccess) {
      toast.success('Contribution successful!');
      setAmount('');
      refetchSummary();
    }
  }, [isContributeSuccess, refetchSummary]);

  const amountBigInt = amount ? parseTokenAmount(amount, tokenDecimals) : 0n;
  const needsApproval = allowance ? amountBigInt > allowance : true;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold mb-4">Support This Campaign</h3>

      {!isConnected ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">🔒</div>
          <p className="text-gray-600">Connect wallet to contribute</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Choose Currency
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedToken('USDC')}
                className={`p-3 rounded-lg border-2 transition ${
                  selectedToken === 'USDC'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600"></div>
                  <span className="font-semibold">USDC</span>
                </div>
              </button>

              <button
                onClick={() => setSelectedToken('USDT')}
                className={`p-3 rounded-lg border-2 transition ${
                  selectedToken === 'USDT'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-green-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-green-600"></div>
                  <span className="font-semibold">USDT</span>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount ({selectedToken})
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Min: ${(Number(minimum) / 1e6).toFixed(2)}`}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {balance && (
              <p className="text-xs text-gray-500 mt-1">
                Balance: {formatTokenAmount(balance, tokenDecimals)} {selectedToken}
              </p>
            )}
          </div>

          {needsApproval ? (
            <button
              onClick={handleApprove}
              disabled={!amount || isApproving || isApprovingTx}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isApproving || isApprovingTx ? 'Approving...' : `1. Approve ${selectedToken}`}
            </button>
          ) : (
            <button
              onClick={handleContribute}
              disabled={!amount || isContributing || isContributingTx}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {isContributing || isContributingTx ? 'Contributing...' : 'Contribute Now'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function DirectTransfer({ campaignAddress }: { campaignAddress: string }) {
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(campaignAddress);
      setCopied(true);
      toast.success('Address copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="mt-4 pt-4 border-t space-y-4">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <p className="text-sm text-yellow-800 font-medium mb-1">Important:</p>
        <ul className="text-xs text-yellow-700 space-y-1">
          <li>Send USDC or USDT tokens only</li>
          <li>Direct transfers don&apos;t count for voting</li>
        </ul>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Campaign Address
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={campaignAddress}
            readOnly
            className="flex-1 px-3 py-2 bg-gray-50 border rounded-lg font-mono text-xs"
          />
          <button
            onClick={copyAddress}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}