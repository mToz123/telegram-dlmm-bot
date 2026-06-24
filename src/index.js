require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { 
  getOrCreateUser, 
  createAlert, 
  getUserAlerts, 
  deleteAlert 
} = require('./database');
const { 
  getAllPools, 
  getPoolInfo, 
  getTokenPrice, 
  searchPools,
  formatPoolData
} = require('./meteora');

// Import command handlers
const { handleTrending, handleGainers, handleLosers, handleCompare } = require('./commands/analytics');
const { handleQuote, handleSlippage, handleSwap } = require('./commands/trading');
const { handlePortfolio, handlePnL } = require('./commands/portfolio');
const { handleAddWhale, handleWhales, handleRemoveWhale } = require('./commands/whale');
const { handleSnipe, handleMySnipes, handleAutoSnipe } = require('./commands/sniper');

const TOKEN = process.env.BOT_TOKEN;

if (!TOKEN) {
  console.error('❌ BOT_TOKEN not found in .env file!');
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });

console.log('🚀 Meteora DLMM Bot v2.0 started...');
console.log('✅ All features loaded!');

// Start command
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const user = getOrCreateUser(msg.from.id, msg.from.username, msg.from.first_name);
  
  const welcomeMessage = `
👋 *Welcome to Meteora DLMM Bot v2.0!*

Your all-in-one DLMM trading assistant with advanced features!

*📋 Core Commands:*
/pools - Top 10 pools by TVL
/search <token> - Find pools
/stats <pool> - Pool details
/price <token> - Token price

*📊 Analytics:*
/trending - Top 5 trending pools
/gainers - Top 5 gainers (24h)
/losers - Top 5 losers (24h)
/compare <pool1> <pool2> - Compare pools

*💹 Trading:*
/quote <in> <out> <amount> - Swap quote
/slippage <percent> - Set slippage
/swap - Execute swap (coming soon)

*💼 Portfolio:*
/portfolio - Your open positions
/pnl - Profit & loss summary

*🎯 Sniper:*
/snipe <token> <sol> - Queue snipe
/mysnipes - Pending snipes
/autosnipe - Toggle auto-snipe

*🐋 Whale Tracking:*
/addwhale <address> <label> - Track whale
/whales - View tracked whales
/rmwhale <id> - Remove whale

*🔔 Alerts:*
/alert <token> <price> <above|below> - Price alert
/myalerts - Your alerts
/delalert <id> - Delete alert

*Powered by Meteora DLMM + Meridian* 🌊
  `.trim();
  
  bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
});

// Help command
bot.onText(/\/help/, (msg) => {
  bot.sendMessage(msg.chat.id, 'Use /start to see all available commands.', { parse_mode: 'Markdown' });
});

// ===== CORE COMMANDS =====

// Pools command
bot.onText(/\/pools/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    bot.sendMessage(chatId, '⏳ Fetching top DLMM pools...');
    
    const pools = await getAllPools();
    const topPools = pools.sort((a, b) => (b.liquidity || 0) - (a.liquidity || 0)).slice(0, 10);
    
    if (topPools.length === 0) {
      return bot.sendMessage(chatId, '❌ No pools found.');
    }
    
    let message = '🏆 *Top 10 DLMM Pools by TVL*\n\n';
    
    topPools.forEach((pool, index) => {
      const formatted = formatPoolData(pool);
      message += `${index + 1}. *${formatted.name}*\n`;
      message += `   💰 TVL: ${formatted.tvl}\n`;
      message += `   📊 24h Vol: ${formatted.volume24h}\n`;
      message += `   📈 APR: ${formatted.apr}\n`;
      message += `   ${formatted.priceChangeEmoji} ${formatted.priceChange}\n\n`;
    });
    
    message += '_Updated: ' + new Date().toLocaleTimeString() + '_';
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /pools:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch pools. Try again later.');
  }
});

