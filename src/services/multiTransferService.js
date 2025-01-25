const { ethers } = require('ethers');
const config = require('../config/config');
const { getProvider } = require('./blockchainService');
const BatchTransfer = require('../models/batchTransfer'); 
const Payment = require('../models/payment'); 

const BATCH_TRANSFER_ABI = [
  "function batchTransfer(address token, address[] calldata recipients, uint256[] calldata amounts) external"
];
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address account) view returns (uint256)"
];

const MAX_BATCH_SIZE = 100; 

function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Perform a multi-transfer in chunks and record each batch and individual payment in the database.
 */
async function multiTransferInChunks({ chain, token, payments }) {
  const provider = getProvider(chain);
  const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  // 1. Identify the correct batch transfer contract address for chain
  let batchTransferAddress;
  if (chain === 'bsc') {
    batchTransferAddress = process.env.BSC_BATCH_TRANSFER_ADDRESS;
  } else if (chain === 'polygon') {
    batchTransferAddress = process.env.POLYGON_BATCH_TRANSFER_ADDRESS;
  } else {
    throw new Error(`Unsupported chain for batch: ${chain}`);
  }

  // 2. Prepare data for the transfer
  const tokenConfig = config.chains[chain].tokens[token];
  if (!tokenConfig) throw new Error(`Unsupported token: ${token} on chain: ${chain}`);

  const decimals = tokenConfig.decimals;
  const recipients = payments.map(p => p.wallet);
  const amounts = payments.map(p => ethers.utils.parseUnits(p.amount, decimals));

  // 3. Check the user's total balance
  const totalAmount = amounts.reduce((acc, val) => acc.add(val), ethers.BigNumber.from("0"));
  const tokenContract = new ethers.Contract(tokenConfig.address, ERC20_ABI, signer);
  
  // Get the balance of the contract
  const balance = await tokenContract.balanceOf(signer.address);
  if (balance.lt(totalAmount)) {
    throw new Error(`Insufficient token balance in hot wallet: need ${ethers.utils.formatUnits(totalAmount, decimals)} ${token}`);
  }

  // 4. Approve the batchTransfer contract to spend the user's tokens
  console.log(`Approving ${batchTransferAddress} to spend ${ethers.utils.formatUnits(totalAmount, decimals)} ${token}`);
  const approveTx = await tokenContract.approve(batchTransferAddress, totalAmount);
  await approveTx.wait();
  console.log(`Approval confirmed.`);

  // 5. Chunk the recipients & amounts if needed
  const recipientsChunks = chunkArray(recipients, MAX_BATCH_SIZE);
  const amountsChunks = chunkArray(amounts, MAX_BATCH_SIZE);

  // 6. For each chunk, call batchTransfer and record it
  const batchContract = new ethers.Contract(batchTransferAddress, BATCH_TRANSFER_ABI, signer);
  const txHashes = [];

  for (let i = 0; i < recipientsChunks.length; i++) {
    const rChunk = recipientsChunks[i];
    const aChunk = amountsChunks[i];

    console.log(`Sending batch #${i + 1}: ${rChunk.length} recipients`);
    try {
      const tx = await batchContract.batchTransfer(tokenConfig.address, rChunk, aChunk);
      console.log(`Batch TX hash: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log(`Batch #${i + 1} confirmed in block ${receipt.blockNumber}`);
      txHashes.push(tx.hash);

      // Record the batch transfer in the database
      await BatchTransfer.create({
        batchId: `${chain}-${token}-${i + 1}-${Date.now()}`, // Unique identifier
        chain,
        token,
        recipientsCount: rChunk.length,
        totalAmount: ethers.utils.formatUnits(aChunk.reduce((acc, val) => acc.add(val), ethers.BigNumber.from("0")), decimals),
        txHash: tx.hash,
        status: 'confirmed',
        error: null,
      });

      // Update individual payments with the batch transaction hash
      for (let j = 0; j < rChunk.length; j++) {
        const payment = payments.find(p => p.wallet === rChunk[j]); // Match by wallet
        if (payment) {
          await Payment.upsert({
            paymentId: payment.paymentId,
            chain,
            token,
            wallet: payment.wallet,
            amount: payment.amount,
            txHash: tx.hash,
            status: 'success',
            updatedAt: new Date(),
          });
        }
      }
    } catch (batchError) {
      console.error(`Batch #${i + 1} failed:`, batchError.message);

      // Update each payment in the failed batch
      for (let j = 0; j < rChunk.length; j++) {
        const payment = payments.find(p => p.wallet === rChunk[j]);
        if (payment) {
          await Payment.upsert({
            paymentId: payment.paymentId,
            chain,
            token,
            wallet: payment.wallet,
            amount: payment.amount,
            txHash: null,
            status: 'failed',
            error: batchError.message,
            updatedAt: new Date(),
          });
        }
      }

      // Record the failed batch transfer in the database
      await BatchTransfer.create({
        batchId: `${chain}-${token}-${i + 1}-${Date.now()}`, // Unique identifier
        chain,
        token,
        recipientsCount: rChunk.length,
        totalAmount: ethers.utils.formatUnits(aChunk.reduce((acc, val) => acc.add(val), ethers.BigNumber.from("0")), decimals),
        txHash: null,
        status: 'failed',
        error: batchError.message,
      });

      continue; // Continue processing other chunks
    }
  }

  return txHashes; // An array of all batch TX hashes
}

module.exports = { multiTransferInChunks };
