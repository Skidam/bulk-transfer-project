const { ethers } = require('ethers');
const { getProvider } = require('./blockchainService');
const { createTokenInstance } = require('./tokenFactory');
const config = require('../config/config');

// additional attempts for transient errors
const MAX_RETRIES = 1;
const RETRY_DELAY_MS = 3000;

/**
 * Entry point for sending multiple payments with retry logic.
 * Each payment is validated and then processed in a loop.
 */
async function sendBulkPayments(payments) {
  const results = [];

  for (const payment of payments) {
    try {
      // Validating basic parameters (chain, token, etc.).
      validatePaymentParams(payment);

      // Performing the payment with transient errors retries for 
      const txHash = await sendPaymentWithLimitedRetry(payment);
      results.push({ ...payment, status: 'success', txHash });
    } catch (error) {
      console.error(`[${payment.paymentId}] Payment ultimately failed: ${error.message}`);
      results.push({ ...payment, status: 'failed', error: error.message });
    }
  }

  return results;
}

/**
 * Perform a payment with up to MAX_RETRIES for transient errors.
 * Immediately stop if it's a known fatal error.
 */

async function sendPaymentWithLimitedRetry(payment) {
  let attempt = 0;
  let lastError;

  while (attempt < MAX_RETRIES) {
    attempt++;
    try {
      return await sendPaymentSingleAttempt(payment);
    } catch (error) {
      lastError = error;
      console.error(`[${payment.paymentId}] Attempt ${attempt} failed: ${error.message}`);

      // If error is fatal, don't bother retrying
      if (isFatalError(error)) {
        console.error(`[${payment.paymentId}] Fatal error encountered, no further retries.`);
        break;
      }

      // If not fatal, and we still have retries left, pause and retry
      if (attempt < MAX_RETRIES) {
        console.log(`[${payment.paymentId}] Retrying in ${RETRY_DELAY_MS / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }

  throw new Error(
    `Payment ${payment.paymentId} failed after ${attempt} attempt(s): ${lastError?.message}`
  );
}

/**
 * Actually sends the payment (one attempt).
 * Throws an error if any critical step fails.
 */
async function sendPaymentSingleAttempt({ paymentId, chain, token, wallet, amount }) {
  // Get chain provider
  const provider = getProvider(chain);
  const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  const tokenConfig = config.chains[chain].tokens[token];
  const decimals = tokenConfig.decimals;
  const bigAmount = ethers.utils.parseUnits(amount, decimals);

  const tokenContract = createTokenInstance(chain, token, signer);

  console.log(`[${paymentId}] Sending ${amount} ${token} on ${chain} to ${wallet}...`);
  const tx = await tokenContract.transfer(wallet, bigAmount);
  console.log(`[${paymentId}] TX hash: ${tx.hash}`);

  const receipt = await tx.wait();
  console.log(`[${paymentId}] Confirmed in block ${receipt.blockNumber}`);

  return receipt.transactionHash;
}

/**
 * Validate essential parameters before we sending a payment.
 *  throw an error if something is obviously wrong (unsupported chain, etc.).
 */

function validatePaymentParams({ paymentId, chain, token, wallet, amount }) {
  // 1. Check chain existence
  if (!config.chains[chain]) {
    throw new Error(`Unsupported chain: ${chain}`);
  }

  // 2. Check token existence
  if (!config.chains[chain].tokens[token]) {
    throw new Error(`Unsupported token: ${token} on chain: ${chain}`);
  }

  // 3. Basic checks for addresses and amounts
  if (!wallet || !ethers.utils.isAddress(wallet)) {
    throw new Error(`Invalid wallet address: ${wallet}`);
  }
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    throw new Error(`Invalid amount: ${amount}`);
  }

}

/**
 
 * We do this by inspecting the error message for known fatal conditions,if an error is "fatal" (no point in retrying).
 */

function isFatalError(error) {
  // If Ethers provides an error.code, we can use that:
  if (error.code) {
    switch (error.code) {
      case 'INSUFFICIENT_FUNDS':
        return true; // definitely not fixable by retry
      case 'INVALID_ARGUMENT':
        return true;
      case 'NETWORK_ERROR':
        return false;
      case 'CALL_EXCEPTION':

        return true;

        default:
        break;
    }
  }

  // Fall back to message-based checks if no recognized code
  const msg = (error.message || '').toLowerCase();
  const fatalPatterns = [
    'unsupported chain',
    'unsupported token',
    'invalid wallet address',
    'invalid amount',
    'insufficient',
    'nonce has already been used',
    'does not have enough balance'
  ];

  return fatalPatterns.some(pattern => msg.includes(pattern));
}


module.exports = { sendBulkPayments };

