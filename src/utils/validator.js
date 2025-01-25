const { ethers } = require('ethers');

exports.isValidAddress = (address) => {
  return ethers.utils.isAddress(address);
};
