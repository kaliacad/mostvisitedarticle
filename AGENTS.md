# How to work in this code

The app's parts, pages, folders and tools are in [docs/architecture.md](docs/architecture.md).

## Where code goes

Put code in the feature it serves, in `src/features/<feature>/`, even while the feature's older code sits in the old folders.

A piece moves up only once two users need it:

| Used by                                  | Goes in                                                               |
| ---------------------------------------- | --------------------------------------------------------------------- |
| One feature                              | Its own `components/`, `hooks/`, `helpers/`, `wikimedia/` or `utils/` |
| Two features                             | `src/features/shared/`, with the same folders inside                  |
| The whole app, with no Wikipedia meaning | `src/utils/`                                                          |

## Imports and files

-   A feature never imports another feature. `features/shared/` and `src/utils/` never import a feature.
-   One job per file, and the file is named after its export: `ArticleCard.jsx` exports `ArticleCard`.
-   No `index.js` or barrel files: import from the file itself.

## Text

No text is written in a component. Add an English key under your feature's key in `src/i18n/locales/en.json`, such as `topAfrica`, and read it with `t()`. The other languages fall back to English until translated.

## Look and components

-   Look in [shadcn](https://ui.shadcn.com/docs/components) before writing any UI. Use the components in `src/shared/shadcn/` as shadcn writes them, one export per file, and never wrap them. Adjust one use with `className`. Change a component only when a design needs it, and say so in the pull request: `pnpm shadcn:add <name> --overwrite` would erase the change. Add a missing component with `pnpm shadcn:add <name>`.
-   Style only with the design tokens' classes, such as `bg-muted` and `text-muted-foreground`. No raw colour, no arbitrary value such as `p-[13px]`, and no `dark:` class. A missing value becomes a new token.

## Tests

-   `test/` mirrors `src/`: `src/features/top-africa/helpers/toArticles.js` is tested in `test/unit/features/top-africa/helpers/toArticles.test.js`.
-   `unit/` tests single functions, `integration/` a feature's parts together, and `e2e/` whole pages in a browser.
-   Each file starts with a comment naming what it tests and what it leaves out. Each test's name says the behaviour it protects.
-   No test calls a real API. End-to-end tests are answered by `test/e2e/mockApi.js`, from `test/e2e/fixtures/`.

## Comments

A comment says only what the code can't.
