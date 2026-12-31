# Sharpy Bot starter

[Русский](README.ru.md) · [SDK documentation](https://github.com/Sharpy-Interactive/App.Sharpy.SDK/wiki)

Create your own repository with **Use this template** or **Fork**. Clone that repository to your computer. This is a Node.js TypeScript starter for the official, scoped Sharpy Bot connector, not a fully connected Twitch or Discord bot.

## Run locally

Requires Node.js 22+, npm and Git (for cloning). The [public SDK](https://www.npmjs.com/package/@sharpichka/sdk) is pinned to version `0.10.0` in the npm lockfile; no GitHub credentials or SDK source builds are required.

```sh
npm ci
npm test
npm run demo
```

The demo uses the actual `botSdk.connect()` (default import from `@sharpichka/sdk/bot`) SDK, calls assignments and presence against an in-memory fake transport, and prints a small result. It needs no credentials, makes no external network requests, and cannot send a chat message. Example output: one assignment, one reported presence, three mock requests.

## Integrate a real bot

1. Request an approved connector registration and dedicated connector credential in Sharpy. A GitHub fork or template does not grant API permission.
2. Keep the credential only in your trusted server environment. See `.env.example` for names; never commit the credential or share it in a browser. The example uses process environment variables; a shell/secure environment manager must load them.
3. With `SHARPY_BOT_ID` and `SHARPY_BOT_CREDENTIAL` provided to the process, run `npm run assignments`. It reads only the number of assigned channels and the suggested polling interval.
4. Implement your provider connection separately with an approved provider account and scopes. Call `publishPresence(bot, connectedChannels)` only with channels you are actually connected to. It checks the current assignment list before calling SDK presence; never report an assignment as connected solely because it exists.
5. The SDK's `bot.reportEvent(...)` is available for scoped implementation after authorization. This starter never automatically sends chat messages.

The browser and untrusted client scripts must not use this Node-only bot credential. Server-side SDK validation is not a substitute for provider permissions or Sharpy server authorization.

## Project structure

- `src/bot.ts`: typed SDK integration and offline mock
- `scripts/demo.mjs`: local demo
- `scripts/assignments.mjs`: explicit live, read-only assignments summary
- `tests/bot.test.mjs`: mock transport and assignment boundary tests
- `package-lock.json`: exact TypeScript and exact public npm SDK version and registry integrity

Update the SDK intentionally after reviewing the new release; pin an exact npm version and regenerate the lockfile. No npm publication, automatic deployment or live chat transmission is configured here.

## License

This starter is released under the [MIT License](LICENSE).
