import { ethers } from "ethers";
import "dotenv/config";

async function main() {
  const rpcUrl = process.env.RPC_URL;
  if (!rpcUrl) {
    throw new Error("Missing RPC_URL in .env");
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);

  // 1) Get latest block number
  const latest = await provider.getBlockNumber();
  console.log("Latest block:", latest);

  // 2) Fetch the latest block (contains tx hashes by default)
  const block = await provider.getBlock(latest);
  if (!block) throw new Error("Failed to fetch block");

  console.log("\nBlock summary:");
  console.log({
    number: block.number,
    timestamp: block.timestamp,
    txCount: block.transactions.length,
  });

  if (block.transactions.length === 0) {
    console.log("No transactions in this block. Try an earlier block.");
    return;
  }

  // 3) Print first N tx hashes
  const N = Math.min(10, block.transactions.length);
  console.log(`\nFirst ${N} tx hashes:`);
  for (let i = 0; i < N; i++) {
    console.log(`${i + 1}. ${block.transactions[i]}`);
  }

  // 4) Pick one tx hash (first one) and fetch tx detail
  const txHash = block.transactions[0];
  console.log("\nSelected tx:", txHash);

  const tx = await provider.getTransaction(txHash);
  if (!tx) throw new Error("Failed to fetch transaction");

  console.log("\nTransaction detail:");
  console.log({
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    valueEth: ethers.formatEther(tx.value),
    nonce: tx.nonce,
    dataSizeBytes: (tx.data?.length ?? 2) / 2 - 1, // hex string "0x..." -> bytes
    maxFeePerGas: tx.maxFeePerGas?.toString(),
    maxPriorityFeePerGas: tx.maxPriorityFeePerGas?.toString(),
    gasLimit: tx.gasLimit?.toString(),
  });

  // 5) Fetch receipt (status, gas used, logs, etc.)
  const receipt = await provider.getTransactionReceipt(txHash);
  if (!receipt) throw new Error("Failed to fetch transaction receipt");

  console.log("\nReceipt:");
  console.log({
    status: receipt.status, // 1 success, 0 fail
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString(),
    effectiveGasPrice: receipt.effectiveGasPrice?.toString(),
    logsCount: receipt.logs.length,
  });

  // (Optional) Print first log basic info
  if (receipt.logs.length > 0) {
    const log0 = receipt.logs[0];
    console.log("\nFirst log (raw):");
    console.log({
      address: log0.address,
      topicsCount: log0.topics.length,
      dataSizeBytes: (log0.data?.length ?? 2) / 2 - 1,
    });
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exitCode = 1;
});