// Search command
bot.onText(/\/search (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const query = match[1];
  
  try {
    bot.sendMessage(chatId, `🔍 Searching for "${query}"...`);
    
    const results = await searchPools(query);
    
    if (results.length === 0) {
      return bot.sendMessage(chatId, '❌ No pools found for that search.');
    }
    
    const topResults = results.slice(0, 5);
    
    let message = `🔎 *Search Results for "${query}"*\n\n`;
    
    topResults.forEach((pool, index) => {
      const formatted = formatPoolData(pool);
      message += `${index + 1}. *${formatted.name}*\n`;
      message += `   💰 TVL: ${formatted.tvl}\n`;
      message += `   📊 24h Vol: ${formatted.volume24h}\n`;
      message += `   📈 APR: ${formatted.apr}\n\n`;
    });
    
    if (results.length > 5) {
      message += `_... and ${results.length - 5} more results_\n`;
    }
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /search:', error);
    bot.sendMessage(chatId, '❌ Search failed. Try again later.');
  }
});

// Stats command
bot.onText(/\/stats (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const poolAddress = match[1].trim();
  
  try {
    bot.sendMessage(chatId, '⏳ Fetching pool stats...');
    
    const pool = await getPoolInfo(poolAddress);
    const formatted = formatPoolData(pool);
    
    let message = `📊 *Pool Statistics*\n\n`;
    message += `*Name:* ${formatted.name}\n\n`;
    message += `💰 *TVL:* ${formatted.tvl}\n`;
    message += `📊 *24h Volume:* ${formatted.volume24h}\n`;
    message += `💵 *24h Fees:* ${formatted.fees24h}\n`;
    message += `📈 *APR:* ${formatted.apr}\n`;
    message += `${formatted.priceChangeEmoji} *24h Change:* ${formatted.priceChange}\n\n`;
    message += `🔗 \`${formatted.address}\``;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /stats:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch pool stats. Check the address and try again.');
  }
});

// Price command
bot.onText(/\/price (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const tokenAddress = match[1].trim();
  
  try {
    bot.sendMessage(chatId, '⏳ Fetching price...');
    
    const price = await getTokenPrice(tokenAddress);
    
    if (!price) {
      return bot.sendMessage(chatId, '❌ Price not found for that token.');
    }
    
    let message = `💵 *Token Price*\n\n`;
    message += `*Price:* $${price.toFixed(6)}\n`;
    message += `\n_Updated: ${new Date().toLocaleTimeString()}_`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /price:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch price. Try again later.');
  }
});

// ===== ANALYTICS COMMANDS =====
bot.onText(/\/trending/, (msg) => handleTrending(bot, msg.chat.id));
bot.onText(/\/gainers/, (msg) => handleGainers(bot, msg.chat.id));
bot.onText(/\/losers/, (msg) => handleLosers(bot, msg.chat.id));
bot.onText(/\/compare (.+) (.+)/, (msg, match) => handleCompare(bot, msg.chat.id, match[1].trim(), match[2].trim()));

// ===== TRADING COMMANDS =====
bot.onText(/\/quote (.+) (.+) (.+)/, (msg, match) => handleQuote(bot, msg.chat.id, match[1].trim(), match[2].trim(), parseFloat(match[3])));
bot.onText(/\/slippage (.+)/, (msg, match) => handleSlippage(bot, msg.chat.id, msg.from.id, parseFloat(match[1])));
bot.onText(/\/swap/, (msg) => handleSwap(bot, msg.chat.id));

// ===== PORTFOLIO COMMANDS =====
bot.onText(/\/portfolio/, (msg) => handlePortfolio(bot, msg.chat.id, msg.from.id));
bot.onText(/\/pnl/, (msg) => handlePnL(bot, msg.chat.id, msg.from.id));

