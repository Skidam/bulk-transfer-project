const Token = require('./Token');

const USDT_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)"
];

class USDT extends Token {
  constructor(address, wallet) {
    super('USDT', address, USDT_ABI, wallet);
  }
}

module.exports = { USDT, USDT_ABI };
