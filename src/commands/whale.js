const { 
  addWhaleWallet, 
  getWhaleWallets,
  removeWhaleWallet 
} = require('../database');

// Add whale wallet
async function handleAddWhale(bot, chatId, walletAddress, label) {
  try {
    const whaleId = addWhaleWallet(walletAddress, label);
    
    if (!whaleId) {
      return bot.sendMessage(chatId, '❌ This wallet is already in your whale list.');
    }
    
    let message = '🐋 *Whale Wallet Added!*\n\n';
    message += `*ID:* #${whaleId}\n`;
    message += `*Wallet:* \`${walletAddress}\`\n`;
    message += `*Label:* ${label || 'Unlabeled'}\n\n`;
    message += `_You'll be notified of their transactions!_`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /addwhale:', error);
    bot.sendMessage(chatId, '❌ Failed to add whale wallet.');
  }
}

// List whale wallets
async function handleWhales(bot, chatId) {
  try {
    const whales = getWhaleWallets();
    
    if (whales.length === 0) {
      return bot.sendMessage(chatId, '📭 No whale wallets tracked.\n\nUse: /addwhale <address> <label>');
    }
    
    let message = '🐋 *Tracked Whale Wallets*\n\n';
    
    whales.forEach(whale => {
      message += `*#${whale.id}* - ${whale.label || 'Unlabeled'}\n`;
      message += `   \`${whale.wallet_address}\`\n`;
      message += `   📅 Added: ${new Date(whale.added_at).toLocaleDateString()}\n\n`;
    });
    
    message += `_Total tracked: ${whales.length}_\n\n`;
    message += `Remove with: /rmwhale <id>`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /whales:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch whale wallets.');
  }
}

// Remove whale wallet
async function handleRemoveWhale(bot, chatId, whaleId) {
  try {
    const result = removeWhaleWallet(whaleId);
    
    if (result.changes > 0) {
      bot.sendMessage(chatId, `✅ Whale #${whaleId} removed from tracking.`);
    } else {
      bot.sendMessage(chatId, `❌ Whale #${whaleId} not found.`);
    }
    
  } catch (error) {
    console.error('Error in /rmwhale:', error);
    bot.sendMessage(chatId, '❌ Failed to remove whale wallet.');
  }
}

module.exports = {
  handleAddWhale,
  handleWhales,
  handleRemoveWhale
};
