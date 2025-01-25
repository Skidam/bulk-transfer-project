const config = require('../config/config');
const { USDT } = require('../tokens/USDT');
const { DAI } = require('../tokens/DAI');

exports.createTokenInstance = (chain, tokenName, wallet) => {
  const chainConfig = config.chains[chain];
  if (!chainConfig) throw new Error(`Unsupported chain: ${chain}`);

  const tokenConfig = chainConfig.tokens[tokenName];
  if (!tokenConfig) throw new Error(`Unsupported token: ${tokenName} on chain: ${chain}`);

  // Decide which class to instantiate
  switch (tokenName.toUpperCase()) {
    case 'USDT':
      return new USDT(tokenConfig.address, wallet);
    case 'DAI':
      return new DAI(tokenConfig.address, wallet);
    default:
      throw new Error(`Token class for ${tokenName} not implemented.`);
  }
};
