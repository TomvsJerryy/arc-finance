import { createWalletClient, createPublicClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { readFileSync } from "fs";

const PRIVATE_KEY = process.argv[2];
if (!PRIVATE_KEY) { console.error("Usage: node deploy-viem.mjs <PRIVATE_KEY>"); process.exit(1); }

const USDC_ADDRESS = "0x3600000000000000000000000000000000000000";
const arcTestnet = { id: 5042002, name: "Arc Testnet", rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } }, nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 } };

const abi = JSON.parse(readFileSync("./artifacts/contracts/YieldPool.sol/YieldPool.json", "utf8")).abi;
const bytecode = JSON.parse(readFileSync("./artifacts/contracts/YieldPool.sol/YieldPool.json", "utf8")).bytecode;

const account = privateKeyToAccount(PRIVATE_KEY);
const client = createWalletClient({ account, chain: arcTestnet, transport: http() });
const publicClient = createPublicClient({ chain: arcTestnet, transport: http() });

console.log("Deploying from:", account.address);

const hash = await client.deployContract({ abi, bytecode, args: [USDC_ADDRESS] });
console.log("Tx hash:", hash);

const receipt = await publicClient.waitForTransactionReceipt({ hash });
console.log("YieldPool deployed to:", receipt.contractAddress);
console.log("Copy dia chi nay vao SavingsPanel.tsx!");
