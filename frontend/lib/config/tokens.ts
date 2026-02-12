export interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  icon?: string;
}

export const TOKENS: Record<string, Token> = {
  USDC: {
    address: '0x961Bb752f29d3a260088E885bc36c16657108Ba3',
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
  },
  USDT: {
    address: '0x05382A914d4e46ddFC8608BbA03cD3D25dBE886E',
    symbol: 'USDT',
    name: 'Tether USD',
    decimals: 6,
  },
};

export const FACTORY_ADDRESS = '0xCDd3e9402bc5726A87a3562B3840028ca809D1ED' as const;