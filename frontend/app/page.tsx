import Link from 'next/link';
import { Header } from '../components/layout/Header';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="text-center mb-12 sm:mb-16">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Fund Your Dreams
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Decentralized crowdfunding with USDC & USDT on Etherlink. 
            99.9% cheaper than Ethereum. Democratic fund management.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
            <Link
              href="/campaigns"
              className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-base sm:text-lg hover:shadow-xl transition transform hover:scale-105"
            >
              Explore Campaigns
            </Link>
            <Link
              href="/create"
              className="px-6 sm:px-8 py-3 sm:py-4 bg-white text-blue-600 rounded-lg font-semibold text-base sm:text-lg border-2 border-blue-600 hover:bg-blue-50 transition"
            >
              Create Campaign
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-12 sm:mt-20">
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
            <div className="text-4xl mb-4">🪙</div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">Multi-Currency</h3>
            <p className="text-sm sm:text-base text-gray-600">
              Accept both USDC and USDT. Contributors choose their preferred stablecoin.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">Ultra-Low Fees</h3>
            <p className="text-sm sm:text-base text-gray-600">
              Create campaigns for $0.10 instead of $50. Contribute for $0.01 instead of $20.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg sm:col-span-2 lg:col-span-1">
            <div className="text-4xl mb-4">🗳️</div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">Democratic</h3>
            <p className="text-sm sm:text-base text-gray-600">
              Contributors vote on spending requests. Full transparency and accountability.
            </p>
          </div>
        </div>

        <div className="mt-12 sm:mt-20 p-6 sm:p-8 bg-white rounded-2xl shadow-lg">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center">How It Works</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h4 className="font-semibold mb-2">Create Campaign</h4>
              <p className="text-sm text-gray-600">Set USDC/USDT targets and launch</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h4 className="font-semibold mb-2">Receive Contributions</h4>
              <p className="text-sm text-gray-600">Accept USDC and USDT from backers</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h4 className="font-semibold mb-2">Create Requests</h4>
              <p className="text-sm text-gray-600">Propose how to spend funds</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h4 className="font-semibold mb-2">Get Approved</h4>
              <p className="text-sm text-gray-600">Contributors vote to release funds</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}