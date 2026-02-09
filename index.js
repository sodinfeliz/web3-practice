import { ethers } from "ethers";
import "dotenv/config";

async function main() {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

  const blockNumber = await provider.getBlockNumber();
  console.log("Latest block:", blockNumber);
}

main().catch(console.error);
