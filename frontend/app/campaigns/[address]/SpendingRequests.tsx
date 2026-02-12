'use client';

import { useState, useEffect } from 'react';
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CAMPAIGN_ABI } from '../../../lib/contracts/abis';
import { parseTokenAmount, formatTokenAmount } from '../../../lib/utils/format';
import toast from 'react-hot-toast';

interface SpendingRequestsProps {
  campaignAddress: `0x${string}`;
  isManager: boolean;
  contributorsCount: bigint;
  refetchSummary: () => void;
}

export function SpendingRequests({ 
  campaignAddress, 
  isManager,
  contributorsCount,
  refetchSummary 
}: SpendingRequestsProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);

  const { data: requestCount } = useReadContract({
    address: campaignAddress,
    abi: CAMPAIGN_ABI,
    functionName: 'getRequestCount',
  });

  const count = requestCount ? Number(requestCount) : 0;

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Spending Requests</h2>
        {isManager && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            {showCreateForm ? 'Cancel' : '+ New Request'}
          </button>
        )}
      </div>

      {showCreateForm && (
        <CreateRequestForm 
          campaignAddress={campaignAddress}
          onSuccess={() => {
            setShowCreateForm(false);
            refetchSummary();
          }}
        />
      )}

      {count === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <div className="text-5xl mb-3">📝</div>
          <p>No spending requests yet</p>
          {isManager && (
            <p className="text-sm mt-2">Create one to start using campaign funds</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {Array.from({ length: count }, (_, i) => (
            <RequestCard 
              key={i}
              campaignAddress={campaignAddress}
              requestIndex={i}
              isManager={isManager}
              contributorsCount={contributorsCount}
              refetchSummary={refetchSummary}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CreateRequestForm({ 
  campaignAddress,
  onSuccess 
}: { 
  campaignAddress: `0x${string}`;
  onSuccess: () => void;
}) {
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('');
  const [recipient, setRecipient] = useState('');
  const [selectedToken, setSelectedToken] = useState<'USDC' | 'USDT'>('USDC');
  
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  if (isSuccess) {
    toast.success('Request created!');
    setDescription('');
    setValue('');
    setRecipient('');
    onSuccess();
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const valueWei = parseTokenAmount(value, 6);
      
      writeContract({
        address: campaignAddress,
        abi: CAMPAIGN_ABI,
        functionName: 'createRequest',
        args: [description, valueWei, selectedToken === 'USDC', recipient as `0x${string}`],
      });
      
      toast.success('Creating request...');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to create request');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 p-6 bg-gray-50 rounded-lg border-2 border-blue-200">
      <h3 className="font-semibold mb-4">Create Spending Request</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will these funds be used for?"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (USD) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="100.00"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Currency *
            </label>
            <select
              value={selectedToken}
              onChange={(e) => setSelectedToken(e.target.value as 'USDC' | 'USDT')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="USDC">USDC</option>
              <option value="USDT">USDT</option>
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Recipient Address *
          </label>
          <input
            type="text"
            required
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="0x..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
          />
        </div>
        
        <button
          type="submit"
          disabled={isPending || isConfirming}
          className="w-full py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
        >
          {isPending || isConfirming ? 'Creating...' : 'Create Request'}
        </button>
      </div>
    </form>
  );
}

function RequestCard({ 
  campaignAddress,
  requestIndex,
  isManager,
  contributorsCount,
  refetchSummary 
}: { 
  campaignAddress: `0x${string}`;
  requestIndex: number;
  isManager: boolean;
  contributorsCount: bigint;
  refetchSummary: () => void;
}) {
  const { data: request } = useReadContract({
    address: campaignAddress,
    abi: CAMPAIGN_ABI,
    functionName: 'getRequest',
    args: [BigInt(requestIndex)],
  });

  const { writeContract: approve, data: approveHash, isPending: isApproving } = useWriteContract();
  const { writeContract: finalize, data: finalizeHash, isPending: isFinalizing } = useWriteContract();
  
  const { isLoading: isApprovingTx, isSuccess: isApproveSuccess } = useWaitForTransactionReceipt({ hash: approveHash });
  const { isLoading: isFinalizingTx, isSuccess: isFinalizeSuccess } = useWaitForTransactionReceipt({ hash: finalizeHash });

  useEffect(() => {
    if (isApproveSuccess || isFinalizeSuccess) {
      toast.success('Success!');
      refetchSummary();
    }
  }, [isApproveSuccess, isFinalizeSuccess, refetchSummary]);

  if (!request) return null;

  const [description, value, isUSDC, recipient, complete, approvalCount] = request;

  const handleApprove = () => {
    try {
      approve({
        address: campaignAddress,
        abi: CAMPAIGN_ABI,
        functionName: 'approveRequest',
        args: [BigInt(requestIndex)],
      });
      toast.success('Approving...');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to approve');
    }
  };

  const handleFinalize = () => {
    try {
      finalize({
        address: campaignAddress,
        abi: CAMPAIGN_ABI,
        functionName: 'finalizeRequest',
        args: [BigInt(requestIndex)],
      });
      toast.success('Finalizing...');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to finalize');
    }
  };

  const tokenSymbol = isUSDC ? 'USDC' : 'USDT';
  const tokenColor = isUSDC ? 'blue' : 'green';
  const approvalsNeeded = Number(contributorsCount) / 2;
  const approvalProgress = Number(contributorsCount) > 0 
    ? (Number(approvalCount) / Number(contributorsCount)) * 100 
    : 0;
  const canFinalize = Number(approvalCount) > approvalsNeeded;

  return (
    <div className={`border-2 rounded-lg p-5 ${complete ? 'bg-gray-50 border-gray-300' : 'bg-white border-gray-200'}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-lg">Request #{requestIndex + 1}</h4>
            {complete && (
              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                ✓ Complete
              </span>
            )}
            <span className={`px-2 py-1 bg-${tokenColor}-100 text-${tokenColor}-700 text-xs rounded-full font-semibold`}>
              {tokenSymbol}
            </span>
          </div>
          <p className="text-gray-700 mb-3">{description}</p>
          
          <div className="grid grid-cols-2 gap-3 text-sm mb-3">
            <div>
              <span className="text-gray-600">Amount:</span>
              <span className="font-semibold ml-1">{formatTokenAmount(value, 6)} {tokenSymbol}</span>
            </div>
            <div>
              <span className="text-gray-600">Recipient:</span>
              <span className="font-mono text-xs ml-1">
                {recipient.slice(0, 6)}...{recipient.slice(-4)}
              </span>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">
                Approvals: {approvalCount.toString()} / {contributorsCount.toString()}
              </span>
              <span className="text-gray-600">
                {approvalProgress.toFixed(0)}%
                {canFinalize && !complete && ' (Can finalize!)'}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`bg-gradient-to-r ${canFinalize ? 'from-green-500 to-green-600' : 'from-blue-500 to-blue-600'} h-2 rounded-full transition-all`}
                style={{ width: `${Math.min(approvalProgress, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {!complete && (
        <div className="flex gap-2">
          {!isManager && (
            <button
              onClick={handleApprove}
              disabled={isApproving || isApprovingTx}
              className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isApproving || isApprovingTx ? 'Approving...' : 'Approve'}
            </button>
          )}

          {isManager && canFinalize && (
            <button
              onClick={handleFinalize}
              disabled={isFinalizing || isFinalizingTx}
              className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50"
            >
              {isFinalizing || isFinalizingTx ? 'Finalizing...' : 'Finalize Request'}
            </button>
          )}

          {isManager && !canFinalize && (
            <div className="flex-1 py-2 bg-gray-100 text-gray-500 rounded-lg text-sm font-semibold text-center">
              Needs {Math.ceil(approvalsNeeded - Number(approvalCount))} more approval(s)
            </div>
          )}
        </div>
      )}
    </div>
  );
}