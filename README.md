# BetterFund V2

Decentralized crowdfunding platform on Etherlink with multi-currency support (USDC & USDT). 99.9% cheaper than Ethereum.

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
└── frontend/           # Next.js 16 + React 19 + wagmi + RainbowKit
    ├── app/
    │   ├── page.tsx              # Landing page
    │   ├── campaigns/            # Browse & view campaigns
    │   ├── create/               # Create new campaign
    │   ├── my-campaigns/         # Manage your campaigns
    │   ├── categories/           # Browse by category
    │   └── analytics/            # Platform stats
    ├── components/
    │   ├── layout/Header.tsx     # Navigation header
    │   └── campaign/SocialShare.tsx
    └── lib/
        ├── config/               # Chain, token, category config
        ├── contracts/abis.ts     # Contract ABIs
        └── utils/                # Shared utilities (parseSummary, formatAddress, etc.)
```

## How It Works

1. **Create a campaign** with a funding target (USDC, USDT, or both), minimum contribution, and deadline
2. **Contributors** approve tokens and call `contribute(amount, isUSDC)` on the campaign contract
3. **Campaign manager** creates spending requests describing how funds will be used
4. **Contributors vote** to approve spending requests (majority required)
5. **Manager finalizes** approved requests, releasing funds to the recipient

## Deployed Contracts (Etherlink Shadownet)

| Contract | Address |
|----------|---------|
| CampaignFactory | `0xCDd3e9402bc5726A87a3562B3840028ca809D1ED` |
| USDC (Mock) | `0x961Bb752f29d3a260088E885bc36c16657108Ba3` |
| USDT (Mock) | `0x05382A914d4e46ddFC8608BbA03cD3D25dBE886E` |

## Setup

### Contracts

```bash
cd contracts
npm install
npx hardhat compile
```

Deploy to Etherlink Shadownet (requires `PRIVATE_KEY` in `.env`):

```bash
npx hardhat run scripts/deploy-tokens.js --network etherlinkTestnet
npx hardhat run scripts/deploy-factory.js --network etherlinkTestnet
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Update `frontend/lib/config/tokens.ts` with your deployed contract addresses if redeploying.

## Tech Stack

- **Contracts**: Solidity 0.8.20, Hardhat, OpenZeppelin (SafeERC20, ReentrancyGuard, Ownable)
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Web3**: wagmi 3, viem 2, RainbowKit 2
- **Network**: Etherlink Shadownet (Chain ID: 127823)
