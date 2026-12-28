import assert from 'node:assert/strict';
import test from 'node:test';
import { sharpy } from '@sharpichka/sdk/bot';
import { assignmentSummary, publishPresence, runDemo } from '../dist/bot.js';

test('safe default demo uses real SDK assignments and presence against local mock only', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('external network forbidden'); };
  try {
    assert.deepEqual(await runDemo(), { assignments: 1, presence: 1, routes: ['assignments','assignments','presence'] });
  } finally { globalThis.fetch = original; }
});

test('out-of-assignment channels are refused before presence write', async () => {
  let writes = 0;
  const bot = sharpy.bot.connect({
    botId: 'demo-bot', credential: 'sharpybot_' + '0'.repeat(64),
    fetch: async (_url, init) => {
      if (init?.method !== 'GET') writes += 1;
      return Response.json({ botId: 'demo-bot', pollAfterMs: 30000, channels: [] });
    },
  });
  await assert.rejects(publishPresence(bot, ['another_channel']), /unassigned_channel/);
  assert.equal(writes, 0);
});

test('assignment response is summarized without exposing private channel configuration', async () => {
  const bot = sharpy.bot.connect({
    botId: 'demo-bot', credential: 'sharpybot_' + '0'.repeat(64),
    fetch: async () => Response.json({
      botId: 'demo-bot', pollAfterMs: 30000,
      channels: [{ channel: 'demo_channel', config: { commandPrefix: '!', minRepetitions: 2, customResponse: 'test response' } }],
    }),
  });
  assert.deepEqual(await assignmentSummary(bot), { count: 1, pollAfterMs: 30000 });
});
