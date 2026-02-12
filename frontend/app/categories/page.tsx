'use client';

import { useReadContract } from 'wagmi';
import { Header } from '../../components/layout/Header';
import { FACTORY_ADDRESS } from '../../lib/config/tokens';
import { FACTORY_ABI, CAMPAIGN_ABI } from '../../lib/contracts/abis';
import { CATEGORIES } from '../../lib/config/categories';
import { getCategoryColor } from '../../lib/config/categories';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Browse by Category
          </h1>
          <p className="text-xl text-gray-600">
            Find campaigns that match your interests
          </p>
        </div>

        <CategoryGrid />
      </main>
    </div>
  );
}

function CategoryGrid() {
  const { data: campaigns } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: 'getDeployedCampaigns',
  });

  const [categoryStats, setCategoryStats] = useState<Record<string, number>>({});

  return (
    <>
      {campaigns?.map((address) => (
        <CategoryCounter 
          key={address} 
          address={address}
          onCategoryFound={(cat) => {
            setCategoryStats(prev => ({
              ...prev,
              [cat]: (prev[cat] || 0) + 1
            }));
          }}
        />
      ))}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {CATEGORIES.map((category) => (
          <CategoryCard 
            key={category.value}
            category={category}
            count={categoryStats[category.value] || 0}
          />
        ))}
      </div>
    </>
  );
}

function CategoryCounter({ 
  address, 
  onCategoryFound 
}: { 
  address: string;
  onCategoryFound: (category: string) => void;
}) {
  const { data: summary } = useReadContract({
    address: address as `0x${string}`,
    abi: CAMPAIGN_ABI,
    functionName: 'getSummary',
  });

  useEffect(() => {
    if (summary) {
      const category = summary[7]; // category is index 7
      onCategoryFound(category);
    }
  }, [summary, onCategoryFound]);

  return null;
}

function CategoryCard({ 
  category, 
  count 
}: { 
  category: typeof CATEGORIES[number];
  count: number;
}) {
  return (
    <Link href={`/campaigns?category=${category.value}`}>
      <div className={`relative overflow-hidden rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105 ${getCategoryColor(category.value)} border-2`}>
        <div className="text-center">
          <div className="text-6xl mb-4">{category.emoji}</div>
          <h3 className="text-xl font-bold mb-2">{category.label}</h3>
          <div className="text-3xl font-bold mb-1">{count}</div>
          <p className="text-sm opacity-75">
            {count === 1 ? 'campaign' : 'campaigns'}
          </p>
        </div>
        
        <div className="absolute top-3 right-3">
          <div className="w-8 h-8 bg-white bg-opacity-50 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}