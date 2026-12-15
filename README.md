# Most visited articles (Wikimedia)

This web application was developed as part of an intensive workshop with Wikimedia RDC. It uses the Wikimedia APIs to show the most visited Wikipedia articles in a given country, and to compare the page views of articles over time.

## Main Features

-   **Top articles by country**: pick a country, a date and a platform to see the most viewed articles there.
-   **Top Africa**: the most viewed articles in every African country on a given day.
-   **Page Views**: compare the daily or monthly page views of several articles on a graph.
-   **Sharing and export**: copy a permanent link to your results, or export them to CSV or JSON.
-   **13 languages**: the interface is translated with i18next.

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (CI uses version 26).
-   [pnpm](https://pnpm.io/) 9. The project refuses `npm install`. Install it with `npm install -g pnpm@9`.
-   [Git](https://git-scm.com/).

### Installation

```bash
git clone https://github.com/kaliacad/mostvisitedarticle.git   # or your fork
cd mostvisitedarticle
git checkout develop   # the default branch
pnpm install           # installs the dependencies and the Git hooks
```

### Run the app

```bash
pnpm dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Scripts

| Command         | What it does                                                     |
| --------------- | ---------------------------------------------------------------- |
| `pnpm dev`      | Starts the development server on http://localhost:5173.          |
| `pnpm build`    | Builds the production app into `dist/`.                          |
| `pnpm preview`  | Serves the production build locally (run `pnpm build` first).    |
| `pnpm lint`     | Runs ESLint. It must pass with no warnings.                      |
| `pnpm format`   | Formats the files in `src/` with Prettier.                       |
| `pnpm test`     | Runs the unit and integration tests with Vitest.                 |
| `pnpm test:e2e` | Runs the end-to-end tests with Playwright (see [Tests](#tests)). |

## Usage

The navigation bar links to the three pages of the app. You can change the interface language from the language selector.

### Home

1. Choose a **Continent** and a **Country**. The app suggests your current country if your browser shares its location.
2. Choose a **Date** (yesterday by default) and a **Platform** (All Access, Desktop, Mobile App or Mobile Web).
3. Click **Submit**. The most viewed articles appear as cards, with their rank, views, editors, project and description.
4. Search the results, switch between the card and list views, and move through the pages.
5. Use **Export** to download the results as CSV or JSON, and **Permanent Link** to copy a link that opens the same results.

### Top Africa

Shows the most viewed articles for each African country on a given day, yesterday by default. Pick another date with the date picker. Countries are loaded a few at a time, and a progress line shows how many are done. If some countries can't be loaded, their names are listed.

### Page Views

1. Type an article title and pick it from the suggestions to add it to the list. Add as many articles as you want.
2. In the options panel, set the **Project** (for example `en.wikipedia.org`), the granularity (Daily or Monthly), the **Platform** and the **Agent** (user, spider or bot).
3. Choose a start and an end date. The graph shows the page views of each article.
4. Click **Copy link** to share the graph with the same settings.

## Tests

### Unit Tests

Unit tests use [Vitest](https://vitest.dev/). Run them with:

```bash
pnpm test
```

### End-to-end Tests

Smoke tests open the home page, Top Africa and Page Views in a real browser with [Playwright](https://playwright.dev/). The Wikimedia API responses are mocked with the small JSON files in `test/e2e/fixtures`, so the tests are fast and need no network.

1. Install the browser once: `pnpm exec playwright install chromium`.
2. Run the tests: `pnpm test:e2e`. This builds the app, serves it on port 5179 and runs the tests in `test/e2e/`.

Useful options:

-   `pnpm test:e2e --ui` opens Playwright's UI to watch and debug the tests.
-   `pnpm test:e2e --headed` shows the browser while the tests run.
-   `pnpm exec playwright show-report` opens the report of the last run.

## Contribution

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).
