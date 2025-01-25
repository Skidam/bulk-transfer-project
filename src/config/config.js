require('dotenv').config();

const config = {
  chains: {
    bsc: {
      rpcUrl: process.env.BSC_RPC_URL,
      chainId: 56,
      tokens: {
        USDT: {
          address: process.env.BSC_USDT_ADDRESS,
          decimals: 18,
          abi: require('../tokens/USDT').USDT_ABI
        }
      }
    },
    polygon: {
      rpcUrl: process.env.POLYGON_RPC_URL,
      chainId: 137,
      tokens: {
        USDT: {
          address: process.env.POLYGON_USDT_ADDRESS,
          decimals: 6,
          abi: require('../tokens/USDT').USDT_ABI
        },
        DAI: {
          address: process.env.POLYGON_DAI_ADDRESS,
          decimals: 18,
          abi: require('../tokens/DAI').DAI_ABI
        }
      }
    }
  }
};

module.exports = config;
