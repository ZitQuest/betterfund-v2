# BetterFund V2

Decentralized crowdfunding platform on [Etherlink Shadownet](https://www.etherlink.com/) with multi-currency support (USDC & USDT). Etherlink is an EVM-compatible L2 powered by Tezos Smart Rollup technology, offering sub-cent transaction fees.

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [npm](https://www.npmjs.com/) v9+
- A wallet with XTZ on Etherlink Shadownet (Chain ID `127823`) for contract deployment
- [Git](https://git-scm.com/)

## Architecture

```
betterfund-v2/
├── contracts/          # Solidity smart contracts (Hardhat)
│   ├── contracts/
│   │   ├── Campaign.sol          # Campaign logic (contributions, requests, approvals)
│   │   ├── CampaignFactory.sol   # Factory for deploying campaigns
│   │   └── MockERC20.sol         # Test tokens (USDC/USDT mocks)
│   └── scripts/
│       ├── deploy-tokens.js      # Deploy mock USDC & USDT
│       └── deploy-factory.js     # Deploy CampaignFactory
├── frontend/           # Next.js 16 + React 19 + wagmi + RainbowKit
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── campaigns/            # Browse & view campaigns
│   │   ├── create/               # Create new campaign
│   │   ├── my-campaigns/         # Manage your campaigns
│   │   ├── categories/           # Browse by category
│   │   ├── analytics/            # Platform stats
│   │   └── admin/                # Admin dashboard (gas pool monitoring)
│   ├── components/
│   │   ├── layout/Header.tsx     # Navigation header
│   │   ├── campaign/             # Campaign UI components
│   │   └── sponsorship/          # Gas sponsorship modal
│   └── lib/
│       ├── config/               # Chain, token, category config
│       ├── contracts/abis.ts     # Contract ABIs
│       ├── api/sponsor.ts        # Backend API client
│       ├── hooks/                # Custom React hooks
│       └── utils/                # Shared utilities
├── backend/            # Express API server (gas pool management)
└── docs/               # Project documentation
```

## How It Works

1. **Create a campaign** with a funding target (USDC, USDT, or both), minimum contribution, and deadline
2. **Contributors** approve tokens and call `contribute(amount, isUSDC)` on the campaign contract
3. **Campaign manager** creates spending requests describing how funds will be used
4. **Contributors vote** to approve spending requests (majority required)
5. **Manager finalizes** approved requests, releasing funds to the recipient

### Gas Pool Sponsorship

New users can have their first campaign creation gas fees sponsored by the platform's gas pool. The backend API checks eligibility (one sponsorship per address) and submits the transaction on behalf of the user. Sponsored users must contribute at least $10 within 24 hours to demonstrate commitment.

## Deployed Contracts (Etherlink Shadownet)

| Contract | Address |
|----------|---------|
| CampaignFactory | `0xCDd3e9402bc5726A87a3562B3840028ca809D1ED` |
| USDC (Mock) | `0x961Bb752f29d3a260088E885bc36c16657108Ba3` |
| USDT (Mock) | `0x05382A914d4e46ddFC8608BbA03cD3D25dBE886E` |

> Addresses are configured in `frontend/lib/config/tokens.ts`. Update them if you redeploy.

## Setup

### Contracts

```bash
cd contracts
cp .env.example .env       # then fill in PRIVATE_KEY
npm install
npx hardhat compile
```

Deploy to Etherlink Shadownet:

```bash
npx hardhat run scripts/deploy-tokens.js --network etherlinkTestnet
npx hardhat run scripts/deploy-factory.js --network etherlinkTestnet
```

Run tests locally:

```bash
npx hardhat test
```

### Frontend

```bash
cd frontend
cp .env.example .env.local  # then fill in API URL
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

See [`contracts/.env.example`](contracts/.env.example) and [`frontend/.env.example`](frontend/.env.example) for required variables.

## Network Configuration

| Property | Value |
|----------|-------|
| Network Name | Etherlink Shadownet |
| Chain ID | `127823` |
| RPC URL | `https://node.shadownet.etherlink.com` |
| Native Currency | XTZ (18 decimals) |
| Block Explorer | `https://shadownet.explorer.etherlink.com` |

## Tech Stack

- **Contracts**: Solidity 0.8.20, Hardhat, OpenZeppelin (SafeERC20, ReentrancyGuard, Ownable)
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Web3**: wagmi 3, viem 2, RainbowKit 2
- **Backend**: Express.js, ethers.js (gas pool management)
- **Network**: Etherlink Shadownet (Chain ID: 127823)
