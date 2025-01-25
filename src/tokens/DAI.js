const Token = require('./Token');

const DAI_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)"
];

class DAI extends Token {
  constructor(address, wallet) {
    super('DAI', address, DAI_ABI, wallet);
  }
}

module.exports = { DAI, DAI_ABI };
