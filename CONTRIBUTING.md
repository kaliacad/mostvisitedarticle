# Contributing

Thanks for helping improve Most visited articles! This guide covers the workflow. See the [README](README.md) for what the project does and for setup details.

## Before you write code

Read [docs/architecture.md](docs/architecture.md) and [AGENTS.md](AGENTS.md).

## Contributing a design

Designs are made in the [Etalemi-Mingi Figma file](https://www.figma.com/design/HJIEn8MWdxGsTt9wYOGedL/Etalemi-Mingi). Its Foundations page holds the design tokens of `src/app/styles/tokens.css`, under the same names.

1. Ask for edit access to the file on your Phabricator task.
2. Design in your own section on the "In progress" page, named after your task, such as `T123456 · Country filter`. Don't edit the Foundations page or the variables.
3. Use only the file's variables and styles: the colour roles, never a palette colour or a raw value. Start from [shadcn's components](https://ui.shadcn.com/docs/components), and show your screens in light and dark (the dark version uses the `Color · Dark` variables).
4. Link your section on the task. Once your design is approved, a maintainer moves it to the "Approved" page and locks it.

The code is the source of truth: a new or changed token goes into `tokens.css` first, and the Figma file is then updated to match.

## 1. Fork, clone and branch from `develop`

`develop` is the default branch, so work from it, never from `main`.

```bash
git clone https://github.com/<your-username>/mostvisitedarticle   # your fork
cd mostvisitedarticle
git checkout develop
git checkout -b fix/short-description   # a branch for your contribution
```

## 2. Install and run with pnpm

The repo uses [pnpm](https://pnpm.io/), and `npm install` is refused.

```bash
pnpm install   # also installs the Git hooks
pnpm dev       # http://localhost:5173
pnpm lint      # must pass with no warnings
pnpm check:boundaries   # the import rules in AGENTS.md
pnpm build     # must succeed
```

CI runs `pnpm lint`, `pnpm check:boundaries` and `pnpm build` on every pull request.

## 3. Commit (Git hooks)

[Husky](https://typicode.github.io/husky/) runs two hooks:

- **pre-commit**: [lint-staged](https://github.com/lint-staged/lint-staged) runs ESLint and Prettier on staged files in `src/` and fixes them.
- **commit-msg**: [commitlint](https://commitlint.js.org/) checks that your message follows [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat: add a country filter
fix: encode article titles in URLs
docs: add contributing guide
```

If a hook rejects your commit, fix what it reports and commit again.

## 4. Open a pull request

1. Push your branch to your fork.
2. Open the pull request against **`develop`** on [kaliacad/mostvisitedarticle](https://github.com/kaliacad/mostvisitedarticle).
3. Link the Phabricator task you worked on (for example `T123456`). Tasks are tagged [Etalemi-Mingi](https://phabricator.wikimedia.org/tag/etalemi-mingi/).
4. Fill in the pull request template.

## Need help?

- To ask about a task, comment on its [Phabricator task](https://phabricator.wikimedia.org/tag/etalemi-mingi/).
- To report a bug or ask a question about the code, open a [GitHub issue](https://github.com/kaliacad/mostvisitedarticle/issues).
