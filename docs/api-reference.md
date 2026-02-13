# API Reference

The backend API manages gas pool sponsorship for campaign creation. All endpoints are served by the Express.js backend.

Base URL: configured via `NEXT_PUBLIC_API_URL` (default: `http://localhost:3001`)

## Endpoints

### Check Sponsorship Eligibility

```
GET /api/check-eligibility/:address
```

Check whether a wallet address is eligible for sponsored (gas-free) campaign creation.

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `address` | `string` | Ethereum address to check |

**Response:**

```json
{
  "isEligible": true,
  "hasBeenSponsored": false
}
```

| Field | Type | Description |
|-------|------|-------------|
| `isEligible` | `boolean` | Whether the address can receive a sponsored campaign |
| `hasBeenSponsored` | `boolean` | Whether the address has already been sponsored |

---

### Create Sponsored Campaign

```
POST /api/sponsor-campaign
```

Submit a campaign creation request to be executed by the gas pool wallet (gas fees paid by the platform).

**Request Body:**

```json
{
  "creatorAddress": "0x...",
  "minimum": "1000000",
  "name": "My Campaign",
  "description": "Campaign description",
  "image": "https://example.com/image.png",
  "category": "tech",
  "targetUSDC": "100000000",
  "targetUSDT": "0",
  "durationDays": 30
}
```

| Field | Type | Description |
|-------|------|-------------|
| `creatorAddress` | `string` | Wallet address of the campaign creator |
| `minimum` | `string` | Minimum contribution in token decimals |
| `name` | `string` | Campaign display name |
| `description` | `string` | Campaign description |
| `image` | `string` | Image URL or IPFS hash |
| `category` | `string` | Category identifier (`tech`, `art`, `social`, etc.) |
| `targetUSDC` | `string` | USDC target in token decimals (use `"0"` to skip) |
| `targetUSDT` | `string` | USDT target in token decimals (use `"0"` to skip) |
| `durationDays` | `number` | Campaign duration in days |

**Response (success):**

```json
{
  "success": true,
  "campaignAddress": "0x...",
  "txHash": "0x..."
}
```

**Response (error):**

```json
{
  "success": false,
  "error": "Address has already been sponsored"
}
```

---

### Admin Dashboard

```
GET /admin/dashboard
```

Returns platform metrics for the admin dashboard, including gas pool status, campaign statistics, and recent transactions.

**Response:**

```json
{
  "gasPool": {
    "balance": 45.2,
    "isPaused": false,
    "runway": {
      "daysRemaining": 120,
      "estimatedDepletionDate": "2026-06-15T00:00:00.000Z"
    },
    "monthlyBurn": 12.5
  },
  "platform": {
    "totalCampaigns": 42,
    "activeCampaigns": 15,
    "totalGasSpent": "3.75",
    "totalTransactions": 128
  },
  "campaigns": {
    "totalCampaigns": 42,
    "activeCampaigns": 15,
    "sponsoredCampaigns": 28,
    "pendingContributions": 5
  },
  "recentTransactions": [
    {
      "id": 1,
      "tx_hash": "0x...",
      "tx_type": "campaign_creation",
      "from_address": "0x...",
      "to_address": "0x...",
      "gas_cost_xtz": 0.015,
      "campaign_address": "0x...",
      "sponsored": true,
      "status": "confirmed",
      "created_at": "2026-02-12T10:30:00.000Z"
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `gasPool.balance` | `number` | Current gas pool balance in XTZ |
| `gasPool.isPaused` | `boolean` | Whether sponsorship is paused |
| `gasPool.runway.daysRemaining` | `number` | Estimated days until pool is depleted |
| `gasPool.monthlyBurn` | `number` | Average monthly gas spend in XTZ |
| `platform.totalCampaigns` | `number` | Total campaigns ever created |
| `platform.activeCampaigns` | `number` | Currently active campaigns |
| `platform.totalGasSpent` | `string` | Total gas spent in XTZ |
| `campaigns.sponsoredCampaigns` | `number` | Campaigns created via sponsorship |
| `campaigns.pendingContributions` | `number` | Sponsored campaigns awaiting commitment contribution |
| `recentTransactions` | `array` | Latest transactions processed by the backend |
