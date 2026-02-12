require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    etherlinkTestnet: {
      url: "https://node.shadownet.etherlink.com",
      chainId: 127823,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 1000000000,
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  },
  etherscan: {
    apiKey: {
      etherlinkTestnet: "not-needed",
    },
    customChains: [
      {
        network: "etherlinkTestnet",
        chainId: 127823,
        urls: {
          apiURL: "https://explorer.shadownet.etherlink.com/api",
          browserURL: "https://explorer.shadownet.etherlink.com",
        },
      },
    ],
  },
};