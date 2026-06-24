const { 
  createSnipeTarget, 
  getPendingSnipes,
  toggleAutoSnipe,
  getOrCreateUser 
} = require('../database');

// Snipe command - Queue token for auto-buy
async function handleSnipe(bot, chatId, telegramId, tokenAddress, amountSol) {
  try {
    if (amountSol < 0.01 || amountSol > 10) {
      return bot.sendMessage(chatId, '❌ Snipe amount must be between 0.01 and 10 SOL');
    }
    
    getOrCreateUser(telegramId);
    const snipeId = createSnipeTarget(telegramId, tokenAddress, amountSol, 1.0);
    
    let message = '🎯 *Snipe Target Created!*\n\n';
    message += `*Snipe #${snipeId}*\n`;
    message += `📍 Token: \`${tokenAddress}\`\n`;
    message += `💰 Amount: ${amountSol} SOL\n`;
    message += `📊 Max Slippage: 1.0%\n`;
    message += `⏳ Status: Pending\n\n`;
    message += `_Bot will auto-execute when pool is detected!_\n\n`;
    message += `Use /mysnipes to view all pending snipes`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /snipe:', error);
    bot.sendMessage(chatId, '❌ Failed to create snipe target.');
  }
}

// My snipes command
async function handleMySnipes(bot, chatId, telegramId) {
  try {
    const snipes = getPendingSnipes(telegramId);
    
    if (snipes.length === 0) {
      return bot.sendMessage(chatId, '📭 No pending snipes.\n\nUse: /snipe <token> <amount_sol>');
    }
    
    let message = '🎯 *Your Pending Snipes*\n\n';
    
    snipes.forEach(snipe => {
      message += `*Snipe #${snipe.id}*\n`;
      message += `📍 Token: \`${snipe.token_address}\`\n`;
      message += `💰 Amount: ${snipe.amount_sol} SOL\n`;
      message += `📊 Max Slippage: ${snipe.max_slippage}%\n`;
      message += `📅 Created: ${new Date(snipe.created_at).toLocaleDateString()}\n\n`;
    });
    
    message += `_Total pending: ${snipes.length}_`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /mysnipes:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch snipes.');
  }
}

// Auto-snipe toggle
async function handleAutoSnipe(bot, chatId, telegramId) {
  try {
    getOrCreateUser(telegramId);
    const enabled = toggleAutoSnipe(telegramId);
    
    const status = enabled ? '✅ ENABLED' : '❌ DISABLED';
    const icon = enabled ? '🟢' : '🔴';
    
    let message = `${icon} *Auto-Snipe ${status}*\n\n`;
    
    if (enabled) {
      message += `Bot will automatically execute pending snipes when:\n`;
      message += `• New pool is detected\n`;
      message += `• Pool has sufficient liquidity\n`;
      message += `• Token matches your snipe list\n\n`;
      message += `_Stay connected to receive notifications!_`;
    } else {
      message += `Auto-snipe is now disabled.\n`;
      message += `Your pending snipes are saved.\n\n`;
      message += `Use /autosnipe again to re-enable.`;
    }
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /autosnipe:', error);
    bot.sendMessage(chatId, '❌ Failed to toggle auto-snipe.');
  }
}

module.exports = {
  handleSnipe,
  handleMySnipes,
  handleAutoSnipe
};
