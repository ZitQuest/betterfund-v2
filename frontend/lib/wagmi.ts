'use client';

import { http, createConfig } from 'wagmi';
import { etherlinkTestnet } from './config/chains';

export const config = createConfig({
  chains: [etherlinkTestnet],
  transports: {
    [etherlinkTestnet.id]: http('https://node.shadownet.etherlink.com'),
  },
  ssr: true,
});
