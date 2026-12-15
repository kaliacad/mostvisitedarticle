/**
 * Seam: the colour values in src/app/styles/tokens.css, read as text.
 * Each role is resolved to its palette colour in both themes and checked against WCAG AA contrast.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const css = readFileSync(new URL('../../../../src/app/styles/tokens.css', import.meta.url), 'utf8');

const palette = Object.fromEntries(
    [...css.matchAll(/--([a-z]+(?:-\d+)?): oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\);/g)].map(([, name, l, c, h]) => [name, [l / 100, +c, +h]]),
);

const rolesIn = (block) =>
    Object.fromEntries([...block.matchAll(/--color-([a-z-]+): var\(--([a-z0-9-]+)\);/g)].map(([, role, step]) => [role, step]));

const roles = {
    light: rolesIn(css.slice(css.indexOf('@theme {'), css.indexOf('@media (prefers-color-scheme: dark)'))),
    dark: rolesIn(css.slice(css.indexOf('@media (prefers-color-scheme: dark)'))),
};

// OKLCH to linear sRGB with OKLab's published matrices, then WCAG relative luminance; out-of-gamut channels are clipped
const luminance = (theme, role) => {
    const step = roles[theme][role];
    if (!palette[step]) throw new Error(`No ${theme} palette colour for the ${role} role`);
    const [l, c, h] = palette[step];
    const a = c * Math.cos((h * Math.PI) / 180);
    const b = c * Math.sin((h * Math.PI) / 180);
    const lms = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map(
        (v) => v ** 3,
    );
    const rgb = [
        4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
        -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
        -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
    ].map((v) => Math.min(1, Math.max(0, v)));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};

const contrast = (theme, fg, bg) => {
    const [x, y] = [luminance(theme, fg), luminance(theme, bg)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
};

// Text needs 4.5:1; input borders and the focus ring need 3:1
const PAIRS = [
    ['foreground', 'background', 4.5],
    ['foreground', 'muted', 4.5],
    ['muted-foreground', 'background', 4.5],
    ['muted-foreground', 'muted', 4.5],
    ['card-foreground', 'card', 4.5],
    ['popover-foreground', 'popover', 4.5],
    ['primary', 'background', 4.5],
    ['primary', 'muted', 4.5],
    ['primary-foreground', 'primary', 4.5],
    ['secondary-foreground', 'secondary', 4.5],
    ['accent-foreground', 'accent', 4.5],
    ['destructive', 'background', 4.5],
    ['destructive', 'destructive-soft', 4.5],
    ['success', 'background', 4.5],
    ['success', 'success-soft', 4.5],
    ['warning', 'background', 4.5],
    ['warning', 'warning-soft', 4.5],
    ['input', 'background', 3],
    ['ring', 'background', 3],
];

describe.each(['light', 'dark'])('%s theme', (theme) => {
    // Each pair is a colour shown on a background somewhere in the app
    test.each(PAIRS)('%s on %s reaches %d:1', (fg, bg, min) => {
        expect(contrast(theme, fg, bg)).toBeGreaterThanOrEqual(min);
    });
});
