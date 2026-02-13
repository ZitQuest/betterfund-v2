import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Blockchain
  rpcUrl: process.env.RPC_URL || 'https://node.shadownet.etherlink.com',
  chainId: parseInt(process.env.CHAIN_ID || '127823'),
  gasPoolPrivateKey: process.env.GAS_POOL_PRIVATE_KEY || '',

  // Database
  databaseUrl: process.env.DATABASE_URL || '',

  // Contracts
  factoryAddress: process.env.FACTORY_ADDRESS || '',
  usdcAddress: process.env.USDC_ADDRESS || '',
  usdtAddress: process.env.USDT_ADDRESS || '',

  // Alerts
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL || '',
  adminEmail: process.env.ADMIN_EMAIL || '',
  emailFrom: process.env.EMAIL_FROM || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: parseInt(process.env.SMTP_PORT || '587'),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',

  // Gas Pool Config
  minBalanceXtz: parseFloat(process.env.MIN_BALANCE_XTZ || '5'),
  refillThresholdXtz: parseFloat(process.env.REFILL_THRESHOLD_XTZ || '2'),
  targetBalanceXtz: parseFloat(process.env.TARGET_BALANCE_XTZ || '10'),
  alertThresholdXtz: parseFloat(process.env.ALERT_THRESHOLD_XTZ || '3'),

  // Server
  port: parseInt(process.env.PORT || '3001'),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};
