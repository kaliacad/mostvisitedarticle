# Architecture

## Design tokens

Design values live in [`src/app/styles/tokens.css`](../src/app/styles/tokens.css).

-   Use the colour roles (`bg-muted`, `text-muted-foreground`), never a raw colour or an arbitrary value like `p-[13px]`.
-   Don't add `dark:` classes: the roles switch with the system theme.
-   If a value is missing, add a token to `tokens.css` in your pull request.
