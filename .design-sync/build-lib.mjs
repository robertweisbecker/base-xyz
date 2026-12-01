// Builds the public components as a library for design-sync. The app has no
// library build; this one lives here so the app's own build stays untouched.
// Output: .design-sync/.cache/pkg/{package.json,index.mjs,style.css,types/}.
// Run from the repo root: node .design-sync/build-lib.mjs
import { execFileSync } from "node:child_process";
import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { unplugin as stylex } from "@stylexjs/unplugin";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const PKG = join(ROOT, ".design-sync/.cache/pkg");
const DIST = join(PKG, "dist");
const GEN = join(ROOT, ".design-sync/.cache/gen");
rmSync(PKG, { recursive: true, force: true });
mkdirSync(GEN, { recursive: true });
mkdirSync(PKG, { recursive: true });

// components.json lists what is synced; only those modules are bundled.
const { synced, support } = JSON.parse(
	readFileSync(join(ROOT, ".design-sync/components.json"), "utf8"),
);
const index = readFileSync(join(SRC, "components/index.ts"), "utf8");
const exportsOf = [...index.matchAll(/export \{([^}]*)\} from "(\.[^"]+)"/g)].flatMap(
	([, names, from]) => {
		const keep = names
			.split(",")
			.map((n) => n.trim())
			.filter((n) => {
				const name = n.replace(/^type /, "");
				return [...synced, ...support].some((c) =>
					n.startsWith("type ") ? name === `${c}Props` : name === c,
				);
			});
		return keep.some((n) => !n.startsWith("type ")) ? [{ from: from.slice(2), keep }] : [];
	},
);
const publicIndex = (base) =>
	exportsOf
		.map((e) => `export { ${e.keep.join(", ")} } from "${base}components/${e.from}";`)
		.join("\n") + `\nexport { ThemeProvider, useTheme } from "${base}theme/index";\n`;
const dirs = new Set(exportsOf.map((e) => e.from.split("/")[0]));

// Story files are a second entry, so the stylesheet also holds the StyleX
// atoms their previews use. Their JavaScript is not shipped.
const stories = globSync("components/**/*.stories.tsx", { cwd: SRC })
	.filter((f) => dirs.has(f.split("/")[1]))
	.sort();
writeFileSync(
	join(GEN, "stories.ts"),
	stories.map((f, i) => `export * as s${i} from "@/${f.replace(/\.tsx$/, "")}";`).join("\n"),
);
// Library mode inlines every asset, so the @font-face file stays out of this
// stylesheet; config.json ships it through extraFonts.
writeFileSync(
	join(GEN, "index.css"),
	readFileSync(join(SRC, "styles/index.css"), "utf8")
		.replace(/^@import "\.\/fonts\.css";$/m, "")
		.replaceAll('@import "./', '@import "../../../src/styles/'),
);
// Each component goes through `exported`, which is what makes `ref` work on React 18.
const components = exportsOf.flatMap((e) => e.keep.filter((n) => !n.startsWith("type ")));
writeFileSync(
	join(GEN, "index.ts"),
	[
		'import "./index.css";',
		'import { exported } from "../../react18/jsx-runtime.js";',
		...exportsOf.map((e) => {
			const names = e.keep.filter((n) => !n.startsWith("type "));
			return `import { ${names.map((n) => `${n} as ${n}_`).join(", ")} } from "@/components/${e.from}";`;
		}),
		'import { ThemeProvider as ThemeProvider_ } from "@/theme/index";',
		'export { useTheme } from "@/theme/index";',
		...[...components, "ThemeProvider"].map((n) => `export const ${n} = exported(${n}_);`),
	].join("\n"),
);

await build({
	root: ROOT,
	configFile: false,
	publicDir: false,
	logLevel: "warn",
	resolve: {
		alias: { "@": SRC, "design-sync-react18": join(ROOT, ".design-sync/react18") },
	},
	plugins: [
		stylex.vite({ aliases: { "@/*": "/ROOT/src/*" }, useCSSLayers: { before: ["reset"] } }),
		{
			// React 18 has no `<Context value>`; `<Context.Provider value>` is the same on both.
			name: "context-provider",
			enforce: "pre",
			transform: (code, id) =>
				id.startsWith(SRC) && /<\w+Context value=/.test(code)
					? code
							.replace(/<(\w+Context) value=/g, "<$1.Provider value=")
							.replace(/<\/(\w+Context)>/g, "</$1.Provider>")
					: undefined,
		},
		react({ jsxImportSource: "design-sync-react18" }),
	],
	define: { "process.env.NODE_ENV": '"production"' },
	build: {
		outDir: DIST,
		cssCodeSplit: false,
		minify: false,
		cssMinify: false,
		assetsInlineLimit: 0,
		lib: {
			entry: { index: join(GEN, "index.ts"), stories: join(GEN, "stories.ts") },
			formats: ["es"],
			cssFileName: "style",
		},
		rolldownOptions: {
			// CommonJS: rolldown would leave its require("react"); the converter bundles it.
			external: [
				/^use-sync-external-store/,
				/^react($|\/)/,
				/^react-dom($|\/)/,
				/^@storybook\//,
				/^storybook($|\/)/,
			],
		},
	},
});

writeFileSync(
	join(GEN, "tsconfig.json"),
	JSON.stringify({
		extends: "../../../tsconfig.app.json",
		compilerOptions: { paths: { "@/*": ["../../../src/*"] } },
		include: ["../../../src/vite-env.d.ts"],
		files: ["../../../src/components/index.ts", "../../../src/theme/index.ts"],
	}),
);
execFileSync(
	process.execPath,
	[
		join(ROOT, "node_modules/typescript/bin/tsc"),
		"-p",
		join(GEN, "tsconfig.json"),
		"--noEmit",
		"false",
		"--emitDeclarationOnly",
		"--declaration",
		"--incremental",
		"false",
		"--allowImportingTsExtensions",
		"false",
		"--outDir",
		join(PKG, "types"),
		"--rootDir",
		SRC,
	],
	{ stdio: "inherit", cwd: ROOT },
);
// `@/x` only resolves through this repo's tsconfig; make it relative.
for (const f of globSync("**/*.d.ts", { cwd: join(PKG, "types") })) {
	const file = join(PKG, "types", f);
	const up = relative(dirname(file), join(PKG, "types")) || ".";
	const rel = up.startsWith(".") ? up : `./${up}`;
	writeFileSync(file, readFileSync(file, "utf8").replace(/(["'])@\//g, `$1${rel}/`));
}
writeFileSync(join(PKG, "types/index.d.ts"), publicIndex("./"));
writeFileSync(
	join(PKG, "package.json"),
	JSON.stringify(
		{
			name: "base-xyz",
			version: "0.0.0",
			type: "module",
			module: "dist/index.js",
			types: "types/index.d.ts",
		},
		null,
		2,
	),
);

// The readable token layer goes last and unlayered, so it wins over the
// compiled copy of the same values.
writeFileSync(
	join(PKG, "style.css"),
	[join(DIST, "style.css"), join(ROOT, ".design-sync/.cache/tokens/tokens.css")]
		.map((f) => readFileSync(f, "utf8"))
		// defineVars' own rule; its hashed class would be listed as a theme.
		.map((css) =>
			css
				.replace(/:root, \.x[0-9a-z]+ \{[^{}]*--color-white: [^{}]*\}/g, "")
				.replace(/:root, \.x[0-9a-z]+ \{/g, ":root, [data-mode], [data-theme] {"),
		)
		.join("\n"),
);
