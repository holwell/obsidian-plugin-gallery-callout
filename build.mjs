import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { resolvePluginDir } from "./build/target.mjs";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const outFile = join(projectRoot, "main.js");
const outCss = join(projectRoot, "styles.css");
const vendorCssFiles = [join(projectRoot, "node_modules/lightgallery/css/lightgallery.css")];
const ownCssFile = join(projectRoot, "src/styles.css");

const argv = process.argv.slice(2);
const prod = argv.includes("production") || argv.includes("--production");
const wantsTarget = argv.some(
  (a) => a === "--target" || a.startsWith("--target="),
);
const explicitTarget = argv
  .find((a) => a.startsWith("--target="))
  ?.slice("--target=".length);

const { dir: pluginDir, source: dirSource } = resolvePluginDir();
const targetDir = wantsTarget
  ? explicitTarget && explicitTarget.trim() !== ""
    ? explicitTarget.replace(/\\/g, "/").replace(/\/+$/, "")
    : pluginDir
  : null;

const exe = existsSync(join(projectRoot, "node_modules/@esbuild/linux-x64/bin/esbuild"))
  ? join(projectRoot, "node_modules/@esbuild/linux-x64/bin/esbuild")
  : join(projectRoot, "node_modules/@esbuild/win32-x64/esbuild.exe");
if (!existsSync(exe)) {
  console.error(`未找到 esbuild 二进制：${exe}\n请先执行 npm install。`);
  process.exit(1);
}

if (targetDir && !existsSync(targetDir)) mkdirSync(targetDir, { recursive: true });

const banner = `/*
Gallery Callout — 自动生成的构建产物，请勿手改。
源码见 src/，设计见 ObsidianVault/Projects/obsidian-plugin-gallery-callout/设计.md。
*/
`;

const args = [
  join(projectRoot, "src/main.ts"),
  "--bundle",
  "--external:obsidian",
  "--format=cjs",
  "--target=es2021",
  "--log-level=info",
  "--tree-shaking=true",
  "--banner:js=" + banner,
  "--outfile=" + outFile,
];
if (!prod) args.push("--sourcemap=inline");

if (targetDir) {
  console.log(`[build] 交付到工作目录（来源：${dirSource}）：${targetDir}`);
} else {
  console.log("[build] 目标：项目目录（本地开发产物）");
}

const result = spawnSync(exe, args, { stdio: "inherit" });
const status = result.status ?? 1;
if (status !== 0) process.exit(status);

// 生成合并后的 styles.css：lightGallery 官方样式 + 插件自身样式
try {
  const chunks = [];
  for (const file of vendorCssFiles) {
    if (!existsSync(file)) {
      console.error(`未找到样式文件：${file}\n请先执行 npm install。`);
      process.exit(1);
    }
    chunks.push(`/* vendor: lightgallery */\n${readFileSync(file, "utf8").trim()}`);
  }
  if (existsSync(ownCssFile)) {
    chunks.push(`/* gallery-callout */\n${readFileSync(ownCssFile, "utf8").trim()}`);
  }
  writeFileSync(outCss, chunks.join("\n\n") + "\n", "utf8");
  console.log(`[build] 已生成样式：${outCss}`);
} catch (error) {
  console.error(
    `[build] 生成样式失败：${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}

if (targetDir) {
  try {
    mkdirSync(targetDir, { recursive: true });
    copyFileSync(outFile, join(targetDir, "main.js"));
    for (const extra of ["manifest.json", "styles.css"]) {
      const src = join(projectRoot, extra);
      if (existsSync(src)) copyFileSync(src, join(targetDir, extra));
    }
    console.log(`[build] 已写入工作目录：${targetDir}`);
  } catch (error) {
    console.error(
      `[build] 写入工作目录失败：${
        error instanceof Error ? error.message : String(error)
      }\n目标：${targetDir}`,
    );
    process.exit(1);
  }
}

reportDeployState(targetDir, outFile, targetDir ?? pluginDir);
process.exit(0);

function reportDeployState(builtInto, builtPath, deployDir) {
  const deployedPath = join(deployDir, "main.js");
  if (!existsSync(deployedPath)) {
    console.warn(`\n⚠️  工作目录里没有 main.js：${deployedPath}`);
    return;
  }
  if (!existsSync(builtPath)) return;
  const same =
    readFileSync(builtPath, "utf8") === readFileSync(deployedPath, "utf8");
  if (same) {
    console.log(
      builtInto
        ? `\n✅ 已交付到工作目录且内容一致：${deployedPath}`
        : `\n✅ 工作目录已是最新：${deployedPath}`,
    );
    return;
  }
  const built = statSync(builtPath);
  const deployed = statSync(deployedPath);
  console.warn(
    `\n⚠️  工作目录里的 main.js 与刚构建的不是同一份内容！\n    已构建：${built.size} 字节\n    运行中：${deployed.size} 字节\n    Obsidian 仍在运行旧代码 —— 请执行：npm run build-to-workdir`,
  );
}
