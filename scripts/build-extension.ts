import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import JSZip from 'jszip';
import {
  DEFAULT_GITHUB_OWNER,
  DEFAULT_GITHUB_REPO,
  EV_LOGO_SVG,
  EXTENSION_FILES,
  EXTENSION_VERSION,
  GITHUB_RELEASE_ASSET_NAME,
  applyPatch,
  buildUpdateConfigJson,
  buildUpdaterBat,
  buildVersionJson,
} from '../src/extensionManifest.ts';

async function main(): Promise<void> {
  const repoEnv = process.env.GITHUB_REPOSITORY || '';
  const [envOwner, envRepo] = repoEnv.includes('/') ? repoEnv.split('/') : ['', ''];
  const owner = envOwner || DEFAULT_GITHUB_OWNER;
  const repo = envRepo || DEFAULT_GITHUB_REPO;

  const outDir = path.resolve('dist-extension');
  fs.mkdirSync(outDir, { recursive: true });

  const zip = new JSZip();
  let versionFromManifest = EXTENSION_VERSION;
  const versionJsonText = buildVersionJson(owner, repo);

  for (const entry of EXTENSION_FILES) {
    if (!entry.assetUrl) {
      let generated = '';
      if (entry.cleanName === 'ev-logo-v2.svg') generated = EV_LOGO_SVG;
      else if (entry.cleanName === 'update-config.json') generated = buildUpdateConfigJson(owner, repo);
      else if (entry.cleanName === 'version.json') generated = versionJsonText;
      else if (entry.cleanName === 'Update-E-Vedhika.bat') generated = buildUpdaterBat();
      zip.file(entry.cleanName, generated);
      continue;
    }

    const diskPath = path.resolve('public', entry.assetUrl.replace(/^\//, ''));
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Missing source asset: ${diskPath}`);
    }

    if (entry.kind === 'png') {
      zip.file(entry.cleanName, fs.readFileSync(diskPath));
      continue;
    }

    const raw = fs.readFileSync(diskPath, 'utf8');
    const resolved = entry.patched ? applyPatch(entry.cleanName, raw) : raw;

    if (entry.kind === 'js') {
      new vm.Script(resolved, { filename: entry.cleanName });
    }

    if (entry.cleanName === 'manifest.json') {
      const parsed = JSON.parse(resolved) as { version?: string };
      if (parsed.version) versionFromManifest = parsed.version;
    }

    zip.file(entry.cleanName, resolved);
  }

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const zipOutPath = path.join(outDir, GITHUB_RELEASE_ASSET_NAME);
  const versionOutPath = path.join(outDir, 'version.json');
  fs.writeFileSync(zipOutPath, zipBuffer);
  fs.writeFileSync(versionOutPath, versionJsonText, 'utf8');

  const tag = `v${versionFromManifest}`;
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      `version=${versionFromManifest}\ntag=${tag}\nasset=${GITHUB_RELEASE_ASSET_NAME}\n`,
      'utf8'
    );
  }

  console.log(
    `Built ${GITHUB_RELEASE_ASSET_NAME} (${zipBuffer.byteLength} bytes) for ${owner}/${repo} [${tag}] with ${EXTENSION_FILES.length} files.`
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
