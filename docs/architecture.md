# Architecture Overview

BetterFund V2 is a decentralized crowdfunding platform built on Etherlink Shadownet. The system has three main components: smart contracts, a frontend application, and a backend API server.

## Components

### Smart Contracts (`contracts/`)

Two core Solidity contracts deployed on Etherlink Shadownet:

- **CampaignFactory** - Deploys new Campaign instances and maintains a registry of all campaigns. Stores the USDC and USDT token addresses and passes them to each new Campaign on creation.
- **Campaign** - Manages a single crowdfunding campaign. Handles contributions (USDC/USDT via SafeERC20), spending requests, contributor voting (strict majority approval), and fund disbursement.

Supporting contracts:
- **MockERC20** - ERC-20 mock tokens used as USDC and USDT on the testnet. Includes a public `mint()` function for obtaining test tokens.

### Frontend (`frontend/`)

A Next.js 16 application (App Router, React 19) that provides the user interface:

- Connects to wallets via RainbowKit 2
- Reads/writes to smart contracts via wagmi 3 + viem 2
- Communicates with the backend API for gas pool sponsorship features
- Configured for Etherlink Shadownet (Chain ID: 127823)

### Backend (`backend/`)

An Express.js API server that manages the gas pool sponsorship system:

- Holds a funded wallet that pays gas fees on behalf of new users
- Tracks sponsorship eligibility (one free campaign creation per address)
- Provides an admin dashboard API for monitoring gas pool balance, runway, and transaction history

## Gas Pool Sponsorship Flow

```
1. User connects wallet on frontend
2. Frontend calls GET /api/check-eligibility/:address
3. If eligible, user sees "Free Campaign Creation" option
4. User fills out campaign form and accepts sponsorship
5. Frontend calls POST /api/sponsor-campaign with campaign details
6. Backend submits createCampaign() tx using the gas pool wallet
7. Backend marks user as sponsored (one-time per address)
8. User must contribute >= $10 to their campaign within 24 hours
```

## Contract Interaction Patterns

All contract interactions from the frontend use wagmi hooks:

- **Read operations** (`useReadContract`): `getSummary()`, `getDeployedCampaigns()`, `getContribution()`, `isEligibleForSponsorship()`, `hasBeenSponsored()`
- **Write operations** (`useWriteContract`): `contribute()`, `createRequest()`, `approveRequest()`, `finalizeRequest()`, `createCampaign()`

Token approvals are required before contributing. The frontend prompts users to approve the Campaign contract to spend their USDC/USDT before calling `contribute()`.

## Network Configuration

| Property | Value |
|----------|-------|
| Network | Etherlink Shadownet |
| Chain ID | 127823 |
| RPC | `https://node.shadownet.etherlink.com` |
| Explorer | `https://shadownet.explorer.etherlink.com` |
| Native Currency | XTZ (18 decimals) |
| Gas Price | 1 gwei (configured in Hardhat) |
