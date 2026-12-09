# RAUFZEN branding layer

Everything about the bot's identity lives in `brand.json`:

```json
{
  "botName": "RAUFZEN MD BOT",
  "ownerName": "RAUFZEN",
  "ownerNumber": "919103902586",
  "website": "https://raufzen.github.io"
}
```

- `brand/apply.js` — writes the branding into the app config (owner number,
  name, watermark, links).
- `brand/deploy.sh` — pulls the latest code, applies branding and starts the bot.

Change `brand.json`, then run:

```bash
node brand/apply.js
```

MIT licensed — see the `LICENSE` file in the repository root.
