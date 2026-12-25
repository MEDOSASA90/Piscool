import tailwind from "bun-plugin-tailwind";
const result = await Bun.build({
  entrypoints: ["./src/main.tsx"],
  outdir: "./dist/assets",
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [tailwind],
});
if (!result.success) { for (const log of result.logs) console.error(log); process.exit(1); }
for (const o of result.outputs) console.log(o.path, o.size);
