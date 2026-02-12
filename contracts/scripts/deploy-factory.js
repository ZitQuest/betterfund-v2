const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying Campaign Factory...\n");

  // Get token addresses from latest deployment
  const deploymentsDir = path.join(__dirname, "../deployments");
  const files = fs.readdirSync(deploymentsDir)
    .filter(f => f.startsWith('tokens-'))
    .sort()
    .reverse();

  if (files.length === 0) {
    console.error("No token deployment found! Deploy tokens first.");
    process.exit(1);
  }

  const tokenDeployment = JSON.parse(
    fs.readFileSync(path.join(deploymentsDir, files[0]), 'utf-8')
  );

  const USDC_ADDRESS = tokenDeployment.usdc;
  const USDT_ADDRESS = tokenDeployment.usdt;

  console.log("Using tokens:");
  console.log("USDC:", USDC_ADDRESS);
  console.log("USDT:", USDT_ADDRESS);
  console.log();

  const [deployer] = await hre.ethers.getSigners();
  const deployerAddress = await deployer.getAddress();
  console.log("Deployer:", deployerAddress);

  // Deploy Factory
  const Factory = await hre.ethers.getContractFactory("CampaignFactory");
  const factory = await Factory.deploy(USDC_ADDRESS, USDT_ADDRESS);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();

  console.log("✅ CampaignFactory deployed to:", factoryAddress);

  // Save deployment info
  const network = await hre.ethers.provider.getNetwork();
  const deploymentInfo = {
    network: hre.network.name,
    chainId: network.chainId.toString(),
    factoryAddress: factoryAddress,
    usdc: USDC_ADDRESS,
    usdt: USDT_ADDRESS,
    deployer: deployerAddress,
    timestamp: new Date().toISOString(),
  };

  const filename = `factory-${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\nDeployment info saved to:", filename);
  console.log("\n🎉 Deployment Complete!");
  console.log("\nContract Addresses:");
  console.log("Factory:", factoryAddress);
  console.log("USDC:", USDC_ADDRESS);
  console.log("USDT:", USDT_ADDRESS);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });