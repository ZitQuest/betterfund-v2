# BetterFund V2 - Frontend

Next.js 16 frontend for the BetterFund decentralized crowdfunding platform on Etherlink Shadownet.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL for sponsorship endpoints | `http://localhost:3001` |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with platform overview |
| `/campaigns` | Browse all campaigns |
| `/campaigns/[address]` | View campaign details, contribute, vote on requests |
| `/create` | Create a new campaign (wallet required) |
| `/my-campaigns` | View and manage your own campaigns (wallet required) |
| `/categories` | Browse campaigns by category |
| `/analytics` | Platform-wide statistics |
| `/admin` | Admin dashboard for gas pool monitoring |

## Tech Stack

- **Framework**: Next.js 16 (App Router) with React 19
- **Styling**: Tailwind CSS 4
- **Web3**: wagmi 3 + viem 2 for contract interactions
- **Wallet**: RainbowKit 2 for wallet connection UI
- **Network**: Etherlink Shadownet (Chain ID: 127823)

## Key Directories

- `app/` - Next.js App Router pages and layouts
- `components/` - Reusable UI components (layout, campaign, sponsorship)
- `lib/config/` - Chain, token, and category configuration
- `lib/contracts/` - Contract ABIs
- `lib/api/` - Backend API client for sponsorship features
- `lib/hooks/` - Custom React hooks (e.g. `useSponsorship`)
- `lib/utils/` - Shared utility functions
