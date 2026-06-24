const { 
  getTrendingPools, 
  getTopGainers, 
  getTopLosers,
  comparePools,
  formatPoolData 
} = require('../meteora');

// Trending command
async function handleTrending(bot, chatId) {
  try {
    bot.sendMessage(chatId, '🔥 Fetching trending pools...');
    
    const trending = await getTrendingPools(5);
    
    if (trending.length === 0) {
      return bot.sendMessage(chatId, '❌ No trending pools found.');
    }
    
    let message = '🔥 *Top 5 Trending DLMM Pools*\n_(Highest 24h Volume)_\n\n';
    
    trending.forEach((pool, index) => {
      const formatted = formatPoolData(pool);
      message += `${index + 1}. *${formatted.name}*\n`;
      message += `   📊 24h Vol: ${formatted.volume24h}\n`;
      message += `   💰 TVL: ${formatted.tvl}\n`;
      message += `   ${formatted.priceChangeEmoji} Change: ${formatted.priceChange}\n`;
      message += `   🔗 \`${formatted.address}\`\n\n`;
    });
    
    message += '_Updated: ' + new Date().toLocaleTimeString() + '_';
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /trending:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch trending pools.');
  }
}

// Gainers command
async function handleGainers(bot, chatId) {
  try {
    bot.sendMessage(chatId, '📈 Fetching top gainers...');
    
    const gainers = await getTopGainers(5);
    
    if (gainers.length === 0) {
      return bot.sendMessage(chatId, '❌ No gainers found.');
    }
    
    let message = '📈 *Top 5 Gainers (24h)*\n\n';
    
    gainers.forEach((pool, index) => {
      const formatted = formatPoolData(pool);
      message += `${index + 1}. *${formatted.name}*\n`;
      message += `   🚀 +${formatted.priceChange}\n`;
      message += `   📊 Volume: ${formatted.volume24h}\n`;
      message += `   💰 TVL: ${formatted.tvl}\n`;
      message += `   🔗 \`${formatted.address}\`\n\n`;
    });
    
    message += '_Updated: ' + new Date().toLocaleTimeString() + '_';
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /gainers:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch gainers.');
  }
}

// Losers command
async function handleLosers(bot, chatId) {
  try {
    bot.sendMessage(chatId, '📉 Fetching top losers...');
    
    const losers = await getTopLosers(5);
    
    if (losers.length === 0) {
      return bot.sendMessage(chatId, '❌ No losers found.');
    }
    
    let message = '📉 *Top 5 Losers (24h)*\n\n';
    
    losers.forEach((pool, index) => {
      const formatted = formatPoolData(pool);
      message += `${index + 1}. *${formatted.name}*\n`;
      message += `   📉 ${formatted.priceChange}\n`;
      message += `   📊 Volume: ${formatted.volume24h}\n`;
      message += `   💰 TVL: ${formatted.tvl}\n`;
      message += `   🔗 \`${formatted.address}\`\n\n`;
    });
    
    message += '_Updated: ' + new Date().toLocaleTimeString() + '_';
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /losers:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch losers.');
  }
}

// Compare command
async function handleCompare(bot, chatId, address1, address2) {
  try {
    bot.sendMessage(chatId, '⚖️ Comparing pools...');
    
    const result = await comparePools(address1, address2);
    
    if (!result) {
      return bot.sendMessage(chatId, '❌ Failed to compare pools. Check addresses.');
    }
    
    const p1 = formatPoolData(result.pool1);
    const p2 = formatPoolData(result.pool2);
    
    let message = '⚖️ *Pool Comparison*\n\n';
    
    message += `*Pool 1: ${p1.name}*\n`;
    message += `💰 TVL: ${p1.tvl}\n`;
    message += `📊 24h Vol: ${p1.volume24h}\n`;
    message += `📈 APR: ${p1.apr}\n`;
    message += `${p1.priceChangeEmoji} Change: ${p1.priceChange}\n\n`;
    
    message += `*vs*\n\n`;
    
    message += `*Pool 2: ${p2.name}*\n`;
    message += `💰 TVL: ${p2.tvl}\n`;
    message += `📊 24h Vol: ${p2.volume24h}\n`;
    message += `📈 APR: ${p2.apr}\n`;
    message += `${p2.priceChangeEmoji} Change: ${p2.priceChange}\n`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /compare:', error);
    bot.sendMessage(chatId, '❌ Failed to compare pools.');
  }
}

module.exports = {
  handleTrending,
  handleGainers,
  handleLosers,
  handleCompare
};
