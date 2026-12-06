# FLAG//FRENZY

A neon-soaked, mobile-first flag flashcard game. Pick a mode, set the round length, and see how well you know the world.

## Play locally

The game is plain HTML, CSS, and JavaScript modules. From the project directory, start any static file server, for example:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Opening `index.html` directly may prevent JavaScript modules from loading because of browser file-origin restrictions.

## Modes

- **Casual Guess:** think of a country, reveal the answer, then mark whether you knew it.
- **Pick the Country:** identify a country from its flag and four names.
- **Pick the Flag:** match a country name to one of four flags.

Rounds can contain 10, 20, 50, or all 195 countries. Questions do not repeat within a round. Scores live only for the current round; there is no sign-in or server.

## Flag assets

Flag SVGs are bundled locally under `assets/flags/` so the game does not depend on a flag image host. The included set is from [`lipis/flag-icons`](https://github.com/lipis/flag-icons), pinned to v7.6.0. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for its license notice.

Country names are derived from the browser's built-in English `Intl.DisplayNames` data for the 195 ISO codes in `src/countries.js`. Worldometer's [Flags of the World](https://www.worldometers.info/geography/flags-of-the-world/) page is a reference for name and coverage review.

## Publish to GitHub Pages

1. Push this repository to GitHub.
2. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
3. Push to the `main` branch. The workflow in `.github/workflows/deploy.yml` publishes the static repository contents.

The deploy workflow adds the commit SHA as a query-string version to the CSS, JavaScript entry point, and its module imports. This gives every deployment fresh asset URLs so mobile browsers do not keep using cached code after a release.

All in-repository asset URLs are relative, so the game works from either a user site or a project site URL.