// ===== WHALE TRACKING COMMANDS =====
bot.onText(/\/addwhale (.+) (.+)/, (msg, match) => handleAddWhale(bot, msg.chat.id, match[1].trim(), match[2].trim()));
bot.onText(/\/whales/, (msg) => handleWhales(bot, msg.chat.id));
bot.onText(/\/rmwhale (.+)/, (msg, match) => handleRemoveWhale(bot, msg.chat.id, parseInt(match[1])));

// ===== SNIPER COMMANDS =====
bot.onText(/\/snipe (.+) (.+)/, (msg, match) => handleSnipe(bot, msg.chat.id, msg.from.id, match[1].trim(), parseFloat(match[2])));
bot.onText(/\/mysnipes/, (msg) => handleMySnipes(bot, msg.chat.id, msg.from.id));
bot.onText(/\/autosnipe/, (msg) => handleAutoSnipe(bot, msg.chat.id, msg.from.id));

// ===== ALERT COMMANDS =====

// Alert command
bot.onText(/\/alert (.+) (.+) (above|below)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const tokenAddress = match[1].trim();
  const targetPrice = parseFloat(match[2]);
  const condition = match[3];
  
  if (isNaN(targetPrice)) {
    return bot.sendMessage(chatId, '❌ Invalid price. Use: /alert <token> <price> <above|below>');
  }
  
  try {
    getOrCreateUser(msg.from.id, msg.from.username, msg.from.first_name);
    
    const alertId = createAlert(msg.from.id, 'price', {
      tokenAddress,
      targetValue: targetPrice,
      condition
    });
    
    let message = `✅ *Alert Created!*\n\n`;
    message += `🔔 Alert #${alertId}\n`;
    message += `📍 Token: \`${tokenAddress.slice(0, 8)}...\`\n`;
    message += `💵 Target: $${targetPrice}\n`;
    message += `📊 Condition: ${condition}\n\n`;
    message += `You'll be notified when the price goes ${condition} $${targetPrice}`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /alert:', error);
    bot.sendMessage(chatId, '❌ Failed to create alert. Try again.');
  }
});

// My alerts command
bot.onText(/\/myalerts/, async (msg) => {
  const chatId = msg.chat.id;
  
  try {
    const alerts = getUserAlerts(msg.from.id);
    
    if (alerts.length === 0) {
      return bot.sendMessage(chatId, '📭 You have no active alerts.\n\nCreate one with: /alert <token> <price> <above|below>');
    }
    
    let message = `🔔 *Your Active Alerts*\n\n`;
    
    alerts.forEach(alert => {
      message += `*Alert #${alert.id}*\n`;
      message += `📍 Type: ${alert.alert_type}\n`;
      if (alert.token_address) message += `🪙 Token: \`${alert.token_address.slice(0, 8)}...\`\n`;
      if (alert.target_value) message += `💵 Target: $${alert.target_value}\n`;
      if (alert.condition) message += `📊 Condition: ${alert.condition}\n`;
      message += `📅 Created: ${new Date(alert.created_at).toLocaleDateString()}\n\n`;
    });
    
    message += `_Delete with: /delalert <id>_`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /myalerts:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch alerts.');
  }
});

// Delete alert command
bot.onText(/\/delalert (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const alertId = parseInt(match[1]);
  
  if (isNaN(alertId)) {
    return bot.sendMessage(chatId, '❌ Invalid alert ID. Use: /delalert <id>');
  }
  
  try {
    const result = deleteAlert(alertId, msg.from.id);
    
    if (result.changes > 0) {
      bot.sendMessage(chatId, `✅ Alert #${alertId} deleted successfully.`);
    } else {
      bot.sendMessage(chatId, `❌ Alert #${alertId} not found or doesn't belong to you.`);
    }
    
  } catch (error) {
    console.error('Error in /delalert:', error);
    bot.sendMessage(chatId, '❌ Failed to delete alert.');
  }
});

// Error handling
bot.on('polling_error', (error) => {
  console.error('Polling error:', error.message);
});

// Load scheduler after bot is ready
require('./scheduler');

console.log('✅ Bot ready to receive commands!');

module.exports = bot;
