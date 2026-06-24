const { getSwapQuote, formatNumber, formatCurrency } = require('../meteora');
const { getOrCreateUser, setUserSlippage } = require('../database');

// Quote command
async function handleQuote(bot, chatId, inputMint, outputMint, amount) {
  try {
    bot.sendMessage(chatId, '💱 Getting swap quote...');
    
    const amountLamports = Math.floor(amount * 1e9); // Convert to lamports
    const quote = await getSwapQuote(inputMint, outputMint, amountLamports);
    
    if (!quote) {
      return bot.sendMessage(chatId, '❌ Failed to get quote. Check token addresses.');
    }
    
    const inAmount = quote.inAmount / 1e9;
    const outAmount = quote.outAmount / 1e9;
    const priceImpact = quote.priceImpactPct || 0;
    
    let message = '💱 *Swap Quote*\n\n';
    message += `📤 *Input:* ${formatNumber(inAmount)}\n`;
    message += `📥 *Output:* ${formatNumber(outAmount)}\n`;
    message += `📊 *Price Impact:* ${priceImpact.toFixed(2)}%\n`;
    message += `⛽ *Est. Fee:* ~0.00025 SOL\n\n`;
    message += `_Quote valid for ~30 seconds_\n\n`;
    message += `Use /swap to execute`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /quote:', error);
    bot.sendMessage(chatId, '❌ Failed to get quote.');
  }
}

// Slippage command
async function handleSlippage(bot, chatId, telegramId, slippagePercent) {
  try {
    if (slippagePercent < 0.1 || slippagePercent > 50) {
      return bot.sendMessage(chatId, '❌ Slippage must be between 0.1% and 50%');
    }
    
    getOrCreateUser(telegramId);
    setUserSlippage(telegramId, slippagePercent);
    
    bot.sendMessage(chatId, `✅ Slippage set to ${slippagePercent}%`);
    
  } catch (error) {
    console.error('Error in /slippage:', error);
    bot.sendMessage(chatId, '❌ Failed to set slippage.');
  }
}

// Swap command (requires wallet - placeholder)
async function handleSwap(bot, chatId) {
  const message = `
⚠️ *Swap Feature Coming Soon!*

To enable swaps, you need to:
1. Connect your Solana wallet
2. Approve transactions via bot

Use /quote to preview swaps for now.

_Stay tuned for updates!_ 🚀
  `.trim();
  
  bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
}

module.exports = {
  handleQuote,
  handleSlippage,
  handleSwap
};
