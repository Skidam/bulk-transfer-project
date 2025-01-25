const { ethers } = require('ethers');

class Token {
  constructor(name, address, abi, wallet) {
    this.name = name;
    this.address = address;
    this.contract = new ethers.Contract(address, abi, wallet);
  }

  async transfer(to, amount) {
    // ERC-20 style transfer
    return this.contract.transfer(to, amount);
  }
}

module.exports = Token;
