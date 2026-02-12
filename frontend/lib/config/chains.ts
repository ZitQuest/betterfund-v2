import { Chain } from 'wagmi/chains';

export const etherlinkTestnet = {
  id: 127823,
  name: 'Etherlink Shadownet',
  nativeCurrency: {
    decimals: 18,
    name: 'Tezos',
    symbol: 'XTZ',
  },
  rpcUrls: {
    default: { http: ['https://node.shadownet.etherlink.com'] },
    public: { http: ['https://node.shadownet.etherlink.com'] },
  },
  blockExplorers: {
    default: {
      name: 'Etherlink Explorer',
      url: 'https://shadownet.explorer.etherlink.com',
    },
  },
  testnet: true,
} as const satisfies Chain;