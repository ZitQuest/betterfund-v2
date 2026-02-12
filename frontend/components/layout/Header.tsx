'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="border-b bg-white sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="text-2xl">💰</div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                BetterFund V2
              </span>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex gap-6">
                <Link 
                    href="/campaigns" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition"
                >
                    Explore
                </Link>
                <Link 
                    href="/categories" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition"
                >
                    Categories
                </Link>
                <Link 
                    href="/analytics" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition"
                >
                    Analytics
                </Link>
                <Link 
                    href="/create" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition"
                >
                    Create
                </Link>
                <Link 
                    href="/my-campaigns" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition"
                >
                    My Campaigns
                </Link>
                </nav>
          </div>

          {/* Desktop Connect Button */}
          <div className="hidden md:block">
            <ConnectButton />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
        <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col space-y-3">
            <Link
                href="/campaigns"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition font-medium"
            >
                Explore Campaigns
            </Link>
            <Link
                href="/categories"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition font-medium"
            >
                Categories
            </Link>
            <Link
                href="/analytics"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition font-medium"
            >
                Analytics
            </Link>
            <Link
                href="/create"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition font-medium"
            >
                Create Campaign
            </Link>
            <Link
                href="/my-campaigns"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition font-medium"
            >
                My Campaigns
            </Link>
            
            <div className="px-4 pt-2">
                <ConnectButton />
            </div>
            </nav>
        </div>
        )}
      </div>
    </header>
  );
}