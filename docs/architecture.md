# Architecture

Emi is one React app that runs in the browser and reads public APIs. It shows the most-read Wikipedia articles by country, for one day or across Africa, and an article's views over time. It has no server, database or accounts of its own.

## The parts

| Part                           | Job                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| Web app                        | Every screen and all the logic, built by Vite into static files                                  |
| Netlify                        | Serves the files, and answers every address with `index.html` so the app's router picks the page |
| Wikimedia Pageviews API        | The top articles per country and day, and an article's views over time                           |
| Wikipedia's APIs, per language | Article descriptions, images, editors, search suggestions, and the site's namespaces             |
| Wikimedia Commons API          | The featured photo behind every page, with its author and licence                                |
| BigDataCloud                   | Turns the browser's location into a country, to fill in the Home form                            |

## The pages

| Address                                                      | Page                                                                               |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `/` and `/permanent/<country>_<platform>_<date>_<continent>` | Home: a country's top articles for a day; the second address opens a shared result |
| `/top-africa`                                                | The top articles of every African country for a day                                |
| `/page-views`                                                | Chosen articles' views over time, as a graph                                       |
| Anything else                                                | Not found                                                                          |

## How the code is set up

```txt
src/
  app/                  main.jsx, the router, i18n/, styles/
  features/
    top-articles/       Home: the form, results, export, permanent link
    top-africa/
    page-views/
    not-found/
    shared/             what two features use, such as the article card
  shared/
    shadcn/             shadcn's components
  utils/                code that knows nothing about Wikipedia, such as dates and URLs
test/
  unit/  integration/  e2e/
```

A feature holds what it needs, each folder created only when needed:

```txt
features/top-africa/
  TopAfricaPage.jsx     the page the router shows
  components/           pieces only this feature draws
  hooks/                its hooks
  helpers/              its logic, such as toArticles.js
  wikimedia/            its API calls, such as fetchTopArticles.js
  utils/                generic helpers only it uses
```

Most code still sits in `components/`, `pages/`, `helpers/`, `api/` and `hooks/`, and moves into `features/` one feature at a time.

-   The design tokens are in `src/app/styles/tokens.css`. Colours carry the role names shadcn's components use, and dark mode follows the system by changing which colour each role points to.
-   The text of all 13 languages is in `src/i18n/locales/`, one file per language, grouped by feature.

## The tools

| Concern    | Tool                                                                          |
| ---------- | ----------------------------------------------------------------------------- |
| App        | React 19, Vite, React Router                                                  |
| Styling    | Tailwind 4, with the design tokens in `@theme` and Tailwind's colours removed |
| Components | shadcn on Radix, icons from lucide-react                                      |
| Text       | i18next                                                                       |
| Charts     | Chart.js                                                                      |
| Tests      | Vitest, and Playwright for whole pages                                        |
| Checks     | ESLint, Prettier                                                              |
| Packages   | pnpm                                                                          |
| Hosting    | Netlify                                                                       |
