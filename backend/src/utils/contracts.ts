import { ethers } from 'ethers';
import { config } from './config';

const FACTORY_ABI = [
  'function createCampaignSponsored(address actualCreator, uint256 _minimum, string _name, string _description, string _image, string _category, uint256 _targetUSDC, uint256 _targetUSDT, uint256 _durationDays) external returns (address)',
  'function isEligibleForSponsorship(address user) external view returns (bool)',
  'function hasBeenSponsored(address user) external view returns (bool)',
  'function isWithinContributionDeadline(address user) external view returns (bool)',
  'function gasPoolWallet() external view returns (address)',
  'function getDeployedCampaigns() external view returns (address[])',
  'function getDeployedCampaignsCount() external view returns (uint256)',
  'event CampaignCreated(address indexed campaign, address indexed creator, string name, string category, bool sponsored)',
  'event CampaignSponsored(address indexed creator, address indexed campaign, uint256 timestamp)',
];

let provider: ethers.JsonRpcProvider;
let gasPoolWallet: ethers.Wallet;
let factoryContract: ethers.Contract;

export function getProvider(): ethers.JsonRpcProvider {
  if (!provider) {
    provider = new ethers.JsonRpcProvider(config.rpcUrl);
  }
  return provider;
}

export function getGasPoolWallet(): ethers.Wallet {
  if (!gasPoolWallet) {
    if (!config.gasPoolPrivateKey) {
      throw new Error('GAS_POOL_PRIVATE_KEY not configured');
    }
    gasPoolWallet = new ethers.Wallet(config.gasPoolPrivateKey, getProvider());
  }
  return gasPoolWallet;
}

export function getFactoryContract(signer?: ethers.Signer): ethers.Contract {
  if (!factoryContract || signer) {
    const signerOrProvider = signer || getGasPoolWallet();
    factoryContract = new ethers.Contract(config.factoryAddress, FACTORY_ABI, signerOrProvider);
  }
  return factoryContract;
}
