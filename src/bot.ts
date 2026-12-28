import { sharpy } from '@sharpichka/sdk/bot';

type BotClient = ReturnType<typeof sharpy.bot.connect>;

/** Only your own, independently confirmed provider connections may be reported.
 * Call this from your provider adapter after it establishes/terminates sessions.
 */
export async function publishPresence(bot: BotClient, connectedChannels: readonly string[]): Promise<number> {
  const assignments = await bot.getAssignments();
  const allowed = new Set(assignments.channels.map(item => item.channel));
  const channels = [...new Set(connectedChannels)];
  if (channels.some(channel => !allowed.has(channel))) {
    throw new Error('unassigned_channel');
  }
  return bot.updatePresence(channels);
}

export async function assignmentSummary(bot: BotClient): Promise<{ count: number; pollAfterMs: number }> {
  const value = await bot.getAssignments();
  return { count: value.channels.length, pollAfterMs: value.pollAfterMs };
}

/** A local fake transport: no external request is possible in the default demo. */
export async function runDemo(): Promise<{ assignments: number; presence: number; routes: string[] }> {
  const routes: string[] = [];
  const mockFetch: typeof fetch = async (input, init) => {
    const route = new URL(String(input)).pathname.split('/').pop();
    routes.push(String(route));
    if (route === 'assignments' && init?.method === 'GET') {
      return Response.json({
        botId: 'demo-bot',
        pollAfterMs: 30000,
        channels: [{ channel: 'demo_channel', config: { commandPrefix: '!', minRepetitions: 2 } }],
      });
    }
    if (route === 'presence' && init?.method === 'POST' && typeof init.body === 'string') {
      const expected = JSON.stringify({ channels: ['demo_channel'] });
      if (init.body !== expected) throw new Error('unexpected_demo_presence');
      return Response.json({ ok: true, channels: 1 });
    }
    throw new Error('unexpected_demo_request');
  };
  const bot = sharpy.bot.connect({
    botId: 'demo-bot',
    credential: 'sharpybot_' + '0'.repeat(64), // deliberately fake; only the mock receives it
    fetch: mockFetch,
  });
  const summary = await assignmentSummary(bot);
  const presence = await publishPresence(bot, ['demo_channel']);
  return { assignments: summary.count, presence, routes };
}
