# contributing

1. Fork this repo.
2. Run `npm run new -- --id=... --name=... --author=...`.
3. Edit `themes/<id>.json`.
4. Run `npm run validate`.
5. Open a PR with a screenshot of the theme in the app.

Keep the diff to one theme file. Do not edit `community-themes.json` by hand;
CI builds it. Do not add remote assets or executable content.

## behavior

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) (technical scope only, no politics, no harassment, stay neutral).
