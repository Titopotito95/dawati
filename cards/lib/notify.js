import { formatMoney } from "./money.js";

/**
 * Optional: a Telegram message to the owner for every new order.
 * Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to turn it on (see README). Never blocks an order.
 */
export async function notifyNewOrder({ no, agentName, productName, quantity, total }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const text = `🛒 طلب جديد #${no}\nالوكيل: ${agentName}\nالكرت: ${productName} × ${quantity}\nالمبلغ: ${formatMoney(total)}`;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // The order is already saved; a failed notification must not undo it.
  }
}
