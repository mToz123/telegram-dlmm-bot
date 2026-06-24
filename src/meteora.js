const axios = require('axios');
const { Connection, PublicKey } = require('@solana/web3.js');

const METEORA_API = 'https://dlmm-api.meteora.ag';
const JUPITER_PRICE_API = 'https://price.jup.ag/v6';
const JUPITER_QUOTE_API = 'https://quote-api.jup.ag/v6';
const SOLANA_RPC = process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com';

const connection = new Connection(SOLANA_RPC, 'confirmed');

/**
 * Get all DLMM pools from Meteora API
 */
async function getAllPools() {
  try {
    const response = await axios.get(`${METEORA_API}/pair/all`);
    return response.data;
  } catch (error) {
    console.error('Error fetching pools:', error.message);
    throw error;
  }
}

/**
 * Get specific pool info
 */
async function getPoolInfo(poolAddress) {
  try {
    const response = await axios.get(`${METEORA_API}/pair/${poolAddress}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching pool info:', error.message);
    throw error;
  }
}

/**
 * Get token price from Jupiter
 */
async function getTokenPrice(tokenAddress) {
  try {
    const response = await axios.get(`${JUPITER_PRICE_API}/price?ids=${tokenAddress}`);
    return response.data.data[tokenAddress]?.price || null;
  } catch (error) {
    console.error('Error fetching token price:', error.message);
    return null;
  }
}

/**
 * Get multiple token prices
 */
async function getTokenPrices(tokenAddresses) {
  try {
    const ids = tokenAddresses.join(',');
    const response = await axios.get(`${JUPITER_PRICE_API}/price?ids=${ids}`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching token prices:', error.message);
    return {};
  }
}

/**
 * Get swap quote from Jupiter
 */
async function getSwapQuote(inputMint, outputMint, amount, slippageBps = 50) {
  try {
    const response = await axios.get(`${JUPITER_QUOTE_API}/quote`, {
      params: {
        inputMint,
        outputMint,
        amount,
        slippageBps
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching swap quote:', error.message);
    return null;
  }
}

/**
 * Search pools by token symbol or address
 */
async function searchPools(query) {
  try {
    const allPools = await getAllPools();
    const lowerQuery = query.toLowerCase();
    
    return allPools.filter(pool => {
      const nameMatch = pool.name?.toLowerCase().includes(lowerQuery);
      const mintXMatch = pool.mint_x?.toLowerCase() === lowerQuery;
      const mintYMatch = pool.mint_y?.toLowerCase() === lowerQuery;
      
      return nameMatch || mintXMatch || mintYMatch;
    });
  } catch (error) {
    console.error('Error searching pools:', error.message);
    return [];
  }
}

/**
 * Get trending pools (highest volume change 24h)
 */
async function getTrendingPools(limit = 5) {
  try {
    const pools = await getAllPools();
    
    return pools
      .filter(p => p.trade_volume_24h && p.trade_volume_24h > 0)
      .sort((a, b) => {
        const volumeA = a.trade_volume_24h || 0;
        const volumeB = b.trade_volume_24h || 0;
        return volumeB - volumeA;
      })
      .slice(0, limit);
  } catch (error) {
    console.error('Error fetching trending pools:', error.message);
    return [];
  }
}

/**
 * Get top gainers (by price change 24h)
 */
async function getTopGainers(limit = 5) {
  try {
    const pools = await getAllPools();
    
    return pools
      .filter(p => p.price_change_24h && p.price_change_24h > 0)
      .sort((a, b) => (b.price_change_24h || 0) - (a.price_change_24h || 0))
      .slice(0, limit);
  } catch (error) {
    console.error('Error fetching top gainers:', error.message);
    return [];
  }
}

/**
 * Get top losers (by price change 24h)
 */
async function getTopLosers(limit = 5) {
  try {
    const pools = await getAllPools();
    
    return pools
      .filter(p => p.price_change_24h && p.price_change_24h < 0)
      .sort((a, b) => (a.price_change_24h || 0) - (b.price_change_24h || 0))
      .slice(0, limit);
  } catch (error) {
    console.error('Error fetching top losers:', error.message);
    return [];
  }
}

/**
 * Compare two pools
 */
async function comparePools(address1, address2) {
  try {
    const [pool1, pool2] = await Promise.all([
      getPoolInfo(address1),
      getPoolInfo(address2)
    ]);
    
    return { pool1, pool2 };
  } catch (error) {
    console.error('Error comparing pools:', error.message);
    return null;
  }
}

/**
 * Format pool data for display
 */
function formatPoolData(pool) {
  const tvl = pool.liquidity || 0;
  const volume24h = pool.trade_volume_24h || 0;
  const fees24h = pool.fees_24h || 0;
  const apr = pool.apr || 0;
  const priceChange = pool.price_change_24h || 0;
  
  return {
    name: pool.name || 'Unknown Pool',
    address: pool.address,
    tvl: formatCurrency(tvl),
    volume24h: formatCurrency(volume24h),
    fees24h: formatCurrency(fees24h),
    apr: apr.toFixed(2) + '%',
    priceChange: priceChange.toFixed(2) + '%',
    priceChangeEmoji: priceChange >= 0 ? '📈' : '📉',
    tokenX: pool.mint_x,
    tokenY: pool.mint_y,
    currentPrice: pool.current_price || 0
  };
}

/**
 * Format currency
 */
function formatCurrency(amount) {
  if (amount >= 1e9) return '$' + (amount / 1e9).toFixed(2) + 'B';
  if (amount >= 1e6) return '$' + (amount / 1e6).toFixed(2) + 'M';
  if (amount >= 1e3) return '$' + (amount / 1e3).toFixed(2) + 'K';
  return '$' + amount.toFixed(2);
}

/**
 * Format number with commas
 */
function formatNumber(num) {
  return num.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

/**
 * Format percentage
 */
function formatPercent(num) {
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
}

module.exports = {
  getAllPools,
  getPoolInfo,
  getTokenPrice,
  getTokenPrices,
  getSwapQuote,
  searchPools,
  getTrendingPools,
  getTopGainers,
  getTopLosers,
  comparePools,
  formatPoolData,
  formatCurrency,
  formatNumber,
  formatPercent,
  connection
};
