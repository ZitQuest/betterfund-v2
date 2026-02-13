# Wallet Setup Guide

This guide explains how to connect a wallet to BetterFund V2 on Etherlink Shadownet.

## Option 1: RainbowKit (Recommended)

The BetterFund frontend uses RainbowKit, which handles wallet connection automatically. Click the **Connect Wallet** button in the header and follow the prompts. RainbowKit will add the Etherlink Shadownet network to your wallet if it's not already configured.

## Option 2: Add Etherlink Shadownet to MetaMask Manually

If you prefer to configure the network before visiting the app:

1. Open MetaMask and click the network selector at the top
2. Click **Add network** > **Add a network manually**
3. Enter the following details:

| Field | Value |
|-------|-------|
| Network Name | Etherlink Shadownet |
| New RPC URL | `https://node.shadownet.etherlink.com` |
| Chain ID | `127823` |
| Currency Symbol | `XTZ` |
| Block Explorer URL | `https://shadownet.explorer.etherlink.com` |

4. Click **Save**

## Getting Test Tokens

BetterFund uses mock USDC and USDT tokens on Shadownet. To get test tokens:

### XTZ (Gas)

You need XTZ on Etherlink Shadownet to pay for transaction gas fees (unless your campaign creation is sponsored). Obtain testnet XTZ from the Etherlink Shadownet faucet.

### USDC / USDT (Mock Stablecoins)

The MockERC20 contracts have a public `mint()` function. You can mint test tokens by calling `mint(yourAddress, amount)` on the deployed contracts:

| Token | Address |
|-------|---------|
| USDC | `0x961Bb752f29d3a260088E885bc36c16657108Ba3` |
| USDT | `0x05382A914d4e46ddFC8608BbA03cD3D25dBE886E` |

To mint via the block explorer:

1. Go to the [USDC contract on Etherlink Explorer](https://shadownet.explorer.etherlink.com/address/0x961Bb752f29d3a260088E885bc36c16657108Ba3)
2. Navigate to **Write Contract**
3. Connect your wallet
4. Call `mint` with your address and the desired amount (e.g. `1000000000` for 1000 USDC, since USDC has 6 decimals)
5. Repeat for USDT if needed

### Adding Tokens to MetaMask

After minting, add the tokens to your MetaMask token list:

1. Open MetaMask on Etherlink Shadownet
2. Click **Import tokens**
3. Paste the token contract address (see table above)
4. MetaMask will auto-detect the symbol and decimals
5. Click **Add Custom Token** > **Import Tokens**
