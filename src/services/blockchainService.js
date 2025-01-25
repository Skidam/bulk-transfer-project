const { ethers } = require('ethers');
const config = require('../config/config');

exports.getProvider = (chain) => {
  const chainConfig = config.chains[chain];
  if (!chainConfig) throw new Error(`Unsupported chain: ${chain}`);
  return new ethers.providers.JsonRpcProvider(chainConfig.rpcUrl);
};
