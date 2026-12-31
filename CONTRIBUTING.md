# contributing

1. Fork this repo.
2. Run `npm run new -- --id=... --name=... --author=...`.
3. Edit `themes/<id>.json`.
4. Run `npm run validate`.
5. Open a PR with a screenshot of the theme in the app.

Keep the diff to one theme file. Do not edit `community-themes.json` by hand;
CI builds it. Do not add remote assets or executable content.

## ai-assisted contributions

no autonomous AI-agent contributions from new contributors. no vibecoded PRs. every change must be understood, tested and owned by the contributor personally; if you can't explain your code, don't send it.

AI-assisted contributions are welcome when you personally review, understand and test the result. disclose the assistance in every commit with an `Assisted-by: <tool or model>` trailer alongside your `Signed-off-by` trailer. do not send unreviewed generated code, and do not open a PR you cannot explain.

## behavior

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) (technical scope only, no politics, no harassment, stay neutral).
