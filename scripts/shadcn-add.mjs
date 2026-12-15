// Adds shadcn components to src/shared/shadcn/, written the way shadcn's own CLI writes JavaScript,
// then split into one export per file. Usage: pnpm shadcn:add <component>... [--overwrite]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { transformWithEsbuild } from 'vite';

const REGISTRY = 'https://ui.shadcn.com/r/styles/new-york-v4';
const OUT = 'src/shared/shadcn';

const args = process.argv.slice(2);
const overwrite = args.includes('--overwrite');
const requested = args.filter((arg) => !arg.startsWith('--'));
if (requested.length === 0) {
    console.error('Usage: pnpm shadcn:add <component>... [--overwrite]');
    process.exit(1);
}

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const uses = (code, name) => new RegExp(`(?<![\\w$.])${name.replace('$', '\\$')}(?![\\w$])`).test(code);

// Fetch the requested components, and the shadcn components they need that aren't here yet
const registry = {};
const queue = [...requested];
while (queue.length) {
    const name = queue.shift();
    if (registry[name]) continue;
    if (!requested.includes(name) && existsSync(join(OUT, name))) continue;
    if (requested.includes(name) && existsSync(join(OUT, name)) && !overwrite) {
        console.log(`${name} is already in ${OUT}; pass --overwrite to replace it`);
        continue;
    }
    const response = await fetch(`${REGISTRY}/${name}.json`);
    if (!response.ok) throw new Error(`shadcn has no component named ${name}`);
    registry[name] = await response.json();
    // Hooks, blocks and themes are laid out differently, so only UI components are handled
    if (registry[name].type !== 'registry:ui') throw new Error(`${name} is a ${registry[name].type}, which this script doesn't add`);
    queue.push(...(registry[name].registryDependencies ?? []));
}
const components = Object.keys(registry);
if (components.length === 0) process.exit(0);

// Read each component into its imports, its top-level declarations and its exports
const fileOf = {};
const parsed = {};
for (const component of components) {
    const source = registry[component].files[0].content.replace(/^["']use client["'];?\s*/m, '');
    const { code } = await transformWithEsbuild(source, `${component}.tsx`, { loader: 'tsx', jsx: 'preserve' });

    const statements = [];
    for (const line of code.split('\n')) {
        if (/^(import|export|function|const|let|var|class|async function)\b/.test(line)) statements.push([line]);
        else if (statements.length) statements[statements.length - 1].push(line);
    }
    const imports = [];
    const decls = {};
    let exported = [];
    for (const statement of statements) {
        const text = statement.join('\n').trimEnd();
        if (text.startsWith('import')) imports.push(text);
        else if (text.startsWith('export')) {
            const list = text.match(/export\s*\{([\s\S]*?)\}/);
            if (!list) throw new Error(`Unexpected export in ${component}: ${text.slice(0, 80)}`);
            exported = list[1]
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean);
        } else {
            decls[text.match(/^(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z0-9_$]+)/)[1]] = text;
        }
    }
    // A private value used by several exports, such as a React context, must stay one value, so it gets its own file
    const shared = Object.keys(decls).filter((d) => !exported.includes(d) && exported.filter((e) => uses(decls[e], d)).length > 1);
    exported.push(...shared);
    for (const name of exported) fileOf[name] = { component, file: kebab(name) };
    parsed[component] = { imports, decls, exported };
}

// Write one file per export, with only the imports it uses
for (const component of components) {
    const { imports, decls, exported } = parsed[component];
    const dir = join(OUT, component);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });

    for (const name of exported) {
        const privates = Object.keys(decls).filter((d) => !exported.includes(d) && d !== name && uses(decls[name], d));
        const body = [...privates.map((p) => decls[p]), 'export ' + decls[name]].join('\n\n');

        const out = [];
        for (const statement of imports) {
            const from = statement.match(/from\s+["']([^"']+)["']/)[1];
            const namespace = statement.match(/import\s+\*\s+as\s+(\w+)/);
            if (namespace) {
                if (uses(body, namespace[1])) out.push(statement);
                continue;
            }
            const named = statement.match(/\{([\s\S]*?)\}/);
            const specs = named
                ? named[1]
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean)
                : [];
            const used = specs.filter((spec) => uses(body, spec.split(/\s+as\s+/).pop()));
            if (used.length === 0) continue;
            if (from === '@/lib/utils' || from === 'cn') {
                out.push(`import { ${used.join(', ')} } from '../utils/cn';`);
            } else if (from.startsWith('@/registry/new-york-v4/ui/')) {
                for (const spec of used) {
                    const target = fileOf[spec] ?? { component: from.split('/').pop(), file: kebab(spec) };
                    out.push(`import { ${spec} } from '../${target.component}/${target.file}';`);
                }
            } else {
                out.push(`import { ${used.join(', ')} } from '${from}';`);
            }
        }
        for (const other of exported) {
            if (other !== name && !privates.includes(other) && uses(body, other)) out.push(`import { ${other} } from './${kebab(other)}';`);
        }

        // Packages first, then cn, then other components, then this component's own files
        const rank = (line) => (/from '\.\.\/utils/.test(line) ? 1 : /from '\.\.\//.test(line) ? 2 : /from '\.\//.test(line) ? 3 : 0);
        out.sort((a, b) => rank(a) - rank(b));
        const text = (out.length ? out.join('\n') + '\n\n' : '') + body + '\n';
        writeFileSync(join(dir, `${kebab(name)}.${/<[A-Za-z>]/.test(body) ? 'jsx' : 'js'}`), text);
    }
    console.log(`Added ${component}`);
}

// Install the packages they need that aren't installed yet ("cn" is the registry's name for ../utils/cn)
const { dependencies = {}, devDependencies = {} } = JSON.parse(readFileSync('package.json', 'utf8'));
const missing = [...new Set(components.flatMap((c) => registry[c].dependencies ?? []))].filter(
    (dep) => dep !== 'cn' && !dependencies[dep.replace(/(.)@.*$/, '$1')] && !devDependencies[dep.replace(/(.)@.*$/, '$1')],
);
if (missing.length) execFileSync('pnpm', ['add', ...missing], { stdio: 'inherit' });

execFileSync('pnpm', ['exec', 'prettier', '--write', ...components.map((c) => `${OUT}/${c}`)], { stdio: 'ignore' });
