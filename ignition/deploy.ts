import { ethers } from "hardhat";

async function main() {
  const USDC_ADDRESS = "0x3600000000000000000000000000000000000000";
  console.log("Deploying YieldPool...");
  
  const YieldPool = await ethers.getContractFactory("YieldPool");
  const pool = await YieldPool.deploy(USDC_ADDRESS);
  await pool.waitForDeployment();
  
  const address = await pool.getAddress();
  console.log("YieldPool deployed to:", address);
  console.log("Copy dia chi nay vao SavingsPanel.tsx!");
}

main().catch((e) => { console.error(e); process.exit(1); });
