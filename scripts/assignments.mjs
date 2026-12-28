import { sharpy } from '@sharpichka/sdk/bot';
import { assignmentSummary } from '../dist/bot.js';

const botId = process.env.SHARPY_BOT_ID;
const credential = process.env.SHARPY_BOT_CREDENTIAL;
if (!botId || !credential) {
  console.error('Set SHARPY_BOT_ID and SHARPY_BOT_CREDENTIAL in the server environment.');
  process.exitCode = 1;
} else {
  try {
    const bot = sharpy.bot.connect({ botId, credential });
    // This command only requests the assignments summary. It never sets
    // presence, connects to a chat service or sends a chat message.
    console.log(await assignmentSummary(bot));
  } catch {
    console.error('Assignments failed. Check bot registration, connector grant and network.');
    process.exitCode = 1;
  }
}
