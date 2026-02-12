const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying Mock Tokens...\n");

  const signers = await hre.ethers.getSigners();
  const deployer = signers[0];
  const deployerAddress = await deployer.getAddress();
  
  console.log("Deployer:", deployerAddress);
  console.log();

  // Deploy USDC
  console.log("Deploying USDC...");
  const USDC = await hre.ethers.getContractFactory("MockERC20");
  const usdc = await USDC.deploy("USD Coin", "USDC", 6);
  await usdc.waitForDeployment();
  const usdcAddress = await usdc.getAddress();
  console.log("✅ USDC deployed to:", usdcAddress);

  // Deploy USDT
  console.log("Deploying USDT...");
  const USDT = await hre.ethers.getContractFactory("MockERC20");
  const usdt = await USDT.deploy("Tether USD", "USDT", 6);
  await usdt.waitForDeployment();
  const usdtAddress = await usdt.getAddress();
  console.log("✅ USDT deployed to:", usdtAddress);

  // Mint initial tokens to deployer
  console.log("\nMinting tokens...");
  const initialMint = hre.ethers.parseUnits("1000000", 6);
  
  await usdc.mint(deployerAddress, initialMint);
  await usdt.mint(deployerAddress, initialMint);
  
  console.log("✅ Minted 1,000,000 tokens to deployer\n");

  // Save deployment info
  const network = await hre.ethers.provider.getNetwork();
  const deploymentInfo = {
    network: hre.network.name,
    chainId: network.chainId.toString(),
    usdc: usdcAddress,
    usdt: usdtAddress,
    deployer: deployerAddress,
    timestamp: new Date().toISOString(),
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const filename = `tokens-${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Deployment info saved to:", filename);
  console.log("\n✅ Complete!\n");
  console.log("USDC:", usdcAddress);
  console.log("USDT:", usdtAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });