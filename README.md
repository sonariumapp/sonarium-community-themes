# sonarium-community-themes

Community theme submissions for [Sonarium](https://github.com/sonariumapp/sonarium).

Accepted themes are promoted into
[sonarium-themes](https://github.com/sonariumapp/sonarium-themes), which is the
registry the Android app reads. This repo is the submission and checking layer,
not a second live registry.

## create a theme

```sh
npm run new -- --id=my-theme --name="My Theme" --author=your-name
```

That copies `template/theme.json` to `themes/<id>.json`. Edit the light `vars`
and dark `dark` blocks, then:

```sh
npm run validate
```

## rules

- full coverage: every shell token must exist in both `vars` and `dark`
- readable: body, muted, primary and accent label pairs meet WCAG AA 4.5:1;
  seekbar fill/track meets 3:1
- no blur or backdrop-filter; surfaces stay opaque, only `overlay` may use alpha
- filename is the theme id: lowercase letters, digits and dashes
- no remote assets, no scripts, no tracking

## how it reaches the app

1. a theme is submitted here and passes CI;
2. the maintainer imports it with `sonarium-themes/scripts/import-community.mjs`;
3. `sonarium-themes` rebuilds `v2/themes.json`;
4. the app fetches `sonariumapp/sonarium-themes`.

Community themes are curated, not auto-published.
