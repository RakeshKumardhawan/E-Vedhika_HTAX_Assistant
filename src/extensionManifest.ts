export interface ExtensionFileEntry {
  id: string;
  cleanName: string;
  assetUrl: string | null;
  kind: 'js' | 'html' | 'css' | 'json' | 'csv' | 'txt' | 'png' | 'svg' | 'bat';
  patched: boolean;
  summary?: string;
  functionsChanged?: string[];
}

export const EXTENSION_VERSION = '1.16.63';
export const GITHUB_RELEASE_ASSET_NAME = 'E-Vedhika_HTAX_Assistant.zip';
export const DEFAULT_GITHUB_OWNER = 'RakeshKumardhawan';
export const DEFAULT_GITHUB_REPO = 'E-Vedhika_HTAX_Assistant';

export function sanitizeGitHubSlug(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9._-]/g, '').replace(/\.+$/, '');
}

export function buildUpdateConfigJson(owner: string, repo: string): string {
  const cleanOwner = sanitizeGitHubSlug(owner) || DEFAULT_GITHUB_OWNER;
  const cleanRepo = sanitizeGitHubSlug(repo) || DEFAULT_GITHUB_REPO;
  return JSON.stringify(
    {
      owner: cleanOwner,
      repo: cleanRepo,
      assetName: GITHUB_RELEASE_ASSET_NAME,
      branch: 'main',
    },
    null,
    2
  ) + '\n';
}

export function buildVersionJson(owner: string, repo: string): string {
  const cleanOwner = sanitizeGitHubSlug(owner) || DEFAULT_GITHUB_OWNER;
  const cleanRepo = sanitizeGitHubSlug(repo) || DEFAULT_GITHUB_REPO;
  return JSON.stringify(
    {
      version: EXTENSION_VERSION,
      notes: 'Fixed GitHub repo trailing-dot bug in default config, background update checker, and Update-E-Vedhika.bat so in-extension update alerts and 1-click Windows updater always reach RakeshKumardhawan/E-Vedhika_HTAX_Assistant releases.',
      releaseUrl: `https://github.com/${cleanOwner}/${cleanRepo}/releases/latest`,
      zipUrl: `https://github.com/${cleanOwner}/${cleanRepo}/releases/latest/download/${GITHUB_RELEASE_ASSET_NAME}`,
    },
    null,
    2
  ) + '\n';
}

export function buildUpdaterBat(): string {
  return [
    '@echo off',
    'setlocal EnableExtensions',
    'title E-Vedhika HTAX Assistant - GitHub Updater',
    'echo.',
    'echo ======================================================',
    'echo   E-Vedhika HTAX Assistant - GitHub Auto Updater',
    'echo ======================================================',
    'echo.',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command ^',
    '  "$ErrorActionPreference = \'Stop\'; ^',
    '   [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; ^',
    '   $dir = (Get-Location).Path; ^',
    '   $cfgPath = Join-Path $dir \'update-config.json\'; ^',
    '   if (-not (Test-Path $cfgPath)) { throw \'update-config.json not found in this folder.\' } ^',
    '   $cfg = Get-Content $cfgPath -Raw | ConvertFrom-Json; ^',
    '   $cfgOwner = ($cfg.owner -replace \'\\.+$\', \'\').Trim(); ^',
    '   $cfgRepo = ($cfg.repo -replace \'\\.+$\', \'\').Trim(); ^',
    '   if (-not $cfgOwner -or $cfgOwner -eq \'YOUR_GITHUB_USERNAME\' -or -not $cfgRepo) { ^',
    '     throw \'Please set your GitHub username and repo in update-config.json (or download pre-configured ZIP from Patch Studio).\' ^',
    '   } ^',
    '   $manPath = Join-Path $dir \'manifest.json\'; ^',
    '   $curVer = if (Test-Path $manPath) { (Get-Content $manPath -Raw | ConvertFrom-Json).version } else { \'0.0.0\' }; ^',
    '   $headers = @{ \'User-Agent\' = \'E-Vedhika-Updater\'; \'Accept\' = \'application/vnd.github+json\' }; ^',
    '   Write-Host (\'Checking GitHub: \' + $cfgOwner + \'/\' + $cfgRepo + \' (current v\' + $curVer + \')...\'); ^',
    '   $rel = Invoke-RestMethod -Uri (\'https://api.github.com/repos/\' + $cfgOwner + \'/\' + $cfgRepo + \'/releases/latest\') -Headers $headers; ^',
    '   $newVer = ($rel.tag_name -replace \'^v\', \'\').Trim(); ^',
    '   if (-not $newVer) { throw \'No valid version tag found on latest GitHub Release.\' } ^',
    '   if ([version]$newVer -le [version]$curVer) { ^',
    '     Write-Host (\'Already up to date! Installed version: v\' + $curVer) -ForegroundColor Green; exit 0; ^',
    '   } ^',
    '   $asset = $rel.assets | Where-Object { $_.name -eq $cfg.assetName } | Select-Object -First 1; ^',
    '   if (-not $asset) { $asset = $rel.assets | Where-Object { $_.name -like \'*.zip\' } | Select-Object -First 1; } ^',
    '   if (-not $asset) { throw \'No ZIP file attached to GitHub Release v\' + $newVer + \'.\' } ^',
    '   $tmpZip = Join-Path $env:TEMP (\'ev_update_\' + [guid]::NewGuid().ToString() + \'.zip\'); ^',
    '   $tmpDir = Join-Path $env:TEMP (\'ev_extract_\' + [guid]::NewGuid().ToString()); ^',
    '   Write-Host (\'Downloading v\' + $newVer + \' (\' + $asset.name + \')...\') -ForegroundColor Cyan; ^',
    '   Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $tmpZip -UseBasicParsing; ^',
    '   Expand-Archive -Path $tmpZip -DestinationPath $tmpDir -Force; ^',
    '   $srcRoot = $tmpDir; ^',
    '   $entries = Get-ChildItem -Path $tmpDir; ^',
    '   if ($entries.Count -eq 1 -and $entries[0].PSIsContainer) { $srcRoot = $entries[0].FullName; } ^',
    '   Get-ChildItem -Path $srcRoot -Force | Where-Object { $_.Name -ne \'update-config.json\' } | ForEach-Object { ^',
    '     Copy-Item -Path $_.FullName -Destination (Join-Path $dir $_.Name) -Recurse -Force; ^',
    '   }; ^',
    '   Remove-Item $tmpZip -Force -ErrorAction SilentlyContinue; ^',
    '   Remove-Item $tmpDir -Recurse -Force -ErrorAction SilentlyContinue; ^',
    '   Write-Host \'\'; ^',
    '   Write-Host (\'SUCCESS! Updated to v\' + $newVer + \'.\') -ForegroundColor Green; ^',
    '   Write-Host \'Now open chrome://extensions and click Reload on E-Vedhika HTAX Assistant.\' -ForegroundColor Yellow;"',
    'if errorlevel 1 (',
    '  echo.',
    '  echo [ERROR] Update failed. Check your internet connection or GitHub Release setup.',
    ')',
    'echo.',
    'pause',
    '',
  ].join('\r\n');
}

export const EV_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <circle cx="128" cy="128" r="122" fill="#123152" stroke="#0b2038" stroke-width="4" />
  <circle cx="128" cy="128" r="102" fill="#123152" stroke="#38bdf8" stroke-width="20" />
  <text x="128" y="166" text-anchor="middle" fill="#ffffff" font-size="112" font-weight="800" font-family="'Inter', 'Arial', 'Segoe UI', system-ui, sans-serif" letter-spacing="-4">EV</text>
</svg>
`;

export const EXTENSION_FILES: ExtensionFileEntry[] = [
  {
    id: 'assistant',
    cleanName: 'assistant.js',
    assetUrl: '/assets/aistudio/assistant_2dbeaa02.js',
    kind: 'js',
    patched: true,
    summary:
      'Auto-skips already-entered assessments (Current Remitted / next-year advance only, No dues, pending approval/remittance) with exact count & reason summary card and CSV Reason export, plus true background execution, Grand Total Amount Rs fill, GitHub update banner, background-tab Recheck repair, and direct Recheck -> Approval -> Remittance.',
    functionsChanged: [
      'detectAlreadyEnteredOnForm() & skipAlreadyEnteredAndAdvance()',
      'renderEntrySummary() & #entrySummaryBox + CSV Reason column',
      'wait() via EV_WAIT & inBg() focus-safe Tab walk',
      'ensureFullPaymentAmount() & readPortalGrandTotal()',
      'boostBackgroundTab() & startBgKeepAlive() Continuous Auto-Save',
      'checkGitHubUpdate() & #evUpdateBanner',
      'processRecheck(), startBgRepair() & resumeRecheckFromBgRepair()',
    ],
  },
  {
    id: 'background',
    cleanName: 'background.js',
    assetUrl: '/assets/aistudio/background_97a6e289.js',
    kind: 'js',
    patched: true,
    summary:
      'Removed Chrome Side Panel, added background-tab coordinator, prioritized HTAX frame delivery, silenced bfcache warnings, and added EV_CHECK_GITHUB_UPDATE GitHub Releases checker.',
    functionsChanged: [
      'portalSender() & managementSender()',
      'configureToolbar() & runToolbarAction()',
      'EV_CHECK_GITHUB_UPDATE (GitHub Releases API + 6h cache)',
      'Background repair tab lifecycle, port.onDisconnect & tabs.onRemoved',
    ],
  },
  {
    id: 'manifest',
    cleanName: 'manifest.json',
    assetUrl: '/assets/aistudio/manifest_e0be209e.json',
    kind: 'json',
    patched: true,
    summary:
      'Added host_permissions for api.github.com / raw.githubusercontent.com, removed sidePanel, bumped version to 1.16.63, and deduplicated content_scripts[2].',
    functionsChanged: ['version', 'host_permissions', 'permissions', 'side_panel removed', 'content_scripts[2].js'],
  },
  {
    id: 'approval-search',
    cleanName: 'approval-search.js',
    assetUrl: '/assets/aistudio/approval-search_908f735b.js',
    kind: 'js',
    patched: true,
    summary: 'Dispatches change event after updating BC Code or Approval Date so portal listeners update dependent controls.',
    functionsChanged: ['set()'],
  },
  {
    id: 'remittance-search',
    cleanName: 'remittance-search.js',
    assetUrl: '/assets/aistudio/remittance-search_64049dac.js',
    kind: 'js',
    patched: true,
    summary: 'Dispatches input and change events in fill() when drafting Cashier Code, Bill Collector, and Date of Remittance.',
    functionsChanged: ['fill()'],
  },
  {
    id: 'approval-return',
    cleanName: 'approval-return.js',
    assetUrl: '/assets/aistudio/approval-return_a40bee8b.js',
    kind: 'js',
    patched: true,
    summary: 'Strips ;jsessionid from location.pathname and flexibly matches approval confirmation text to auto-redirect directly into Bill Collector Remittance.',
    functionsChanged: ['Top-level page detection', 'approvedMatch & auto-remit redirect'],
  },
  {
    id: 'arrear-delete-automation',
    cleanName: 'arrear-delete-automation.js',
    assetUrl: '/assets/aistudio/arrear-delete-automation_49ab52b0.js',
    kind: 'js',
    patched: true,
    summary:
      'Strips ;jsessionid from pathname, stops 600ms polling from overwriting cleared textarea, and disconnects keepalive ports on pagehide for clean bfcache navigation.',
    functionsChanged: ['Top-level page detection', 'acquireAntiThrottle()', 'loadQueue()', 'Init IIFE'],
  },
  {
    id: 'import',
    cleanName: 'import.js',
    assetUrl: '/assets/aistudio/import_af37039d.js',
    kind: 'js',
    patched: true,
    summary: 'Resolves worksheet relationship targets starting with xl/ or ../ without doubling the xl/ prefix.',
    functionsChanged: ['xlsxGrid()'],
  },
  {
    id: 'book-capture',
    cleanName: 'book-capture.js',
    assetUrl: '/assets/aistudio/book-capture_0d1a242c.js',
    kind: 'js',
    patched: true,
    summary:
      'Strips NA NA placeholders, captures numeric Bill Collector Number from the Tax Entry collector dropdown (with ;jsessionid support), and displays BC Number instead of NA NA or person name.',
    functionsChanged: ['decode()', 'read()', 'items()', 'describe()'],
  },
  {
    id: 'book-observer',
    cleanName: 'book-observer.js',
    assetUrl: '/assets/aistudio/book-observer_5a971f28.js',
    kind: 'js',
    patched: true,
    summary:
      'Replaces NA NA with numeric Bill Collector Code captured during Tax Entry, guards against cross-GP collector leakage, and never stores NA NA.',
    functionsChanged: ['saveOnly()', 'scan()'],
  },
  {
    id: 'management-html',
    cleanName: 'management.html',
    assetUrl: '/assets/aistudio/management_b278a0ea.html',
    kind: 'html',
    patched: true,
    summary: 'Updated visible header version badge to v1.16.63.',
    functionsChanged: ['Header version label'],
  },
  {
    id: 'ev-logo',
    cleanName: 'ev-logo-v2.svg',
    assetUrl: null,
    kind: 'svg',
    patched: true,
    summary: 'Updated EV vector logo to match the new bold EV app icon used across management, monitor, history, demo, and audit-dashboard pages.',
    functionsChanged: ['Updated SVG logo asset'],
  },
  { id: 'approval-results', cleanName: 'approval-results.js', assetUrl: '/assets/aistudio/approval-results_34dafa5c.js', kind: 'js', patched: false },
  {
    id: 'audit',
    cleanName: 'audit.js',
    assetUrl: '/assets/aistudio/audit_c5a5fef5.js',
    kind: 'js',
    patched: true,
    summary: 'Hardened classifyStatus() to normalize underscores/non-breaking spaces, detect future-year advonly rows without breaking on tax amounts matching the year, and report clear already-entered reasons.',
    functionsChanged: ['classifyStatus()'],
  },
  { id: 'audit-dashboard-html', cleanName: 'audit-dashboard.html', assetUrl: '/assets/aistudio/audit-dashboard_644a2619.html', kind: 'html', patched: false },
  { id: 'audit-dashboard-js', cleanName: 'audit-dashboard.js', assetUrl: '/assets/aistudio/audit-dashboard_b4d02809.js', kind: 'js', patched: false },
  { id: 'collector-sync', cleanName: 'collector-sync.js', assetUrl: '/assets/aistudio/collector-sync_25a1e983.js', kind: 'js', patched: false },
  { id: 'confirm-bypass', cleanName: 'confirm-bypass.js', assetUrl: '/assets/aistudio/confirm-bypass_1b35d782.js', kind: 'js', patched: false },
  { id: 'demo-css', cleanName: 'demo.css', assetUrl: '/assets/aistudio/demo_67c7a2bd.css', kind: 'css', patched: false },
  { id: 'demo-html', cleanName: 'demo.html', assetUrl: '/assets/aistudio/demo_424fdf60.html', kind: 'html', patched: false },
  { id: 'demo-js', cleanName: 'demo.js', assetUrl: '/assets/aistudio/demo_77a5c6e0.js', kind: 'js', patched: false },
  { id: 'demo-csv', cleanName: 'Demo_Tax_Entry.csv', assetUrl: '/assets/aistudio/Demo_Tax_Entry_4926c53d.csv', kind: 'csv', patched: false },
  { id: 'due-list-capture', cleanName: 'due-list-capture.js', assetUrl: '/assets/aistudio/due-list-capture_cd193604.js', kind: 'js', patched: false },
  { id: 'due-list-observer', cleanName: 'due-list-observer.js', assetUrl: '/assets/aistudio/due-list-observer_8722e801.js', kind: 'js', patched: false },
  { id: 'enhancements', cleanName: 'enhancements.js', assetUrl: '/assets/aistudio/enhancements_7bcff3b5.js', kind: 'js', patched: false },
  { id: 'entry-settings', cleanName: 'entry-settings.js', assetUrl: '/assets/aistudio/entry-settings_00b7a4e4.js', kind: 'js', patched: false },
  { id: 'gp-observer', cleanName: 'gp-observer.js', assetUrl: '/assets/aistudio/gp-observer_307cb34a.js', kind: 'js', patched: false },
  { id: 'history-html', cleanName: 'history.html', assetUrl: '/assets/aistudio/history_aef4a792.html', kind: 'html', patched: false },
  { id: 'history-js', cleanName: 'history.js', assetUrl: '/assets/aistudio/history_21cfe591.js', kind: 'js', patched: false },
  { id: 'management-css', cleanName: 'management.css', assetUrl: '/assets/aistudio/management_5f1066b8.css', kind: 'css', patched: false },
  { id: 'management-js', cleanName: 'management.js', assetUrl: '/assets/aistudio/management_4280e737.js', kind: 'js', patched: false },
  { id: 'management-ui', cleanName: 'management-ui.js', assetUrl: '/assets/aistudio/management-ui_a15717e9.js', kind: 'js', patched: false },
  { id: 'monitor-css', cleanName: 'monitor.css', assetUrl: '/assets/aistudio/monitor_39478758.css', kind: 'css', patched: false },
  { id: 'monitor-html', cleanName: 'monitor.html', assetUrl: '/assets/aistudio/monitor_7dab2536.html', kind: 'html', patched: false },
  { id: 'monitor-js', cleanName: 'monitor.js', assetUrl: '/assets/aistudio/monitor_4c6ee7ce.js', kind: 'js', patched: false },
  { id: 'readme', cleanName: 'README.txt', assetUrl: '/assets/aistudio/README_dc00400f.txt', kind: 'txt', patched: false },
  { id: 'remittance-results', cleanName: 'remittance-results.js', assetUrl: '/assets/aistudio/remittance-results_ff561f55.js', kind: 'js', patched: false },
  { id: 'verified-batch', cleanName: 'verified-batch.js', assetUrl: '/assets/aistudio/verified-batch_31f70e31.js', kind: 'js', patched: false },
  {
    id: 'icon-16',
    cleanName: 'icon-16.png',
    assetUrl: '/assets/ev-icons/icon-16.png',
    kind: 'png',
    patched: true,
    summary: 'Updated 16×16 toolbar favicon from the new EV app icon.',
    functionsChanged: ['App icon (16×16)'],
  },
  {
    id: 'icon-32',
    cleanName: 'icon-32.png',
    assetUrl: '/assets/ev-icons/icon-32.png',
    kind: 'png',
    patched: true,
    summary: 'Updated 32×32 toolbar icon from the new EV app icon.',
    functionsChanged: ['App icon (32×32)'],
  },
  {
    id: 'icon-48',
    cleanName: 'icon-48.png',
    assetUrl: '/assets/ev-icons/icon-48.png',
    kind: 'png',
    patched: true,
    summary: 'Updated 48×48 extension management icon from the new EV app icon.',
    functionsChanged: ['App icon (48×48)'],
  },
  {
    id: 'icon-128',
    cleanName: 'icon-128.png',
    assetUrl: '/assets/aistudio/icon-128_a1fec578.png',
    kind: 'png',
    patched: true,
    summary: 'Updated 128×128 extension store & notification icon with the uploaded EV app icon.',
    functionsChanged: ['App icon (128×128)'],
  },
  {
    id: 'update-config',
    cleanName: 'update-config.json',
    assetUrl: null,
    kind: 'json',
    patched: true,
    summary: 'Stores your GitHub username, repository name, and release ZIP asset name used by both the extension updater and Update-E-Vedhika.bat.',
    functionsChanged: ['Generated GitHub Releases config'],
  },
  {
    id: 'version-json',
    cleanName: 'version.json',
    assetUrl: null,
    kind: 'json',
    patched: true,
    summary: 'Metadata manifest for v1.16.63 GitHub Release downloads.',
    functionsChanged: ['Generated release metadata'],
  },
  {
    id: 'updater-bat',
    cleanName: 'Update-E-Vedhika.bat',
    assetUrl: null,
    kind: 'bat',
    patched: true,
    summary: '1-click Windows updater script that pulls the latest ZIP from your GitHub Release and updates files in place while preserving update-config.json.',
    functionsChanged: ['Generated Windows 1-click updater'],
  },
];

function replaceOnce(source: string, target: string, replacement: string, label: string): string {
  if (!source.includes(target)) {
    throw new Error(`Patch anchor not found for ${label}`);
  }
  return source.replace(target, replacement);
}

export function applyPatch(cleanName: string, rawText: string): string {
  let out = rawText;

  if (cleanName === 'assistant.js') {
    out = replaceOnce(
      out,
      `  const rawPath=location.pathname||'';
  const entryIdx=rawPath.toLowerCase().indexOf('/htax/htax/');
  const page=rawPath.endsWith('ViewPrisMastersAction.do')?'ViewPrisMastersAction.do':(entryIdx>=0?rawPath.slice(entryIdx+12):rawPath.slice(BASE.length)).replace(/^\\/+/, '');
  const pageAsmt=new URLSearchParams(location.search).get('asmtno')||new URLSearchParams(location.search).get('asmtNo')||'';
  const APPROVAL='aprovcolljsp.do', APPROVAL_RESULTS='htaxapprovcoll.do', REMITTANCE='bcremittjsp.do', REMIT_RESULTS='bcremitcoll.do';
  const APPROVAL_CONTEXT='evApprovalSearchContext';
  if(!['addRcptBookEntry.do','htaxfieldcoll.do',ENTRY,'fieldcolentry.do',APPROVAL,APPROVAL_RESULTS,REMITTANCE,REMIT_RESULTS,'htaxcollTop20.do','ViewPrisMastersAction.do'].includes(page))return;`,
      `  const rawPath=(location.pathname||'').split(';')[0];
  const entryIdx=rawPath.toLowerCase().indexOf('/htax/htax/');
  const page=rawPath.endsWith('ViewPrisMastersAction.do')?'ViewPrisMastersAction.do':(entryIdx>=0?rawPath.slice(entryIdx+BASE.length):rawPath.slice(BASE.length)).replace(/^\\/+/, '');
  const pageAsmt=new URLSearchParams(location.search).get('asmtno')||new URLSearchParams(location.search).get('asmtNo')||'';
  const APPROVAL='aprovcolljsp.do', APPROVAL_RESULTS='htaxapprovcoll.do', REMITTANCE='bcremittjsp.do', REMIT_RESULTS='bcremitcoll.do';
  const APPROVAL_CONTEXT='evApprovalSearchContext';
  if(!['addRcptBookEntry.do','htaxfieldcoll.do',ENTRY,'fieldcolentry.do',APPROVAL,APPROVAL_RESULTS,REMITTANCE,REMIT_RESULTS,'htaxcollTop20.do','ViewPrisMastersAction.do'].includes(page))return;
  if(document.body?.tagName==='FRAMESET')return;
  if(window!==window.top){
    try{
      const rect=frameElement?.getBoundingClientRect?.();
      if(rect&&(rect.width<320||rect.height<200))return;
      const topDoc=window.top.document;
      if(topDoc?.body&&topDoc.body.tagName!=='FRAMESET'&&/\\/htax\\/(?:HTAX\\/|ViewPrisMastersAction\\.do)/i.test((window.top.location.pathname||'').split(';')[0]))return;
    }catch{}
  }
  document.querySelectorAll('#evedhika-htax-helper').forEach(el=>el.remove());`,
      'assistant.js page & frameset guard'
    );

    out = replaceOnce(
      out,
      `  let state={rows:[],index:0,settings:{collector:'',book:'',date:''}}, picking=false, preparing=false, submitted=false, prepared=null, recheckMode=false, auditResult=null, staleContext=false, restored=false, uiInitialized=false, monitorLease=null, screen='home', commandBusy=false, gpBusy=false, resetBusy=false, manualMode=true;`,
      `  let state={rows:[],index:0,settings:{collector:'',book:'',date:''}}, picking=false, preparing=false, submitted=false, prepared=null, recheckMode=false, recheckBusy=false, recheckNavigating=false, bgRepairInfo=null, resumingAfterRepair=false, auditResult=null, staleContext=false, restored=false, uiInitialized=false, monitorLease=null, screen='home', commandBusy=false, gpBusy=false, resetBusy=false, manualMode=true;
  const BG_REPAIR_KEY='evBgRepairToken', AUTO_REPAIR_KEY='evAutoRepairRecheck';
  let autoRepairMode=sessionStorage.getItem(AUTO_REPAIR_KEY)!=='0';
  const normId=v=>String(v??'').trim().replace(/^0+(?=\\d)/,'');
  const bgRepairActive=()=>!!(bgRepairInfo||(state.recheck?.repairing&&state.recheck?.token&&sessionStorage.getItem(BG_REPAIR_KEY)===state.recheck.token));`,
      'assistant.js recheckBusy, recheckNavigating & bgRepair state'
    );

    out = replaceOnce(
      out,
      `  <div id="recheckPanel" class="screen">
  <label>Recheck source<select id="recheckSource"><option value="plan">Entry plan</option><option value="register">Imported register</option></select></label>`,
      `  <div id="recheckPanel" class="screen">
  <div id="recheckSkipSummary" class="ev-summary-box hide" role="status"><div class="ev-summary-head"><span id="recheckSkipTitle">Skipped / Already Entered Summary</span><span id="recheckSkipCount" class="ev-summary-count">0 skipped</span></div><div id="recheckSkipStats" class="ev-summary-stats"></div><div id="recheckSkipReasons" class="ev-summary-reasons hide"></div><div id="recheckSkipList" class="ev-summary-list hide"></div></div>
  <div id="autoRepairBar" class="auto-save-bar">
    <div><strong>Auto-Enter Missing Entries</strong><small id="autoRepairHint">Opens background tab, saves missing entry &amp; resumes</small></div>
    <button id="autoRepairToggle" type="button" class="switch-btn on">ON</button>
  </div>
  <label>Recheck source<select id="recheckSource"><option value="plan">Entry plan</option><option value="register">Imported register</option></select></label>`,
      'assistant.js autoRepairBar HTML'
    );

    out = replaceOnce(
      out,
      `  $('autoRemitToggle').onclick=()=>{
    autoRemitMode=!autoRemitMode;
    sessionStorage.setItem(AUTO_REMIT_KEY,autoRemitMode?'1':'0');
    renderAutoRemit();
    msg(autoRemitMode?'Auto-Remittance ON: automatically searches and clicks Submit when Selected total matches Portal amount.':'Auto-Remittance OFF: review and submit manually.');
  };`,
      `  $('autoRemitToggle').onclick=()=>{
    autoRemitMode=!autoRemitMode;
    sessionStorage.setItem(AUTO_REMIT_KEY,autoRemitMode?'1':'0');
    renderAutoRemit();
    msg(autoRemitMode?'Auto-Remittance ON: automatically searches and clicks Submit when Selected total matches Portal amount.':'Auto-Remittance OFF: review and submit manually.');
  };
  function renderAutoRepair(){
    const bar=$('autoRepairBar'),btn=$('autoRepairToggle'),hint=$('autoRepairHint');
    if(!bar||!btn)return;
    bar.classList.toggle('off',!autoRepairMode);
    btn.classList.toggle('on',autoRepairMode);
    btn.classList.toggle('off',!autoRepairMode);
    btn.textContent=autoRepairMode?'ON':'OFF';
    hint.textContent=autoRepairMode?'Opens background tab, saves missing entry & resumes':'Pauses on missing entry for manual review';
  }
  $('autoRepairToggle').onclick=()=>{
    autoRepairMode=!autoRepairMode;
    sessionStorage.setItem(AUTO_REPAIR_KEY,autoRepairMode?'1':'0');
    renderAutoRepair();
    msg(autoRepairMode?'Auto-Enter Missing ON: missing entries open in background tab, save automatically, and resume Recheck.':'Auto-Enter Missing OFF: Recheck pauses on missing entries.');
  };`,
      'assistant.js renderAutoRepair & toggle'
    );

    out = replaceOnce(
      out,
      `    if(request?.type!=='EV_SELECT_VIEW'||sender.id!==chrome.runtime.id)return;`,
      `    if(request?.type==='EV_RESUME_RECHECK_AFTER_REPAIR'&&sender.id===chrome.runtime.id){
      resumeRecheckFromBgRepair(request.token).catch(e=>msg(e.message,true));
      reply({ok:true});return;
    }
    if(request?.type==='EV_REPAIR_TAB_FAILED'&&sender.id===chrome.runtime.id){
      if(state.recheck?.token===request.token){
        state.recheck.repairing=false;state.recheck.running=false;state.recheck.manualPaused=false;
        recheckMode=true;setView('verify');renderRecheck();
        msg('Background missing entry failed for Asmt '+(state.rows[state.recheck.index]?.asmt||'')+': '+(request.error||'Review the form.'),true);
      }
      reply({ok:true});return;
    }
    if(request?.type!=='EV_SELECT_VIEW'||sender.id!==chrome.runtime.id)return;`,
      'assistant.js EV_RESUME_RECHECK_AFTER_REPAIR listener'
    );

    out = replaceOnce(
      out,
      `      if(chosen){
        const radios=initial.codeField.closest('tr')?.querySelectorAll('input[type=radio]');
        if(radios?.length===1&&!radios[0].disabled)radios[0].checked=true;
        EVApprovalSearch.fillCode(initial.codeField,chosen);
        await wait(300);
      }
      if(location.pathname!==EVApprovalSearch.PATH||!gpCheck().ok)throw Error('Portal page or GP changed. Review the search form.');`,
      `      if(chosen){
        const radios=initial.codeField.closest('tr')?.querySelectorAll('input[type=radio]');
        if(radios?.length===1&&!radios[0].disabled&&!radios[0].checked){
          radios[0].checked=true;
          radios[0].dispatchEvent(new Event('click',{bubbles:true}));
          radios[0].dispatchEvent(new Event('change',{bubbles:true}));
        }
        EVApprovalSearch.fillCode(initial.codeField,chosen);
        await wait(300);
      }
      if((location.pathname||'').split(';')[0]!==EVApprovalSearch.PATH||!gpCheck().ok)throw Error('Portal page or GP changed. Review the search form.');`,
      'assistant.js prepareApprovalSearch radio events and jsessionid fix'
    );

    out = replaceOnce(
      out,
      `    if(changes[STOP_REQUEST]&&restored&&!staleContext&&!state.recheck?.running)handlePausedCommand().catch(e=>msg(e.message,true));`,
      `    if(changes[KEY]&&restored&&!staleContext&&state.recheck?.repairing&&!bgRepairActive()){
      const nxt=changes[KEY].newValue;
      if(nxt?.recheck?.token===state.recheck.token&&!nxt.recheck.repairing&&nxt.recheck.running){
        resumeRecheckFromBgRepair(nxt.recheck.token).catch(e=>msg(e.message,true));
      }
    }
    if(changes[STOP_REQUEST]&&restored&&!staleContext&&!state.recheck?.running)handlePausedCommand().catch(e=>msg(e.message,true));`,
      'assistant.js storage fallback resume after background repair'
    );

    out = replaceOnce(
      out,
      `        if(recheckMode&&state.recheck?.running&&!preparing&&!submitted&&String(page||'').toLowerCase()===ENTRY.toLowerCase()){
          processRecheck().catch(()=>{});`,
      `        if(recheckMode&&state.recheck?.running&&!state.recheck?.repairing&&!recheckBusy&&!recheckNavigating&&!preparing&&!submitted&&String(page||'').toLowerCase()===ENTRY.toLowerCase()){
          processRecheck().catch(()=>{});
        }else if(!manualMode&&autoSaveMode&&!preparing&&!submitted&&!state.pendingSave&&same()&&current()&&!current().done&&!current().held&&evAutoFailKey!==(current().asmt+'|'+current().receipt)){
          prepare().catch(()=>{});`,
      'assistant.js startBgKeepAlive recheckBusy & background autoSaveMode'
    );

    out = replaceOnce(
      out,
      `  let evAsstPort=null, evAsstLock=false;
  function boostBackgroundTab(){
    if(!evAsstLock&&navigator.locks?.request){
      evAsstLock=true;
      navigator.locks.request('ev_assistant_anti_throttle',()=>new Promise(()=>{})).catch(()=>{evAsstLock=false;});
    }
    if(!evAsstPort){
      try{
        evAsstPort=chrome.runtime.connect({name:'ev-bg-keepalive'});
        evAsstPort.onMessage.addListener(m=>{
          if(m?.type!=='TICK'||!restored||staleContext)return;
          if(recheckMode&&state.recheck?.running&&!preparing&&!submitted)processRecheck().catch(()=>{});
          else if(!manualMode&&batchRunning()&&!preparing&&!submitted&&!state.pendingSave&&same())prepare().catch(()=>{});
        });
        evAsstPort.onDisconnect.addListener(()=>{evAsstPort=null;});
      }catch{evAsstPort=null;}
    }
  }

  boostBackgroundTab();
  startBgKeepAlive();`,
      `  let evAsstPort=null, evAsstLock=false, evAsstLockRelease=null, evAutoFailKey='';
  function boostBackgroundTab(){
    if(!evAsstLock&&navigator.locks?.request){
      evAsstLock=true;
      navigator.locks.request('ev_assistant_anti_throttle',()=>new Promise(res=>{evAsstLockRelease=res;})).catch(()=>{evAsstLock=false;evAsstLockRelease=null;});
    }
    if(!evAsstPort){
      try{
        evAsstPort=chrome.runtime.connect({name:'ev-bg-keepalive'});
        evAsstPort.onMessage.addListener(m=>{
          if(m?.type!=='TICK'||!restored||staleContext)return;
          if(recheckMode&&state.recheck?.running&&!state.recheck?.repairing&&!recheckBusy&&!recheckNavigating&&!preparing&&!submitted)processRecheck().catch(()=>{});
          else if(!manualMode&&(batchRunning()||(autoSaveMode&&current()&&!current().done&&!current().held&&evAutoFailKey!==(current().asmt+'|'+current().receipt)))&&!preparing&&!submitted&&!state.pendingSave&&same())prepare().catch(()=>{});
        });
        evAsstPort.onDisconnect.addListener(()=>{void chrome.runtime.lastError;evAsstPort=null;});
      }catch{evAsstPort=null;}
    }
  }
  function teardownKeepAlive(){
    if(bgKeepAliveTimer){clearInterval(bgKeepAliveTimer);bgKeepAliveTimer=null;}
    if(evAsstPort){try{evAsstPort.disconnect();}catch{}evAsstPort=null;}
    if(evAsstLockRelease){try{evAsstLockRelease();}catch{}evAsstLockRelease=null;evAsstLock=false;}
  }
  window.addEventListener('pagehide',teardownKeepAlive);
  window.addEventListener('pageshow',e=>{if(e.persisted&&!staleContext){boostBackgroundTab();startBgKeepAlive();}});

  boostBackgroundTab();
  startBgKeepAlive();`,
      'assistant.js boostBackgroundTab & bfcache pagehide teardown'
    );

    out = replaceOnce(
      out,
      `  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));`,
      `  const inBg=()=>document.visibilityState==='hidden'||!document.hasFocus();
  const wait=ms=>new Promise(resolve=>{
    if(!inBg()||ms<=0){setTimeout(resolve,ms);return;}
    let done=false;
    const finish=()=>{if(!done){done=true;resolve();}};
    const fallback=setTimeout(finish,Math.max(ms+1200,1500));
    try{
      chrome.runtime.sendMessage({type:'EV_WAIT',ms}).then(()=>{clearTimeout(fallback);finish();}).catch(()=>{clearTimeout(fallback);finish();});
    }catch{clearTimeout(fallback);setTimeout(finish,ms);}
  });`,
      'assistant.js unthrottled background EV_WAIT timer'
    );

    out = replaceOnce(
      out,
      `  async function tabTo(from,expected,name,automatic){
    if(document.activeElement!==from)from.focus();
    const next=nextTabFrom(from);
    if(next!==expected)throw new Error('Next Tab did not lead to '+name+'. Review the portal layout manually.');
    next.focus();await wait(focusDelay(automatic));
    if(document.activeElement!==next)throw new Error('Portal changed focus before '+name+'.');
  }
  const positiveAmount=amount=>{const n=Number(amount.value.trim().replace(/,/g,''));return !!amount.value.trim()&&Number.isFinite(n)&&n>0;};
  async function walkEighteenTabs(dateField,save,amount,automatic){
    dateField.focus();
    if(document.activeElement!==dateField)throw new Error('Date of Collection could not receive focus.');
    for(let step=1;step<=18;step++){
      if(!same()||portalPending())throw new Error('Portal page changed during Tab sequence.');
      const next=nextTabFrom(document.activeElement);
      next.focus();await wait(focusDelay(automatic));
      if(document.activeElement!==next)throw new Error('Portal changed focus at Tab step '+step+'.');
      if(next===save){
        save.scrollIntoView({block:'nearest'});
        if(step!==18)throw new Error('Save reached after '+step+' Tabs, not 18. Review and submit manually.');
        if(!positiveAmount(amount)){amount.focus();throw new Error('Portal amount is blank or invalid. Enter the actual payment manually.');}
        return;
      }
    }
    throw new Error('After 18 Tabs, focus did not reach Save. Review and submit manually.');
  }`,
      `  async function tabTo(from,expected,name,automatic){
    if(document.activeElement!==from)from.focus();
    const next=nextTabFrom(from);
    if(next!==expected)throw new Error('Next Tab did not lead to '+name+'. Review the portal layout manually.');
    next.focus();
    if(inBg()){try{from.dispatchEvent(new FocusEvent('blur',{bubbles:false}));next.dispatchEvent(new FocusEvent('focus',{bubbles:false}));}catch{}}
    await wait(focusDelay(automatic));
    if(!inBg()&&document.activeElement!==next)throw new Error('Portal changed focus before '+name+'.');
  }
  const positiveAmount=amount=>{const n=Number(amount.value.trim().replace(/,/g,''));return !!amount.value.trim()&&Number.isFinite(n)&&n>0;};
  function isFullPaymentSelected(){
    const radios=[...document.querySelectorAll('input[type="radio"]')].filter(visible);
    const checked=radios.filter(r=>r.checked);
    for(const r of checked){
      const labelText=String((r.closest('label')?.textContent||'')+' '+(r.nextSibling?.textContent||'')+' '+(r.parentElement?.textContent||'')).replace(/\\s+/g,' ');
      if(/full\\s*payment/i.test(labelText)||/full/i.test(String(r.value||'')))return true;
    }
    return false;
  }
  function readPortalGrandTotal(){
    const field=locate(/^grand\\s*total\\s*[:*]*$/i,e=>e instanceof HTMLInputElement&&visible(e),/grandtotal|gtotal/)
      ||locate(/^total\\s*[:*]*$/i,e=>e instanceof HTMLInputElement&&visible(e),/^total$/);
    if(!field)return '';
    const raw=String(field.value||'').trim().replace(/,/g,'');
    const n=Number(raw);
    return raw&&Number.isFinite(n)&&n>0?String(field.value).trim():'';
  }
  async function ensureFullPaymentAmount(amount,dateField){
    if(positiveAmount(amount))return true;
    try{
      dateField.dispatchEvent(new Event('change',{bubbles:true}));
      dateField.dispatchEvent(new FocusEvent('blur',{bubbles:false}));
    }catch{}
    const fullRadio=[...document.querySelectorAll('input[type="radio"]')].find(r=>{
      if(!visible(r))return false;
      const t=String((r.closest('label')?.textContent||'')+' '+(r.nextSibling?.textContent||'')+' '+(r.parentElement?.textContent||'')).replace(/\\s+/g,' ');
      return /full\\s*payment/i.test(t)||/full/i.test(String(r.value||''));
    });
    if(fullRadio&&fullRadio.checked){
      try{
        fullRadio.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        fullRadio.dispatchEvent(new Event('change',{bubbles:true}));
        fullRadio.dispatchEvent(new FocusEvent('blur',{bubbles:false}));
      }catch{}
    }
    await wait(140);
    if(positiveAmount(amount))return true;
    if(isFullPaymentSelected()&&!amount.readOnly&&!amount.disabled){
      const grand=readPortalGrandTotal();
      if(grand){
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(amount,grand);
        signal(amount);
        try{amount.dispatchEvent(new FocusEvent('blur',{bubbles:false}));}catch{}
        await wait(80);
      }
    }
    return positiveAmount(amount);
  }
  async function walkEighteenTabs(dateField,save,amount,automatic){
    const stops=tabStops();
    let cur=dateField;
    cur.focus();
    if(!inBg()&&document.activeElement!==dateField)throw new Error('Date of Collection could not receive focus.');
    for(let step=1;step<=18;step++){
      if(!same()||portalPending())throw new Error('Portal page changed during Tab sequence.');
      const next=inBg()?(()=>{const i=stops.indexOf(cur);if(i<0||i+1>=stops.length)throw new Error('Portal Tab order could not be followed.');return stops[i+1];})():nextTabFrom(document.activeElement);
      next.focus();
      if(inBg()){try{cur.dispatchEvent(new FocusEvent('blur',{bubbles:false}));next.dispatchEvent(new FocusEvent('focus',{bubbles:false}));}catch{}}
      cur=next;
      await wait(focusDelay(automatic));
      if(!inBg()&&document.activeElement!==next)throw new Error('Portal changed focus at Tab step '+step+'.');
      if(next===save){
        save.scrollIntoView({block:'nearest'});
        if(step!==18)throw new Error('Save reached after '+step+' Tabs, not 18. Review and submit manually.');
        if(!(await ensureFullPaymentAmount(amount,dateField))){amount.focus();throw new Error('Portal amount is blank or invalid. Enter the actual payment manually.');}
        return;
      }
    }
    throw new Error('After 18 Tabs, focus did not reach Save. Review and submit manually.');
  }`,
      'assistant.js background-safe Tab walk and Grand Total Amount Rs auto-fill'
    );

    out = replaceOnce(
      out,
      `      if(!same()||portalPending()||!positiveAmount(amount)||receipt.value.trim()!==r.receipt||dateField.value.trim()!==display||!bookMatches(bookField,book)||!findCurrentDue().option.selected||amount.value.trim()!==displayedAmount||document.activeElement!==save||saveControl()!==save)throw new Error('Entry details or focus changed. Review before submission.');`,
      `      if(!same()||portalPending()||!positiveAmount(amount)||receipt.value.trim()!==r.receipt||dateField.value.trim()!==display||!bookMatches(bookField,book)||!findCurrentDue().option.selected||amount.value.trim()!==displayedAmount||(!inBg()&&document.activeElement!==save)||saveControl()!==save)throw new Error('Entry details or focus changed. Review before submission.');`,
      'assistant.js allow background prepare without activeElement abort'
    );

    out = replaceOnce(
      out,
      `      prepared={asmt:r.asmt,receiptNo:r.receipt,receipt,dateField,display,book,bookField,collectorText,col,amount,displayedAmount,save,settings:{collector,book,date}};
      showReview(prepared);successPrepared=true;`,
      `      evAutoFailKey='';
      prepared={asmt:r.asmt,receiptNo:r.receipt,receipt,dateField,display,book,bookField,collectorText,col,amount,displayedAmount,save,settings:{collector,book,date}};
      showReview(prepared);successPrepared=true;`,
      'assistant.js clear evAutoFailKey on successful prepare'
    );

    out = replaceOnce(
      out,
      `  const current=()=>state.rows[state.index];`,
      `  const current=()=>state.rows[state.index];
  function syncCapturedCollector(rawCode,bookNo=''){
    const num=collectorCodeOnly(rawCode);
    if(!num)return;
    const bNo=String(bookNo||state.settings?.book||'').trim();
    if(capturedGP){
      capturedGP={...capturedGP,collectorCode:num,collectorName:'BC '+num,...(bNo?{bookNo:bNo}:{})};
    }
    chrome.storage.local.get(['evCapturedGP',EVBookCapture.key]).then(d=>{
      const patch={};
      if(d.evCapturedGP){
        patch.evCapturedGP={...d.evCapturedGP,collectorCode:num,collectorName:'BC '+num,...(bNo?{bookNo:bNo}:{})};
      }
      if(d[EVBookCapture.key]){
        const cur=d[EVBookCapture.key];
        patch[EVBookCapture.key]={...cur,form:{number:num,name:'BC '+num,book:bNo||cur.form?.book||''},formAt:Date.now()};
        officeBook=patch[EVBookCapture.key];
      }
      if(Object.keys(patch).length)chrome.storage.local.set(patch).catch(()=>{});
    }).catch(()=>{});
  }`,
      'assistant.js syncCapturedCollector helper'
    );

    out = replaceOnce(
      out,
      `    $('rangeBook').replaceChildren(...books.map((b,i)=>new Option(b.book+' · '+b.name,String(i))));`,
      `    $('rangeBook').replaceChildren(...books.map((b,i)=>new Option(b.book+(b.number?' · BC '+b.number:''),String(i))));`,
      'assistant.js renderRange numeric BC'
    );

    out = replaceOnce(
      out,
      `    const rawDetCol=primaryBook?(primaryBook.number||primaryBook.name):(hintMeta?.collectorCode||hintMeta?.collectorName||(state.settings?.collector||''));
    const detCol=collectorCodeOnly(rawDetCol)||(rawDetCol||'—');`,
      `    const rawDetCol=primaryBook?.number||hintMeta?.collectorCode||state.settings?.collector||'';
    const detCol=collectorCodeOnly(rawDetCol)||'—';`,
      'assistant.js renderGP strictly numeric collector'
    );

    out = replaceOnce(
      out,
      `    const rawCol=x.collector||(b0?(b0.number||b0.name):(hint?.collectorCode||hint?.collectorName||''));
    const autoCol=collectorCodeOnly(rawCol)||((!rawCol||/^na$/i.test(String(rawCol).replace(/\\s+/g,'')))?'1':rawCol);`,
      `    const autoCol=collectorCodeOnly(x.collector)||collectorCodeOnly(b0?.number)||collectorCodeOnly(hint?.collectorCode)||'';`,
      'assistant.js showPrefs strictly numeric collector'
    );

    out = replaceOnce(
      out,
      `    let current=collectorOptions.find(o=>o.value===el.value);
    if(!current&&!missingOnly&&collectorOptions.length===1){
      current=collectorOptions[0];
      $('portalCollector').value=current.value;
      chooseExact(el,current.value,'Bill Collector');
      await wait(650);
    }`,
      `    let current=collectorOptions.find(o=>o.value===el.value);
    if(!current&&collectorOptions.length===1){
      current=collectorOptions[0];
      $('portalCollector').value=current.value;
      chooseExact(el,current.value,'Bill Collector');
      await wait(650);
    }`,
      'assistant.js syncCollectors single-option auto-pick'
    );

    out = replaceOnce(
      out,
      `    if(missingOnly){
      const old=readPrefs(),next=EVEntrySettings.suggestions(old,current,bookOptions);
      if(next.collector!==old.collector||next.book!==old.book){$('collectorPref').value=next.collector;$('bookPref').value=next.book;await storePrefs();}
      if(current&&old.collector&&old.collector!==current.value&&old.collector!==current.number&&old.collector!==current.name)$('collectorSyncNote').textContent='Saved collector differs from current portal selection. Select the correct collector; existing settings were not replaced.';
    }else if(current){
      const chosenBook=$('portalBook').value||(bookOptions.length===1?bookOptions[0].book:'');
      if(chosenBook)$('portalBook').value=chosenBook;
      $('collectorPref').value=collectorCodeOnly(current.number||current.value||current.label)||current.value;
      if(chosenBook)$('bookPref').value=chosenBook;
      $('applyPortalSelection').disabled=!chosenBook||!$('portalCollector').value||batchRunning();
      await storePrefs();
      msg(chosenBook?'Collector ('+$('collectorPref').value+') and Book ('+chosenBook+') filled automatically!':'Collector ('+$('collectorPref').value+') filled. Select or enter Book No.');
    }`,
      `    if(missingOnly){
      const old=readPrefs(),next=EVEntrySettings.suggestions(old,current,bookOptions);
      const cleanCol=collectorCodeOnly(next.collector||current?.number||current?.value||'');
      if(cleanCol&&cleanCol!==old.collector){next.collector=cleanCol;}
      if((next.collector&&next.collector!==old.collector)||next.book!==old.book){$('collectorPref').value=next.collector;$('bookPref').value=next.book;await storePrefs();}
      if(current){
        const curNum=collectorCodeOnly(current.number||current.value||current.label);
        if(curNum)syncCapturedCollector(curNum,next.book||bookOptions[0]?.book||'');
      }
      if(current&&old.collector&&old.collector!==current.value&&old.collector!==current.number&&old.collector!==current.name)$('collectorSyncNote').textContent='Saved collector differs from current portal selection. Select the correct collector; existing settings were not replaced.';
    }else if(current){
      const chosenBook=$('portalBook').value||(bookOptions.length===1?bookOptions[0].book:'');
      if(chosenBook)$('portalBook').value=chosenBook;
      const colNum=collectorCodeOnly(current.number||current.value||current.label)||current.value;
      $('collectorPref').value=colNum;
      if(chosenBook)$('bookPref').value=chosenBook;
      $('applyPortalSelection').disabled=!chosenBook||!$('portalCollector').value||batchRunning();
      syncCapturedCollector(colNum,chosenBook);
      await storePrefs();
      msg(chosenBook?'Collector ('+$('collectorPref').value+') and Book ('+chosenBook+') filled automatically!':'Collector ('+$('collectorPref').value+') filled. Select or enter Book No.');
    }`,
      'assistant.js syncCollectors save numeric code'
    );

    out = replaceOnce(
      out,
      `      $('collectorPref').value=item.value;$('bookPref').value='';
      if(bookOptions.length===1)$('bookPref').value=bookOptions[0].book;
      $('collectorSyncNote').textContent=bookOptions.length?'Current portal books loaded. Select the correct issued book.':'Book assignment not confirmed. Check the official form and reload collectors; no book guessed.';
      await storePrefs();`,
      `      const colNum=collectorCodeOnly(item.number||item.value||item.label)||item.value;
      $('collectorPref').value=colNum;$('bookPref').value='';
      if(bookOptions.length===1)$('bookPref').value=bookOptions[0].book;
      syncCapturedCollector(colNum,$('bookPref').value);
      $('collectorSyncNote').textContent=bookOptions.length?'Current portal books loaded. Select the correct issued book.':'Book assignment not confirmed. Check the official form and reload collectors; no book guessed.';
      await storePrefs();`,
      'assistant.js choosePortalCollector numeric code'
    );

    out = replaceOnce(
      out,
      `    $('collectorPref').value=item.value;$('bookPref').value=book.book;await storePrefs();$('collectorSyncNote').textContent='Selected portal collector and book saved locally.';`,
      `    const colNum=collectorCodeOnly(item.number||item.value||item.label)||item.value;
    $('collectorPref').value=colNum;$('bookPref').value=book.book;syncCapturedCollector(colNum,book.book);await storePrefs();$('collectorSyncNote').textContent='Selected portal collector and book saved locally.';`,
      'assistant.js applyPortalBook numeric code'
    );

    out = replaceOnce(
      out,
      `      chooseExact(col,collector,'Bill Collector');
      await wait(350);`,
      `      chooseExact(col,collector,'Bill Collector');
      {
        const selOpt=[...col.options].find(o=>o.selected);
        const selNum=collectorCodeOnly(selOpt?.value)||collectorCodeOnly(selOpt?.textContent)||collectorCodeOnly(collector);
        if(selNum)syncCapturedCollector(selNum,book);
      }
      await wait(350);`,
      'assistant.js prepare() syncCapturedCollector'
    );

    out = replaceOnce(
      out,
      `    const u=new URL(BASE+ENTRY,location.origin);u.searchParams.set('asmtno',r.asmt);u.searchParams.set('bccode','1');`,
      `    const u=new URL(BASE+ENTRY,location.origin);u.searchParams.set('asmtno',r.asmt);u.searchParams.set('bccode',EVApprovalSearch.collectorCode(state.settings?.collector)||'1');`,
      'assistant.js open collector code'
    );

    out = replaceOnce(
      out,
      `  function readyForApproval(run){
    return recordedPlan()&&run.source==='plan'&&run.finished&&!run.stopped&&!run.repairing&&
      run.results.length===state.rows.length&&state.rows.every((r,i)=>{
        const result=run.results[i];
        return result?.advance===true&&result.asmt===r.asmt&&result.receipt===r.receipt&&result.status!=='Saved during repair';
      });
  }`,
      `  function completedPlan(){
    return !state.pendingSave&&state.rows.length>0&&state.rows.every(r=>(r.done||r.held)&&r.asmt&&(r.receipt||r.held));
  }
  function readyForApproval(run){
    const rows=run?.source==='register'?(run.rows||[]):state.rows;
    if(!run||!rows.length||!run.finished||run.stopped||run.repairing||state.pendingSave)return false;
    if(run.results.length!==rows.length)return false;
    const allClean=rows.every((r,i)=>{
      const result=run.results[i];
      return result?.advance===true&&normId(result.asmt)===normId(r.asmt)&&result.status!=='Saved during repair';
    });
    if(!allClean)return false;
    if(run.source==='plan')return true;
    return run.results.some(x=>/pending/i.test(x?.status||''));
  }`,
      'assistant.js completedPlan() and readyForApproval()'
    );

    out = replaceOnce(
      out,
      `  async function startCompletedPlanCheck(){
    if(!recordedPlan()||manualMode||staleContext||HTAXTools.unfinished(state)||state.recheck?.repairing)return;
    pauseBatch();sessionStorage.removeItem(AUTO);
    $('recheckSource').value='plan';
    await startRecheck('plan');
  }`,
      `  async function startCompletedPlanCheck(){
    if(!completedPlan()||manualMode||staleContext||HTAXTools.unfinished(state)||state.recheck?.repairing)return;
    pauseBatch();sessionStorage.removeItem(AUTO);
    $('recheckSource').value='plan';
    await startRecheck('plan');
  }`,
      'assistant.js startCompletedPlanCheck() uses completedPlan()'
    );

    out = replaceOnce(
      out,
      `    const n=state.rows.findIndex((r,i)=>i>state.index&&!r.done&&!r.held);
    if(n<0)return msg('No later pending assessment.');`,
      `    const n=state.rows.findIndex((r,i)=>i>state.index&&!r.done&&!r.held);
    if(n<0){
      if(completedPlan()&&!manualMode&&!staleContext&&!HTAXTools.unfinished(state)&&!state.recheck?.repairing){
        msg('Tax Entry complete! Starting automatic Recheck…');
        return startCompletedPlanCheck();
      }
      return msg('No later pending assessment.');
    }`,
      'assistant.js nextDirect() auto-starts Recheck when plan is complete'
    );

    out = replaceOnce(
      out,
      `    const repair=state.recheck;
    if(repair?.repairing&&repair.index===state.index){
      repair.results[repair.index]={asmt:r.asmt,receipt:r.receipt,status:held?'Held during repair':'Saved during repair',advance:!held,note:held?'Portal shows approval/remittance pending; no further submission.':'Portal reports successful collection; confirm exact receipt in a fresh register.'};
      repair.repairing=false;repair.running=true;recheckMode=true;setView('verify');sessionStorage.setItem(RECHECK,repair.token);
      await persist();await advanceRecheck();return;
    }`,
      `    const repair=state.recheck;
    if(repair?.repairing&&repair.index===state.index){
      if(held){
        repair.results[repair.index]={asmt:r.asmt,receipt:r.receipt,status:'Held during repair',advance:false,note:'Portal shows approval/remittance pending; no further submission.'};
      }else{
        delete repair.results[repair.index];
      }
      repair.repairing=false;repair.running=!held;
      if(bgRepairActive()){
        await persist();
        sessionStorage.removeItem(BG_REPAIR_KEY);
        if(!held){
          await chrome.runtime.sendMessage({type:'EV_REPAIR_TAB_DONE',token:repair.token,index:repair.index,asmt:r.asmt}).catch(()=>{});
          return;
        }
      }
      recheckMode=true;setView('verify');sessionStorage.setItem(RECHECK,repair.token);
      await persist();
      if(held){refresh();msg('Portal shows approval/remittance pending for '+r.asmt+'.');}
      else await recheckNavigate(true);
      return;
    }`,
      'assistant.js finishAndAdvance() background repair return'
    );

    out = replaceOnce(
      out,
      `    }catch(e){if(automatic)pauseBatch();msg(e.message+(submitted?' Review portal result before any retry.':' Review all fields; no Save click was sent.'),true);}
    finally{preparing=false;buttons();}
    if(successPrepared&&((automatic&&batchRunning())||(!automatic&&autoSaveMode&&!manualMode&&!staleContext)))await saveAndNext(automatic);`,
      `    }catch(e){
      if(!submitted&&!state.pendingSave&&!manualMode&&/due option not uniquely detected|Current Due/i.test(String(e?.message||''))){
        const alreadyOnErr=detectAlreadyEnteredOnForm();
        if(alreadyOnErr){
          preparing=false;buttons();
          if(automatic||autoSaveMode||bgRepairActive()){
            await skipAlreadyEnteredAndAdvance(alreadyOnErr.reason,alreadyOnErr.kind);
            return;
          }
          msg('Already entered before us: '+alreadyOnErr.reason+'. No Save click was sent.',true);
          return;
        }
      }
      if(automatic)pauseBatch();
      if(current())evAutoFailKey=current().asmt+'|'+current().receipt;
      const errMsg=e.message+(submitted?' Review portal result before any retry.':' Review all fields; no Save click was sent.');
      msg(errMsg,true);
      if(bgRepairActive()&&!submitted&&state.recheck){
        state.recheck.repairing=false;state.recheck.running=false;state.recheck.manualPaused=false;
        try{await persist();}catch{}
        sessionStorage.removeItem(BG_REPAIR_KEY);
        chrome.runtime.sendMessage({type:'EV_REPAIR_TAB_FAILED',token:state.recheck.token,index:state.index,error:errMsg}).catch(()=>{});
      }
    }
    finally{preparing=false;buttons();}
    if(successPrepared&&((automatic&&batchRunning())||(!automatic&&(autoSaveMode||bgRepairActive())&&!manualMode&&!staleContext)))await saveAndNext(automatic);`,
      'assistant.js prepare() bgRepair auto-submit and already-entered fallback skip'
    );

    out = replaceOnce(
      out,
      `  function repairEligibility(){
    const run=state.recheck,r=state.rows[run?.index],res=run?.results?.[run?.index];
    if(run?.source==='register')return {ok:false,reason:'Imported register is a read-only source. It cannot prepare or submit payments.'};
    if(!recheckMode||!run||run.running||run.finished||!r||page!==ENTRY||pageAsmt!==r.asmt||res?.status!=='Entry form still available')return {ok:false,reason:'Available only when a read-only recheck pauses on an entry form.'};
    if(r.done||r.held||state.pendingSave)return {ok:false,reason:'A prior recorded/held or unverified submission exists. Review approval/register first; do not submit again.'};
    if(!r.receipt)return {ok:false,reason:'Allocate a verified valid receipt first.'};
    const audit=state.auditCheck;
    if(!audit||audit.checkedAt<run.startedAt||audit.book!==$('bookPref').value.trim()||!audit.result?.hasBook||!audit.result?.bookRange)return {ok:false,reason:'Upload the latest Collection Register for this book during recheck.'};
    const row=audit.result.details.find(x=>x.asmt===r.asmt&&x.receipt===r.receipt);
    if(row?.status!=='missing')return {ok:false,reason:'Register does not confirm this pair is missing. Review duplicate or mismatch instead.'};
    return {ok:true,reason:'Register has no matching receipt or assessment. Prepare only for a real payment with an unused receipt.'};
  }`,
      `  function repairEligibility(){
    const run=state.recheck,r=state.rows[run?.index],res=run?.results?.[run?.index];
    if(run?.source==='register')return {ok:false,reason:'Imported register is a read-only source. Upload an Entry plan to auto-enter missing receipts.'};
    if(!recheckMode||!run||run.running||run.finished||!r||page!==ENTRY||normId(pageAsmt)!==normId(r.asmt)||res?.status!=='Entry form still available')return {ok:false,reason:'Available when Recheck finds an unpaid entry form.'};
    if(r.done||r.held||state.pendingSave)return {ok:false,reason:'A prior recorded/held or pending Save exists. Review before re-entering.'};
    if(!r.receipt)return {ok:false,reason:'Allocate a verified receipt number in the Excel plan first.'};
    const prefIssues=EVEntrySettings.issues(state.settings,localDay());
    if(prefIssues.length)return {ok:false,reason:'Set Collector, Book No & Collection Date in Entry settings to enter missing assessments.'};
    if(HTAXTools.usedReceipt(state,r.receipt,state.settings?.book).length)return {ok:false,reason:'Receipt '+r.receipt+' already exists in uploaded register or local history.'};
    return {ok:true,reason:'Ready to enter missing assessment in a background tab and resume Recheck.'};
  }`,
      'assistant.js repairEligibility()'
    );

    out = replaceOnce(
      out,
      `    $('recheckStart').disabled=!selected?.length||preparing||submitted||recheckMode||HTAXTools.unfinished(state)||!!run?.repairing||!!state.pendingSave;
    $('stableMonitor').disabled=!run;`,
      `    $('recheckStart').disabled=!selected?.length||preparing||submitted||recheckMode||HTAXTools.unfinished(state)||!!run?.repairing||!!state.pendingSave;
    $('stableMonitor').classList.add('hide');
    $('stableMonitor').disabled=true;`,
      'assistant.js hide Open Recheck Monitor side panel button'
    );

    out = replaceOnce(
      out,
      `    sessionStorage.setItem(PANEL_MODE,'open');
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
    sessionStorage.setItem(VIEW,'verify');
    location.assign(url.href);`,
      `    recheckNavigating=true;
    sessionStorage.setItem(PANEL_MODE,'open');
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
    sessionStorage.setItem(VIEW,'verify');
    location.assign(url.href);`,
      'assistant.js recheckNavigate recheckNavigating flag'
    );

    out = replaceOnce(
      out,
      `      const wasRetry=!!run.retryIndices;
      delete run.retryIndices;delete run.retryPending;
      run.running=false;run.finished=!wasRetry||run.results.filter(Boolean).length===recheckRows().length;run.stopped=!run.finished;recheckMode=false;sessionStorage.removeItem(RECHECK);
      await persist();refresh();`,
      `      const wasRetry=!!run.retryIndices;
      delete run.retryIndices;delete run.retryPending;
      run.running=false;run.finished=!wasRetry||run.results.filter(Boolean).length===recheckRows().length;run.stopped=!run.finished;recheckMode=false;sessionStorage.removeItem(RECHECK);
      if(run.source==='plan'&&run.finished&&!run.stopped&&run.results.length===state.rows.length&&state.rows.every((row,idx)=>run.results[idx]?.advance===true)){
        for(const row of state.rows){if(!row.held){row.done=true;}}
      }
      await persist();refresh();`,
      'assistant.js advanceRecheck sync plan done before approval'
    );

    out = replaceOnce(
      out,
      `  async function processRecheck(){
    const run=state.recheck,r=recheckRows()[run?.index];
    renderRecheck();
    if(!run||!r||!run.running){await handlePausedCommand();return;}
    if(run.year&&run.year!==ReceiptAudit.fiscalYear()){run.running=false;run.manualPaused=true;await persist();renderRecheck();return msg('Financial year changed. Stop and start a new recheck for the current year.',true);}
    if(await checkStopRequest()||!recheckMode||!run.running)return;
    if(!guardGP()){run.running=false;run.manualPaused=true;await persist();renderRecheck();return;}
    const curPage=String(page||'').toLowerCase();
    const curAsmt=String(pageAsmt||'').replace(/^0+/,'');
    const expAsmt=String(r.asmt||'').replace(/^0+/,'');
    if(curPage!==ENTRY.toLowerCase()||curAsmt!==expAsmt){
      if(curPage===ENTRY.toLowerCase()&&!curAsmt){
        await wait(350);
        return;
      }
      run.results[run.index]={asmt:r.asmt,receipt:r.receipt,status:'Unexpected page',advance:false,note:'Expected '+ENTRY+'?asmtno='+r.asmt+', got '+page+'?asmtno='+(pageAsmt||'')+'.'};
      run.running=false;await persist();renderRecheck();await handlePausedCommand();return msg('Recheck paused. Wrong or unexpected portal page.',true);
    }
    // Read the portal list options directly. Some browsers omit select options from innerText.
    const dueLists=[...document.querySelectorAll('select')].filter(selectControl).map(el=>
      [...el.options].map(o=>o.textContent.trim()).filter(o=>o&&!/^Period\\s*from\\b/i.test(o))
    ).filter(options=>options.some(o=>/\\d{2}[\\/.-]\\d{2}[\\/.-]\\d{4}/.test(o)));
    // An ambiguous or unrecognized due list must not be treated as a remitted year.
    const detected=ReceiptAudit.classifyStatus(document.body.innerText,dueLists.length===1?dueLists[0]:[],run.year||ReceiptAudit.fiscalYear());
    run.retryPending=false;run.results[run.index]={asmt:r.asmt,receipt:r.receipt,...detected};
    await persist();renderRecheck();
    if(!detected.advance){run.running=false;run.manualPaused=false;await persist();renderRecheck();await handlePausedCommand();return msg('Recheck paused for '+r.asmt+'. '+detected.note,true);}
    msg('Rechecked '+r.asmt+': '+detected.status+'. Moving to next assessment.');
    const token=run.token;
    await wait(90);
    if(recheckMode&&state.recheck?.running&&state.recheck.token===token&&sessionStorage.getItem(RECHECK)===token)await advanceRecheck();
  }
  async function prepareMissingEntry(){
    const eligible=repairEligibility();if(!eligible.ok)return msg(eligible.reason,true);
    const run=state.recheck;state.index=run.index;run.repairing=true;run.running=false;
    recheckMode=false;setView('entry');clearReview();await persist();refresh();
    await prepare();
  }
  async function returnRecheck(){
    const run=state.recheck;if(!run?.repairing||state.pendingSave||submitted||preparing)return;
    run.repairing=false;run.running=false;recheckMode=true;setView('verify');sessionStorage.setItem(RECHECK,run.token);
    clearReview();await persist();refresh();msg('Returned to read-only recheck without submitting.');
  }
  $('stableMonitor').onclick=openStableMonitor;
  $('repair').onclick=()=>prepareMissingEntry().catch(e=>msg(e.message,true));`,
      `  async function resumeRecheckFromBgRepair(expectedToken){
    if(resumingAfterRepair||staleContext)return;
    resumingAfterRepair=true;
    try{
      const data=await chrome.storage.local.get(KEY);
      if(data[KEY]&&sameActivation(data[KEY],state)){
        state=data[KEY];
        workspaceRevision=Number(state.writeRevision)||0;
      }
      const run=state.recheck;
      if(!run||run.repairing||!run.running||(expectedToken&&run.token!==expectedToken))return;
      recheckMode=true;manualMode=false;
      sessionStorage.setItem(RECHECK,run.token);
      sessionStorage.setItem(PANEL_MODE,'open');
      sessionStorage.setItem(VIEW,'verify');
      setView('verify');refresh();
      msg('Missing entry saved in background tab. Re-verifying Asmt '+(recheckRows()[run.index]?.asmt||'')+' & resuming Recheck…');
      await recheckNavigate(true);
    }finally{resumingAfterRepair=false;}
  }
  async function startBgRepair(){
    const eligible=repairEligibility();
    if(!eligible.ok)return msg(eligible.reason,true);
    const run=state.recheck,r=state.rows[run.index];
    state.index=run.index;
    run.repairing=true;run.running=false;
    run.repairAttempted={...(run.repairAttempted||{}),[run.index]:true};
    recheckMode=false;clearReview();
    await persist();refresh();
    const u=new URL(BASE+ENTRY,location.origin);
    u.searchParams.set('asmtno',r.asmt);
    u.searchParams.set('bccode',EVApprovalSearch.collectorCode(state.settings?.collector)||'1');
    try{
      const res=await chrome.runtime.sendMessage({type:'EV_REPAIR_IN_BACKGROUND_TAB',url:u.href,token:run.token,asmt:r.asmt,index:run.index,activationId:state.activationId||''});
      if(res?.ok){
        msg('Missing entry detected for Asmt '+r.asmt+'. Entering in background tab & will auto-resume Recheck…');
        return;
      }
    }catch{}
    setView('entry');refresh();await prepare();
  }
  async function processRecheck(){
    if(recheckBusy||recheckNavigating)return;
    recheckBusy=true;
    try{
      const run=state.recheck,r=recheckRows()[run?.index];
      renderRecheck();
      if(!run||!r||!run.running){await handlePausedCommand();return;}
      if(run.year&&run.year!==ReceiptAudit.fiscalYear()){run.running=false;run.manualPaused=true;await persist();renderRecheck();return msg('Financial year changed. Stop and start a new recheck for the current year.',true);}
      if(await checkStopRequest()||!recheckMode||!run.running)return;
      if(!guardGP()){run.running=false;run.manualPaused=true;await persist();renderRecheck();return;}
      const curPage=String(page||'').toLowerCase();
      const domAsmt=pageAsmt||EVBatch.assess(document)||'';
      const curAsmt=String(domAsmt).replace(/^0+/,'');
      const expAsmt=String(r.asmt||'').replace(/^0+/,'');
      if(curPage!==ENTRY.toLowerCase()||curAsmt!==expAsmt){
        if(curPage===ENTRY.toLowerCase()&&!curAsmt&&document.readyState!=='complete'){
          await wait(350);
          return;
        }
        run.results[run.index]={asmt:r.asmt,receipt:r.receipt,status:'Unexpected page',advance:false,note:'Expected '+ENTRY+'?asmtno='+r.asmt+', got '+page+'?asmtno='+(domAsmt||'')+'.'};
        run.running=false;await persist();renderRecheck();await handlePausedCommand();return msg('Recheck paused. Wrong or unexpected portal page.',true);
      }
      if(!run.retryPending&&run.results[run.index]?.advance&&normId(run.results[run.index]?.asmt)===normId(r.asmt)){
        await advanceRecheck();
        return;
      }
      const readStatus=()=>{
        const dueLists=[...document.querySelectorAll('select')].filter(selectControl).map(el=>
          [...el.options].map(o=>o.textContent.trim()).filter(o=>o&&!/^Period\\s*from\\b/i.test(o))
        ).filter(options=>options.some(o=>/\\d{2}[\\/.-]\\d{2}[\\/.-]\\d{4}/.test(o)));
        return ReceiptAudit.classifyStatus(document.body.innerText,dueLists.length===1?dueLists[0]:[],run.year||ReceiptAudit.fiscalYear());
      };
      let detected=readStatus();
      for(let attempt=0;attempt<12&&detected.status==='Unknown portal status'&&recheckMode&&run.running&&!staleContext;attempt++){
        await wait(250);
        if(await checkStopRequest()||!recheckMode||!run.running)return;
        detected=readStatus();
      }
      run.retryPending=false;run.results[run.index]={asmt:r.asmt,receipt:r.receipt,...detected};
      await persist();renderRecheck();
      if(!detected.advance){
        run.running=false;run.manualPaused=false;
        const canBgRepair=autoRepairMode&&!manualMode&&!staleContext&&detected.status==='Entry form still available'&&!run.repairAttempted?.[run.index]&&repairEligibility().ok;
        if(canBgRepair){
          recheckBusy=false;
          await startBgRepair();
          return;
        }
        await persist();renderRecheck();await handlePausedCommand();
        return msg('Recheck paused for '+r.asmt+'. '+detected.note,true);
      }
      msg('Rechecked '+r.asmt+': '+detected.status+'. Moving to next assessment.');
      const token=run.token;
      await wait(90);
      if(recheckMode&&state.recheck?.running&&state.recheck.token===token&&sessionStorage.getItem(RECHECK)===token)await advanceRecheck();
    }finally{recheckBusy=false;}
  }
  async function prepareMissingEntry(){
    return startBgRepair();
  }
  async function returnRecheck(){
    const run=state.recheck;if(!run?.repairing||state.pendingSave||submitted||preparing)return;
    run.repairing=false;run.running=false;recheckMode=true;setView('verify');sessionStorage.setItem(RECHECK,run.token);
    sessionStorage.removeItem(BG_REPAIR_KEY);bgRepairInfo=null;
    clearReview();await persist();refresh();msg('Returned to read-only recheck without submitting.');
  }
  $('stableMonitor').onclick=openStableMonitor;
  $('repair').onclick=()=>startBgRepair().catch(e=>msg(e.message,true));`,
      'assistant.js processRecheck & startBgRepair()'
    );

    out = replaceOnce(
      out,
      `      if(data[KEY]&&Array.isArray(data[KEY].rows)){state=data[KEY];if(state.settings?.collector){const cOnly=collectorCodeOnly(state.settings.collector);state.settings.collector=cOnly||(/^na$/i.test(String(state.settings.collector).replace(/\\s+/g,''))?'1':state.settings.collector);}}
      workspaceRevision=Number(state.writeRevision)||0;`,
      `      if(data[KEY]&&Array.isArray(data[KEY].rows)){state=data[KEY];if(state.settings?.collector){const cOnly=collectorCodeOnly(state.settings.collector);state.settings.collector=cOnly||(/^na$/i.test(String(state.settings.collector).replace(/\\s+/g,''))?'1':state.settings.collector);}}
      workspaceRevision=Number(state.writeRevision)||0;
      try{
        const bgCheck=await chrome.runtime.sendMessage({type:'EV_CHECK_REPAIR_TAB'});
        if(bgCheck?.isRepairTab&&bgCheck.job&&state.recheck?.repairing&&state.recheck.token===bgCheck.job.token){
          bgRepairInfo=bgCheck.job;
          state.index=bgCheck.job.index;
          sessionStorage.setItem(BG_REPAIR_KEY,bgCheck.job.token);
        }
      }catch{}`,
      'assistant.js init() EV_CHECK_REPAIR_TAB'
    );

    out = replaceOnce(
      out,
      `      restored=true;renderAutoSave();renderAutoApprove();renderAutoRemit();showPrefs();setView(sessionStorage.getItem(VIEW)|| (recheckMode?'verify':state.pendingSave||state.recheck?.repairing||sessionStorage.getItem(AUTO)?'entry':'home'));`,
      `      restored=true;renderAutoSave();renderAutoApprove();renderAutoRemit();renderAutoRepair();showPrefs();setView(bgRepairActive()?'entry':(sessionStorage.getItem(VIEW)|| (recheckMode?'verify':state.pendingSave||state.recheck?.repairing||sessionStorage.getItem(AUTO)?'entry':'home')));`,
      'assistant.js init() renderAutoRepair & bgRepair view'
    );

    out = replaceOnce(
      out,
      `              }else{
                msg(count+' entries set to Approved. Click Submit on the portal.');
              }
            }
          }catch(e){msg(e.message,true);}
        }
        return;
      }`,
      `              }else{
                msg(count+' entries set to Approved. Click Submit on the portal.');
              }
            }else if(autoApproveMode&&!manualMode&&!staleContext&&!approvalBlocked()){
              msg('All entries already Approved! Opening Bill Collector Remittance…');
              setTimeout(()=>{if(!staleContext&&!approvalBlocked())goRemittance();},700);
            }
          }catch(e){
            if(/no\\s*records?\\s*found|no\\s*pending/i.test(document.body.innerText||'')&&autoApproveMode&&!manualMode&&!staleContext&&!approvalBlocked()){
              msg('No pending approvals found. Opening Bill Collector Remittance…');
              setTimeout(()=>{if(!staleContext&&!approvalBlocked())goRemittance();},700);
            }else{
              msg(e.message,true);
            }
          }
        }
        return;
      }`,
      'assistant.js APPROVAL_RESULTS auto-remit when no pending rows remain'
    );

    out = replaceOnce(
      out,
      `      if(same()){
        if(!state.settings?.collector||!state.settings?.book){try{await syncCollectors(true);}catch{}}
        if(sessionStorage.getItem(AUTO)===current()?.asmt){sessionStorage.removeItem(AUTO);await prepare();}
        else if(autoSaveMode&&current()&&!current().done&&!current().held){await prepare();}`,
      `      if(same()){
        if(!collectorCodeOnly(state.settings?.collector)||!state.settings?.book||!collectorCodeOnly(capturedGP?.collectorCode)){try{await syncCollectors(true);}catch{}}
        if(sessionStorage.getItem(AUTO)===current()?.asmt){sessionStorage.removeItem(AUTO);await prepare();}
        else if((autoSaveMode||bgRepairActive())&&current()&&!current().done&&!current().held){await prepare();}`,
      'assistant.js init() syncCollectors & bgRepair auto prepare'
    );

    out = replaceOnce(
      out,
      `  #homeScreen .home-footer { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
  #homeScreen .home-footer button { min-height:40px;font-size:11px; }`,
      `  #homeScreen .home-footer { display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px; }
  #homeScreen .home-footer button { min-height:38px;font-size:10px;padding:6px 4px; }
  .ev-update-banner { display:grid;gap:6px;padding:9px 11px;border-radius:10px;border:1px solid #93c5fd;background:#eff6ff;color:#1e3a8a; }
  .ev-update-banner strong { font-size:12px; }
  .ev-update-banner small { font-size:10px;color:#1e40af; }
  .ev-update-actions { display:flex;gap:6px; }
  .ev-update-actions a,.ev-update-actions button { flex:1;min-height:30px;border-radius:7px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer; }
  .ev-update-actions a { background:#0f4c81;color:#fff;border:0; }
  .ev-update-actions button { background:#fff;color:#1e3a8a;border:1px solid #bfdbfe; }`,
      'assistant.js GitHub update banner styles'
    );

    out = replaceOnce(
      out,
      `    <button id="pickExcel">↑ Excel ఫైల్ ఎంచుకోండి</button>`,
      `    <div id="evUpdateBanner" class="ev-update-banner hide" role="status"><strong id="evUpdateTitle">Update available</strong><small id="evUpdateNotes"></small><div class="ev-update-actions"><a id="evUpdateDownload" href="https://github.com/" target="_blank" rel="noopener">Download ZIP ↗</a><button id="evUpdateDismiss" type="button">Later</button></div></div>
    <button id="pickExcel">↑ Excel ఫైల్ ఎంచుకోండి</button>`,
      'assistant.js GitHub update banner markup'
    );

    out = replaceOnce(
      out,
      `    <div class="home-footer"><button id="manualMode">Manual Mode · Hide</button><button id="resetAll" title="Permanently clear all local assistant data">Reset All Data</button></div>`,
      `    <div class="home-footer"><button id="manualMode">Manual Mode</button><button id="checkUpdateBtn" type="button" title="Check GitHub Releases for latest version">Check Update</button><button id="resetAll" title="Permanently clear all local assistant data">Reset Data</button></div>`,
      'assistant.js Check Update footer button'
    );

    out = replaceOnce(
      out,
      `  $('resetAll').onclick=()=>resetAllData();`,
      `  $('resetAll').onclick=()=>resetAllData();
  let evUpdateDismissedVer='';
  async function checkGitHubUpdate(force=false){
    const btn=$('checkUpdateBtn');
    if(force&&btn){btn.disabled=true;btn.textContent='Checking…';}
    try{
      const r=await chrome.runtime.sendMessage({type:'EV_CHECK_GITHUB_UPDATE',force});
      if(!r?.ok){if(force)msg('Update check failed. Check internet or GitHub repo settings.',true);return;}
      if(!r.configured){if(force)msg('GitHub repo not configured yet. Set it in update-config.json.');return;}
      const safeHref=/^https:\\/\\/(?:github\\.com|objects\\.githubusercontent\\.com)\\//i.test(String(r.zipUrl||r.releaseUrl||''))?String(r.zipUrl||r.releaseUrl):'';
      if(r.hasUpdate&&safeHref&&evUpdateDismissedVer!==r.latestVersion){
        $('evUpdateTitle').textContent='New Update Available · v'+r.latestVersion+' (yours v'+r.currentVersion+')';
        $('evUpdateNotes').textContent=r.notes||'Click Download ZIP or run Update-E-Vedhika.bat, then Reload in chrome://extensions.';
        $('evUpdateDownload').setAttribute('href',safeHref);
        $('evUpdateBanner').classList.remove('hide');
        if(force)msg('New version v'+r.latestVersion+' found on GitHub!');
      }else{
        $('evUpdateBanner').classList.add('hide');
        if(force)msg('You are on the latest version (v'+r.currentVersion+').');
      }
    }catch{if(force)msg('Could not check GitHub updates right now.',true);}
    finally{if(force&&btn){btn.disabled=false;btn.textContent='Check Update';}}
  }
  $('checkUpdateBtn').onclick=()=>checkGitHubUpdate(true);
  $('evUpdateDismiss').onclick=()=>{$('evUpdateDismiss').dataset.x='1';const t=($('evUpdateTitle').textContent||'').match(/v(\\d+(?:\\.\\d+)*)/);if(t)evUpdateDismissedVer=t[1];$('evUpdateBanner').classList.add('hide');};
  setTimeout(()=>{checkGitHubUpdate(false).catch(()=>{});},2500);`,
      'assistant.js checkGitHubUpdate() helper and listeners'
    );

    out = replaceOnce(
      out,
      `  .ev-update-actions button { background:#fff;color:#1e3a8a;border:1px solid #bfdbfe; }`,
      `  .ev-update-actions button { background:#fff;color:#1e3a8a;border:1px solid #bfdbfe; }
  .ev-summary-box { display:grid;gap:6px;padding:10px 11px;border-radius:10px;border:1px solid #f59e0b;background:#fffbeb;color:#78350f; }
  .ev-summary-box.done-clean { border-color:#10b981;background:#ecfdf5;color:#065f46; }
  .ev-summary-head { display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;font-weight:700; }
  .ev-summary-count { font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;white-space:nowrap; }
  .ev-summary-box.done-clean .ev-summary-count { background:#d1fae5;color:#065f46;border-color:#6ee7b7; }
  .ev-summary-stats { font-size:11px;line-height:1.45;color:inherit;font-weight:600; }
  .ev-summary-reasons { display:grid;gap:3px;padding:5px 7px;border-radius:7px;background:rgba(254,243,199,.7);border:1px solid rgba(245,158,11,.35);font-size:10.5px;line-height:1.35;color:#78350f; }
  .ev-summary-list { display:grid;gap:4px;max-height:155px;overflow:auto;padding-top:4px;border-top:1px dashed rgba(146,64,14,.3); }
  .ev-summary-item { font-size:10.5px;line-height:1.35;padding:4px 6px;border-radius:6px;background:rgba(255,255,255,.84);border:1px solid rgba(245,158,11,.25);color:#451a03; }
  .ev-summary-item strong { color:#7c2d12; }
  .ev-summary-copy { min-height:28px;font-size:10.5px;font-weight:700;border-radius:6px;border:1px solid #f59e0b;background:#fff;color:#92400e;cursor:pointer;padding:3px 8px; }
  .ev-summary-copy:hover { background:#fef3c7; }`,
      'assistant.js entry summary box CSS'
    );

    out = replaceOnce(
      out,
      `  <button id="export">Export entry progress</button><button id="returnRecheck" class="hide">Return to Recheck without Save</button>`,
      `  <div id="entrySummaryBox" class="ev-summary-box hide" role="status"><div class="ev-summary-head"><span id="entrySummaryTitle">Run Summary</span><span id="entrySummaryCount" class="ev-summary-count">0 skipped</span></div><div id="entrySummaryStats" class="ev-summary-stats"></div><div id="entrySummaryReasons" class="ev-summary-reasons hide"></div><div id="entrySummaryList" class="ev-summary-list hide"></div><button id="entrySummaryCopy" type="button" class="ev-summary-copy hide">Copy summary &amp; reasons</button></div>
  <button id="export">Export entry progress</button><button id="returnRecheck" class="hide">Return to Recheck without Save</button>`,
      'assistant.js entry summary box HTML'
    );

    out = replaceOnce(
      out,
      `      :\`Entry \${index+1}/\${state.rows.length} • Recorded: \${count} • Held: \${held} • Remaining: \${state.rows.length-count-held}\${r.done?' • Saved':r.held?' • Held':''}\`;`,
      `      :\`Entry \${index+1}/\${state.rows.length} • Recorded: \${count} • \${(()=>{const ae=state.rows.filter(x=>x.held&&!x.done&&x.heldKind==='already_entered').length;return ae>0?'Already Entered: '+ae+(held>ae?' • Other Held: '+(held-ae):''):'Skipped/Held: '+held;})()} • Remaining: \${state.rows.length-count-held}\${r.done?' • Saved':r.held?(r.heldKind==='already_entered'?' • Already Entered':' • Skipped/Held'):''}\`;`,
      'assistant.js displayRow already-entered count label'
    );

    out = replaceOnce(
      out,
      `    if(!state.settings?.date)$('prefs').open=true;renderRegisterImport();renderAudit();renderRecheck();setView(screen);if(batchRunning())buttons();`,
      `    if(!state.settings?.date)$('prefs').open=true;renderEntrySummary();renderRegisterImport();renderAudit();renderRecheck();setView(screen);if(batchRunning())buttons();`,
      'assistant.js refresh calls renderEntrySummary'
    );

    out = replaceOnce(
      out,
      `  async function finishAndAdvance(held=false){
    const r=current(),wasBatch=!!state.pendingSave?.batchId;
    if(recheckMode||!r||r.done||HTAXTools.unfinished(state)&&!state.recheck?.repairing)return msg('No current pending assessment.',true);
    if(wasBatch&&(state.pendingSave.batchId!==state.verifiedBatch?.id||state.pendingSave.asmt!==r.asmt||state.pendingSave.receipt!==r.receipt||EVExtras.rupees(state.pendingSave.amount)!==EVExtras.rupees(r.expectedAmount))){pauseBatch();return msg('Batch result identifiers differ. Verify the official register.',true);}
    if(state.pendingSave&&(held||state.pendingSave.token!==sessionStorage.getItem(PENDING)))return msg('Pending Save needs exact verification. Use Recover interrupted Save.',true);
    if(held){if(!portalPending())return msg('No matching pending message.',true);r.held=true;}`,
      `  function readDueOptionTexts(){
    const norm=t=>String(t??'').replace(/[\\u00a0_]+/g,' ').replace(/\\s+/g,' ').trim();
    const hasDate=t=>/\\d{2}[\\/.\\u2212-]\\d{2}[\\/.\\u2212-]\\d{4}/.test(t);
    const isHeader=t=>/^Period\\s*from\\b/i.test(t);
    const lists=[...document.querySelectorAll('select')].filter(selectControl).map(el=>
      [...el.options].map(o=>norm(o.textContent)).filter(o=>o&&!isHeader(o))
    ).filter(opts=>opts.some(hasDate));
    if(lists.length===1)return lists[0];
    if(lists.length>1){
      const all=lists.flat().filter(hasDate);
      if(all.length)return all;
    }
    const fallback=[];
    for(const el of document.querySelectorAll('select,textarea,pre')){
      if(el instanceof HTMLSelectElement){
        for(const o of el.options){const t=norm(o.textContent);if(t&&!isHeader(t)&&hasDate(t))fallback.push(t);}
      }else if(visible(el)){
        const raw=el instanceof HTMLTextAreaElement?el.value:(el.textContent||'');
        for(const line of String(raw).split(/[\\r\\n]+/)){const t=norm(line);if(t&&!isHeader(t)&&hasDate(t))fallback.push(t);}
      }
    }
    return fallback;
  }
  function isAdvOnlyOption(text){
    const t=String(text??'').replace(/[\\u00a0_]+/g,' ').replace(/\\s+/g,' ').trim();
    return /(?:-|–|—|\\s)*\\(\\s*(?:advonly|adv|advance|advance\\s*only)\\s*\\)\\s*$/i.test(t);
  }
  function isFutureOnlyPeriod(text,year){
    const t=String(text??'').replace(/[\\u00a0_]+/g,' ').replace(/\\s+/g,' ').trim();
    if(ReceiptAudit.periodMatches(t,year))return false;
    const m=t.match(/01[\\/.\\u2212-]04[\\/.\\u2212-](\\d{4})(?![0-9])/);
    return !!(m&&Number(m[1])>year);
  }
  function detectAlreadyEnteredOnForm(){
    if(!same())return null;
    const year=ReceiptAudit.fiscalYear();
    const label=ReceiptAudit.fiscalLabel(year);
    const nextLabel=ReceiptAudit.fiscalLabel(year+1);
    const dueOpts=readDueOptionTexts();
    const bodyText=String(document.body?.innerText||'').replace(/[\\u00a0]+/g,' ').replace(/\\s+/g,' ').trim();
    const cls=ReceiptAudit.classifyStatus(bodyText,dueOpts,year);
    if(/Current\\s+Remitted$/i.test(cls.status)){
      return {kind:'already_entered',status:cls.status,reason:'Already entered before us — '+label+' Current Remitted (only '+nextLabel+' advance due available; no '+label+' current due)'};
    }
    if(cls.status==='No dues / paid message'){
      return {kind:'already_entered',status:cls.status,reason:'Already paid / No dues outstanding on portal'};
    }
    if(cls.status==='Approval/remittance pending'){
      return {kind:'pending',status:cls.status,reason:'Already entered before us — Approval / Unremitted Collection Pending'};
    }
    const dateOpts=dueOpts.filter(o=>/\\d{2}[\\/.\\u2212-]\\d{2}[\\/.\\u2212-]\\d{4}/.test(o));
    const hasCurrentYear=dateOpts.some(o=>ReceiptAudit.periodMatches(o,year)&&!isAdvOnlyOption(o));
    const allFutureAdv=dateOpts.length>0&&!hasCurrentYear&&dateOpts.every(o=>isAdvOnlyOption(o)&&isFutureOnlyPeriod(o,year));
    const notPaidFlag=/\\b(?:not\\s+paid|unpaid|not\\s+remitted)\\b/i.test(bodyText);
    const hasCurrentRemitted=/\\bCurrent\\s+Remitted\\b/i.test(bodyText)&&!notPaidFlag;
    if(hasCurrentRemitted&&(allFutureAdv||(dateOpts.length===0&&/\\(\\s*advonly\\s*\\)/i.test(bodyText)&&!ReceiptAudit.periodMatches(bodyText,year)))){
      return {kind:'already_entered',status:label+' Current Remitted',reason:'Already entered before us — '+label+' Current Remitted (only '+nextLabel+' advance due available; no '+label+' current due)'};
    }
    if(/Assessee\\s+Details/i.test(bodyText)&&/Due\\s+Details/i.test(bodyText)&&!notPaidFlag&&allFutureAdv){
      return {kind:'already_entered',status:label+' No Current Due (Advance Only)',reason:'Already entered before us — No '+label+' current due on portal (only '+nextLabel+' advance / advonly available)'};
    }
    return null;
  }
  function entrySummaryData(){
    const rows=state.rows||[];
    const recorded=rows.filter(x=>x.done).length;
    const skipped=rows.filter(x=>x.held&&!x.done);
    const alreadyEnteredRows=skipped.filter(x=>x.heldKind==='already_entered'||/already\\s+entered|current\\s+remitted|no\\s+dues|advonly/i.test(String(x.heldReason||'')));
    const pendingRows=skipped.filter(x=>!alreadyEnteredRows.includes(x)&&(x.heldKind==='pending'||/approval|unremitted|pending/i.test(String(x.heldReason||''))));
    const otherSkipped=skipped.length-alreadyEnteredRows.length-pendingRows.length;
    const reasonMap=new Map();
    for(const row of skipped){
      const reason=String(row.heldReason||'Skipped / Held on portal').trim();
      const entry=reasonMap.get(reason)||{reason,count:0,asmts:[]};
      entry.count++;
      entry.asmts.push(row.asmt);
      reasonMap.set(reason,entry);
    }
    const reasonGroups=[...reasonMap.values()].sort((a,b)=>b.count-a.count);
    const remaining=rows.length-recorded-skipped.length;
    const finished=rows.length>0&&remaining===0;
    return {total:rows.length,recorded,skipped,alreadyEntered:alreadyEnteredRows.length,pendingHeld:pendingRows.length,otherSkipped,reasonGroups,remaining,finished};
  }
  function buildSummaryCopyText(){
    const s=entrySummaryData();
    const lines=[
      'E-Vedhika Tax Entry Summary'+(state.gpName?' — '+state.gpName:''),
      'Total: '+s.total+' | Recorded: '+s.recorded+' | Already Entered (Before Us): '+s.alreadyEntered+' | Approval Pending: '+s.pendingHeld+(s.otherSkipped>0?' | Other Skipped: '+s.otherSkipped:'')+' | Remaining: '+s.remaining,
    ];
    if(s.reasonGroups.length){
      lines.push('','Reasons Count:');
      for(const g of s.reasonGroups)lines.push('- '+g.reason+': '+g.count+' (Asmt: '+g.asmts.join(', ')+')');
    }
    if(s.skipped.length){
      lines.push('','Skipped Assessment Details:');
      for(const row of s.skipped)lines.push('- Asmt '+row.asmt+(row.receipt?' (Rcpt '+row.receipt+')':'')+': '+(row.heldReason||'Skipped / Held on portal'));
    }
    return lines.join('\\n');
  }
  function renderEntrySummary(){
    const box=$('entrySummaryBox');if(!box)return;
    const s=entrySummaryData();
    const show=s.total>0&&(s.finished||s.skipped.length>0);
    box.classList.toggle('hide',!show);
    if(!show)return;
    box.classList.toggle('done-clean',s.finished&&s.skipped.length===0);
    $('entrySummaryTitle').textContent=s.finished?'Final Entry Summary':'Skipped / Already Entered';
    $('entrySummaryCount').textContent=s.alreadyEntered>0
      ?s.alreadyEntered+' already entered'+(s.skipped.length>s.alreadyEntered?' · '+s.skipped.length+' total':'')
      :s.skipped.length+' skipped';
    const parts=['Recorded: '+s.recorded+'/'+s.total,'Already entered (before us): '+s.alreadyEntered];
    if(s.pendingHeld>0)parts.push('Approval pending: '+s.pendingHeld);
    if(s.otherSkipped>0)parts.push('Other skipped: '+s.otherSkipped);
    if(!s.finished)parts.push('Remaining: '+s.remaining);
    $('entrySummaryStats').textContent=parts.join(' • ');
    const reasonsBox=$('entrySummaryReasons');
    if(reasonsBox){
      reasonsBox.replaceChildren();
      reasonsBox.classList.toggle('hide',!s.reasonGroups.length);
      for(const g of s.reasonGroups){
        const line=document.createElement('div');
        line.textContent=g.reason+' — '+g.count+' '+(g.count===1?'assessment':'assessments');
        reasonsBox.appendChild(line);
      }
    }
    const list=$('entrySummaryList');
    list.replaceChildren();
    list.classList.toggle('hide',!s.skipped.length);
    for(const row of s.skipped){
      const item=document.createElement('div');
      item.className='ev-summary-item';
      const head=document.createElement('strong');
      head.textContent='Asmt '+row.asmt+(row.receipt?' (Rcpt '+row.receipt+')':'')+': ';
      item.appendChild(head);
      item.appendChild(document.createTextNode(row.heldReason||'Skipped / Held on portal'));
      list.appendChild(item);
    }
    const copyBtn=$('entrySummaryCopy');
    if(copyBtn){
      copyBtn.classList.toggle('hide',!s.skipped.length);
      copyBtn.onclick=async()=>{
        try{
          await navigator.clipboard.writeText(buildSummaryCopyText());
          copyBtn.textContent='Copied summary!';
          setTimeout(()=>{copyBtn.textContent='Copy summary & reasons';},1600);
        }catch{
          copyBtn.textContent='Copy failed — use Export CSV';
          setTimeout(()=>{copyBtn.textContent='Copy summary & reasons';},2000);
        }
      };
    }
    const rBox=$('recheckSkipSummary');
    if(rBox){
      const rShow=s.total>0&&s.skipped.length>0;
      rBox.classList.toggle('hide',!rShow);
      if(rShow){
        $('recheckSkipTitle').textContent='Skipped / Already Entered Summary';
        $('recheckSkipCount').textContent=s.alreadyEntered>0
          ?s.alreadyEntered+' already entered'+(s.skipped.length>s.alreadyEntered?' · '+s.skipped.length+' total':'')
          :s.skipped.length+' skipped';
        $('recheckSkipStats').textContent=parts.join(' • ');
        const rReasons=$('recheckSkipReasons');
        rReasons.replaceChildren();
        rReasons.classList.toggle('hide',!s.reasonGroups.length);
        for(const g of s.reasonGroups){
          const line=document.createElement('div');
          line.textContent=g.reason+' — '+g.count+' '+(g.count===1?'assessment':'assessments');
          rReasons.appendChild(line);
        }
        const rList=$('recheckSkipList');
        rList.replaceChildren();
        rList.classList.toggle('hide',!s.skipped.length);
        for(const row of s.skipped){
          const item=document.createElement('div');
          item.className='ev-summary-item';
          const head=document.createElement('strong');
          head.textContent='Asmt '+row.asmt+(row.receipt?' (Rcpt '+row.receipt+')':'')+': ';
          item.appendChild(head);
          item.appendChild(document.createTextNode(row.heldReason||'Skipped / Held on portal'));
          rList.appendChild(item);
        }
      }
    }
  }
  function summaryCompletionText(){
    const s=entrySummaryData();
    const totPaise=(state.activity||[]).filter(a=>state.rows.some(x=>x.done&&x.asmt===a.asmt&&x.receipt===a.receipt)).reduce((acc,a)=>acc+(EVExtras.rupees(a.amount)||0),0);
    const amtPart=totPaise>0?' · Total ₹'+(totPaise/100).toLocaleString('en-IN',{minimumFractionDigits:2}):'';
    const parts=['Recorded: '+s.recorded+'/'+s.total,'Already entered (before us): '+s.alreadyEntered];
    if(s.pendingHeld>0)parts.push('Approval pending: '+s.pendingHeld);
    if(s.otherSkipped>0)parts.push('Other skipped: '+s.otherSkipped);
    return parts.join(', ')+amtPart+'.';
  }
  async function skipAlreadyEnteredAndAdvance(reason,kind='already_entered'){
    const r=current();
    if(recheckMode||!r||r.done||state.pendingSave)return false;
    evAutoFailKey='';
    r.held=true;
    r.heldKind=kind;
    r.heldReason=reason;
    r.heldAt=Date.now();
    const repair=state.recheck;
    if(repair?.repairing&&repair.index===state.index){
      delete repair.results[repair.index];
      repair.repairing=false;repair.running=true;
      if(bgRepairActive()){
        await persist();
        sessionStorage.removeItem(BG_REPAIR_KEY);
        await chrome.runtime.sendMessage({type:'EV_REPAIR_TAB_DONE',token:repair.token,index:repair.index,asmt:r.asmt}).catch(()=>{});
        return true;
      }
      recheckMode=true;setView('verify');sessionStorage.setItem(RECHECK,repair.token);
      await persist();
      await recheckNavigate(true);
      return true;
    }
    const next=state.rows.findIndex((x,i)=>i>state.index&&!x.done&&!x.held);
    if(next<0){
      pauseBatch();await persist();refresh();
      const s=entrySummaryData();
      const summaryLine=summaryCompletionText();
      notifySmart(s.remaining>0?'Tax Entry Paused · '+(state.gpName||'GP'):'Tax Entry Completed · '+(state.gpName||'GP'),summaryLine+(completedPlan()?' Starting Recheck…':''));
      if(completedPlan()&&!manualMode&&!staleContext&&!HTAXTools.unfinished(state)&&!state.recheck?.repairing){
        msg('Tax Entry completed! '+summaryLine+' Starting automatic Recheck…');
        await startCompletedPlanCheck();
        return true;
      }
      msg((s.remaining>0?'End of queue reached ('+s.remaining+' earlier remaining). ':'Completed! ')+summaryLine+(s.skipped.length?' See summary reasons above or click Copy summary / Export CSV.':''));
      $('entrySummaryBox')?.scrollIntoView({block:'nearest'});
      return true;
    }
    state.index=next;await persist();refresh();
    msg('Asmt '+r.asmt+' skipped — '+reason+'. Opening next assessment…');
    if(!current().receipt)return msg('Next assessment requires an authorized receipt number.');
    await open();
    return true;
  }
  async function finishAndAdvance(held=false){
    const r=current(),wasBatch=!!state.pendingSave?.batchId;
    if(recheckMode||!r||r.done||HTAXTools.unfinished(state)&&!state.recheck?.repairing)return msg('No current pending assessment.',true);
    if(wasBatch&&(state.pendingSave.batchId!==state.verifiedBatch?.id||state.pendingSave.asmt!==r.asmt||state.pendingSave.receipt!==r.receipt||EVExtras.rupees(state.pendingSave.amount)!==EVExtras.rupees(r.expectedAmount))){pauseBatch();return msg('Batch result identifiers differ. Verify the official register.',true);}
    if(state.pendingSave&&(held||state.pendingSave.token!==sessionStorage.getItem(PENDING)))return msg('Pending Save needs exact verification. Use Recover interrupted Save.',true);
    if(held){if(!portalPending())return msg('No matching pending message.',true);r.held=true;r.heldKind=r.heldKind||'pending';r.heldReason=r.heldReason||'Already entered before us — Approval / Unremitted Collection Pending';r.heldAt=r.heldAt||Date.now();} `,
      'assistant.js already-entered detection, skip helper, summary card, reason counts & copy button'
    );

    out = replaceOnce(
      out,
      `      const recCount=state.rows.filter(x=>x.done).length,heldCount=state.rows.filter(x=>x.held&&!x.done).length;
      const totPaise=(state.activity||[]).filter(a=>state.rows.some(x=>x.done&&x.asmt===a.asmt&&x.receipt===a.receipt)).reduce((s,a)=>s+(EVExtras.rupees(a.amount)||0),0);
      notifySmart('Tax Entry Completed · '+(state.gpName||'GP'),recCount+' recorded, '+heldCount+' held'+(totPaise>0?' · Total ₹'+(totPaise/100).toLocaleString('en-IN',{minimumFractionDigits:2}):'')+'.');
      if(recordedPlan())return startCompletedPlanCheck();
      return msg(held?'Held for verification. No later pending assessment.':'Recorded. No later pending assessment.');`,
      `      const s=entrySummaryData();
      const summaryLine=summaryCompletionText();
      notifySmart('Tax Entry Completed · '+(state.gpName||'GP'),summaryLine+(completedPlan()?' Starting Recheck…':''));
      if(completedPlan()&&!manualMode&&!staleContext&&!HTAXTools.unfinished(state)&&!state.recheck?.repairing){
        msg('Tax Entry completed! '+summaryLine+' Starting automatic Recheck…');
        return startCompletedPlanCheck();
      }
      $('entrySummaryBox')?.scrollIntoView({block:'nearest'});
      return msg('Completed! '+summaryLine+(s.skipped.length?' See skipped reasons above or click Export entry progress.':''));`,
      'assistant.js finishAndAdvance auto-starts Recheck on completedPlan()'
    );

    out = replaceOnce(
      out,
      `    if(!ready()){pauseBatch();buttons();return msg('Assessment or receipt unavailable, or a prior result is unverified.',true);}
    capturePrefs();const {collector,book,date}=state.settings;`,
      `    if(!ready()){pauseBatch();buttons();return msg('Assessment or receipt unavailable, or a prior result is unverified.',true);}
    if(!recheckMode&&!state.pendingSave&&!manualMode){
      const alreadyPre=detectAlreadyEnteredOnForm();
      if(alreadyPre&&(automatic||autoSaveMode||bgRepairActive())){
        await skipAlreadyEnteredAndAdvance(alreadyPre.reason,alreadyPre.kind);
        return;
      }
    }
    capturePrefs();const {collector,book,date}=state.settings;`,
      'assistant.js prepare() auto-skip already-entered before settings check'
    );

    out = replaceOnce(
      out,
      `      if(portalPending()){
        pauseBatch();buttons();sessionStorage.removeItem(AUTO);msg('Approval/unremitted collection pending on portal. Use Next or Recheck & Verify.');return;
      }`,
      `      if(portalPending()){
        if(!manualMode&&!staleContext&&!state.pendingSave&&(autoSaveMode||batchRunning())&&current()&&!current().done&&!current().held){
          sessionStorage.removeItem(AUTO);
          await skipAlreadyEnteredAndAdvance('Already entered before us — Approval / Unremitted Collection Pending','pending');
          return;
        }
        pauseBatch();buttons();sessionStorage.removeItem(AUTO);msg('Approval/unremitted collection pending on portal. Use Next or Recheck & Verify.');return;
      }`,
      'assistant.js init() auto-skip portalPending in auto mode'
    );

    out = replaceOnce(
      out,
      `      if(same()){
        if(!collectorCodeOnly(state.settings?.collector)||!state.settings?.book||!collectorCodeOnly(capturedGP?.collectorCode)){try{await syncCollectors(true);}catch{}}
        if(sessionStorage.getItem(AUTO)===current()?.asmt){sessionStorage.removeItem(AUTO);await prepare();}
        else if((autoSaveMode||bgRepairActive())&&current()&&!current().done&&!current().held){await prepare();}`,
      `      if(same()){
        if(!manualMode&&!staleContext&&!state.pendingSave&&(autoSaveMode||batchRunning()||bgRepairActive())&&current()&&!current().done&&!current().held){
          let already=detectAlreadyEnteredOnForm();
          if(!already&&(document.readyState!=='complete'||readDueOptionTexts().length===0)){
            for(let w=0;w<3&&!already;w++){await wait(250);already=detectAlreadyEnteredOnForm();}
          }
          if(already){
            sessionStorage.removeItem(AUTO);
            await skipAlreadyEnteredAndAdvance(already.reason,already.kind);
            return;
          }
        }
        if(!collectorCodeOnly(state.settings?.collector)||!state.settings?.book||!collectorCodeOnly(capturedGP?.collectorCode)){try{await syncCollectors(true);}catch{}}
        if(sessionStorage.getItem(AUTO)===current()?.asmt){sessionStorage.removeItem(AUTO);await prepare();}
        else if((autoSaveMode||bgRepairActive())&&current()&&!current().done&&!current().held){await prepare();}`,
      'assistant.js init() auto-skip already-entered on same()'
    );

    out = replaceOnce(
      out,
      `  $('export').onclick=()=>{const lines=['Asmt No,Receipt No,Status',...state.rows.map(r=>[r.asmt,r.receipt,r.done?'Recorded':r.held?'Approval/Remittance Pending':'Remaining'].join(','))];const url=URL.createObjectURL(new Blob([lines.join('\\r\\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='HTAX_Progress.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};`,
      `  $('export').onclick=()=>{const esc=v=>{const t=String(v??'');const safe=/^[=+\\-@]/.test(t)?"'"+t:t;return '"'+safe.replace(/"/g,'""')+'"';};const s=entrySummaryData();const lines=['Asmt No,Receipt No,Status,Reason',...state.rows.map(r=>[esc(r.asmt),esc(r.receipt),esc(r.done?'Recorded':r.held?(r.heldKind==='already_entered'?'Already Entered (Skipped)':r.heldKind==='pending'?'Approval/Remittance Pending':'Skipped/Held'):'Remaining'),esc(r.done?'':r.held?(r.heldReason||'Skipped / Held on portal'):'')].join(',')),'',[esc('SUMMARY'),esc('Total: '+s.total),esc('Recorded: '+s.recorded),esc('Already Entered (Before Us): '+s.alreadyEntered)].join(','),[esc('SUMMARY'),esc('Approval Pending: '+s.pendingHeld),esc('Other Skipped: '+s.otherSkipped),esc('Remaining: '+s.remaining)].join(','),...(s.reasonGroups.length?['',[esc('REASON BREAKDOWN'),esc('Count'),esc('Assessments'),esc('Reason')].join(','),...s.reasonGroups.map(g=>[esc(''),esc(g.count),esc(g.asmts.join(', ')),esc(g.reason)].join(','))]:[])];const url=URL.createObjectURL(new Blob([lines.join('\\r\\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='HTAX_Progress.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};`,
      'assistant.js export CSV includes Reason, already-entered count & reason breakdown'
    );
  } else if (cleanName === 'background.js') {
    out = replaceOnce(
      out,
      `function portalSender(sender){return sender.id===chrome.runtime.id&&!!sender.tab&&sender.frameId===0&&sender.url?.startsWith('https://epanchayat.telangana.gov.in/htax/HTAX/');}`,
      `function portalSender(sender){return sender.id===chrome.runtime.id&&!!sender.tab&&/^https:\\/\\/epanchayat\\.telangana\\.gov\\.in\\/htax\\//i.test(sender.url||'');}`,
      'background.js portalSender frame-safe'
    );

    out = replaceOnce(
      out,
      `const managementSender=sender=>sender.id===chrome.runtime.id&&[chrome.runtime.getURL('management.html'),chrome.runtime.getURL('management.html')+'#validation'].includes(sender.url);`,
      `const managementSender=sender=>sender.id===chrome.runtime.id&&String(sender.url||'').startsWith(chrome.runtime.getURL('management.html'));`,
      'background.js managementSender'
    );

    out = replaceOnce(
      out,
      `// The extension toolbar icon controls the on-page assistant. The Chrome side
// panel is only opened by the explicitly requested Recheck Monitor command.
function configureToolbar(){return chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:false}).catch(()=>{});}
configureToolbar();
chrome.runtime.onInstalled?.addListener(()=>{configureToolbar();});`,
      `// Side panel is disabled; toolbar clicks always control the in-page assistant only.
function configureToolbar(){return Promise.resolve();}
configureToolbar();`,
      'background.js disable sidePanel behavior'
    );

    out = replaceOnce(
      out,
      `async function runToolbarAction(tab,openOnly){
  if(chrome.sidePanel.close&&Number.isInteger(tab.windowId)){
    try{await chrome.sidePanel.close({windowId:tab.windowId});}catch{}
  }
  let title='E-Vedhika HTAX Assistant — click to open or hide';
  let delivered=false;
  try{
    const response=await chrome.tabs.sendMessage(tab.id,{type:'EV_TOGGLE_ASSISTANT',openOnly},{frameId:0});
    if(response?.ok){
      delivered=true;
      title=response.hidden?'E-Vedhika — click or double-click to open Assistant':'E-Vedhika — click to hide; double-click to keep open';
    }
  }catch{}
  if(!delivered){
    try{
      const frames=await chrome.webNavigation?.getAllFrames?.({tabId:tab.id});
      if(Array.isArray(frames)){
        for(const fr of frames){
          if(fr.frameId===0)continue;
          try{
            const r=await chrome.tabs.sendMessage(tab.id,{type:'EV_TOGGLE_ASSISTANT',openOnly},{frameId:fr.frameId});
            if(r?.ok){delivered=true;break;}
          }catch{}
        }
      }
    }catch{}
  }
  if(!delivered){
    title='Opening E-Vedhika Monitor…';
    try{if(tab?.windowId!=null)await chrome.sidePanel.open({windowId:tab.windowId});}catch{}
  }
  try{await chrome.action.setTitle({tabId:tab.id,title});}catch{}
}`,
      `async function runToolbarAction(tab,openOnly){
  let title='E-Vedhika HTAX Assistant — click to open or hide';
  let delivered=false;
  try{
    const response=await chrome.tabs.sendMessage(tab.id,{type:'EV_TOGGLE_ASSISTANT',openOnly},{frameId:0});
    if(response?.ok){
      delivered=true;
      title=response.hidden?'E-Vedhika — click or double-click to open Assistant':'E-Vedhika — click to hide; double-click to keep open';
    }
  }catch{}
  if(!delivered){
    try{
      const frames=await chrome.webNavigation?.getAllFrames?.({tabId:tab.id});
      if(Array.isArray(frames)){
        const score=u=>/\\/htax\\/(?:HTAX\\/|ViewPrisMastersAction\\.do)|deptLoginVerified/i.test(u||'')?0:1;
        const ordered=[...frames].sort((a,b)=>score(a.url)-score(b.url));
        for(const fr of ordered){
          if(fr.frameId===0)continue;
          try{
            const r=await chrome.tabs.sendMessage(tab.id,{type:'EV_TOGGLE_ASSISTANT',openOnly},{frameId:fr.frameId});
            if(r?.ok){
              delivered=true;
              title=r.hidden?'E-Vedhika — click or double-click to open Assistant':'E-Vedhika — click to hide; double-click to keep open';
              break;
            }
          }catch{}
        }
      }
    }catch{}
  }
  if(!delivered){
    title='Refresh HTAX portal page (Ctrl+R), then click EV icon';
    try{await chrome.action.setBadgeText({tabId:tab.id,text:'R'});await chrome.action.setBadgeBackgroundColor({tabId:tab.id,color:'#b45309'});}catch{}
  }else{
    try{await chrome.action.setBadgeText({tabId:tab.id,text:''});}catch{}
  }
  try{await chrome.action.setTitle({tabId:tab.id,title});}catch{}
}`,
      'background.js runToolbarAction no sidePanel'
    );

    out = replaceOnce(
      out,
      `  if(message?.type==='EV_OPEN_RECHECK_MONITOR'&&portalSender(sender)){
    chrome.sidePanel.open({windowId:sender.tab.windowId}).then(()=>respond({ok:true}),e=>respond({ok:false,error:String(e.message||e)}));return true;
  }`,
      `  if(message?.type==='EV_OPEN_RECHECK_MONITOR'&&portalSender(sender)){
    respond({ok:false,error:'Side Panel is disabled. Use the in-page Assistant directly.'});return true;
  }
  if(message?.type==='EV_REPAIR_IN_BACKGROUND_TAB'&&portalSender(sender)){
    (async()=>{
      const created=await chrome.tabs.create({url:message.url,active:false,windowId:sender.tab.windowId,openerTabId:sender.tab.id});
      const job={recheckTabId:sender.tab.id,repairTabId:created.id,token:message.token||'',asmt:message.asmt||'',index:message.index,activationId:message.activationId||'',startedAt:Date.now()};
      await chrome.storage.local.set({evBgRepairJob:job});
      return {ok:true,repairTabId:created.id};
    })().then(respond,e=>respond({ok:false,error:String(e.message||e)}));
    return true;
  }
  if(message?.type==='EV_CHECK_REPAIR_TAB'&&portalSender(sender)){
    (async()=>{
      const d=await chrome.storage.local.get('evBgRepairJob');
      const job=d.evBgRepairJob;
      if(job&&job.repairTabId===sender.tab.id)return {ok:true,isRepairTab:true,job};
      return {ok:true,isRepairTab:false};
    })().then(respond,e=>respond({ok:false,isRepairTab:false,error:String(e.message||e)}));
    return true;
  }
  if(message?.type==='EV_REPAIR_TAB_DONE'&&portalSender(sender)){
    (async()=>{
      const d=await chrome.storage.local.get('evBgRepairJob');
      const job=d.evBgRepairJob;
      await chrome.storage.local.set({evBgRepairJob:null});
      if(sender.tab?.id!=null){try{await chrome.tabs.remove(sender.tab.id);}catch{}}
      if(job?.recheckTabId!=null){
        try{await chrome.tabs.update(job.recheckTabId,{active:true});}catch{}
        const payload={type:'EV_RESUME_RECHECK_AFTER_REPAIR',token:message.token||job.token,index:message.index,asmt:message.asmt};
        let sent=false;
        try{const r=await chrome.tabs.sendMessage(job.recheckTabId,payload,{frameId:0});if(r?.ok)sent=true;}catch{}
        if(!sent){
          try{
            const frames=await chrome.webNavigation?.getAllFrames?.({tabId:job.recheckTabId});
            if(Array.isArray(frames)){
              for(const fr of frames){
                if(fr.frameId===0)continue;
                try{const r=await chrome.tabs.sendMessage(job.recheckTabId,payload,{frameId:fr.frameId});if(r?.ok){sent=true;break;}}catch{}
              }
            }
          }catch{}
        }
      }
      return {ok:true};
    })().then(respond,e=>respond({ok:false,error:String(e.message||e)}));
    return true;
  }
  if(message?.type==='EV_REPAIR_TAB_FAILED'&&portalSender(sender)){
    (async()=>{
      const d=await chrome.storage.local.get('evBgRepairJob');
      const job=d.evBgRepairJob;
      await chrome.storage.local.set({evBgRepairJob:null});
      if(sender.tab?.id!=null){try{await chrome.tabs.update(sender.tab.id,{active:true});}catch{}}
      if(job?.recheckTabId!=null){
        try{await chrome.tabs.sendMessage(job.recheckTabId,{type:'EV_REPAIR_TAB_FAILED',token:message.token||job.token,error:message.error||''});}catch{}
      }
      return {ok:true};
    })().then(respond,e=>respond({ok:false,error:String(e.message||e)}));
    return true;
  }
  if(message?.type==='EV_CHECK_GITHUB_UPDATE'&&portalSender(sender)){
    (async()=>{
      const curVer=String(chrome.runtime.getManifest?.().version||'0.0.0').trim();
      const cmpVer=(a,b)=>{
        const pa=String(a||'').replace(/^v/i,'').split('.').map(x=>parseInt(x,10)||0);
        const pb=String(b||'').replace(/^v/i,'').split('.').map(x=>parseInt(x,10)||0);
        for(let i=0;i<Math.max(pa.length,pb.length);i++){
          const da=pa[i]||0,db=pb[i]||0;
          if(da>db)return 1;if(da<db)return -1;
        }
        return 0;
      };
      const cfgResp=await fetch(chrome.runtime.getURL('update-config.json'));
      const cfg=await cfgResp.json();
      const owner=String(cfg?.owner||'').trim().replace(/[^a-zA-Z0-9._-]/g,'').replace(/\\.+$/,'');
      const repo=String(cfg?.repo||'').trim().replace(/[^a-zA-Z0-9._-]/g,'').replace(/\\.+$/,'');
      if(!owner||owner==='YOUR_GITHUB_USERNAME'||!repo)return {ok:true,configured:false,currentVersion:curVer,hasUpdate:false};
      const cacheKey='evUpdateCheckV1';
      if(!message.force){
        const cached=(await chrome.storage.local.get(cacheKey))[cacheKey];
        if(cached&&cached.repo===owner+'/'+repo&&Date.now()-(cached.checkedAt||0)<21600000){
          return {...cached,ok:true,configured:true,currentVersion:curVer,hasUpdate:cmpVer(cached.latestVersion,curVer)>0};
        }
      }
      const res=await fetch('https://api.github.com/repos/'+owner+'/'+repo+'/releases/latest',{headers:{Accept:'application/vnd.github+json'}});
      if(!res.ok)return {ok:false,configured:true,currentVersion:curVer,error:'GitHub status '+res.status};
      const rel=await res.json();
      const latestVersion=String(rel?.tag_name||'').replace(/^v/i,'').trim();
      const assetList=Array.isArray(rel?.assets)?rel.assets:[];
      const match=assetList.find(a=>a?.name===cfg.assetName)||assetList.find(a=>/\\.zip$/i.test(a?.name||''));
      const safeUrl=u=>/^https:\\/\\/(?:github\\.com|objects\\.githubusercontent\\.com)\\//i.test(String(u||''));
      const releaseUrl=safeUrl(rel?.html_url)?rel.html_url:'https://github.com/'+owner+'/'+repo+'/releases/latest';
      const zipUrl=safeUrl(match?.browser_download_url)?match.browser_download_url:releaseUrl;
      const notes=String(rel?.body||'').replace(/\\r?\\n/g,' ').trim().slice(0,180);
      const record={repo:owner+'/'+repo,checkedAt:Date.now(),latestVersion,releaseUrl,zipUrl,notes};
      await chrome.storage.local.set({[cacheKey]:record});
      return {...record,ok:true,configured:true,currentVersion:curVer,hasUpdate:!!latestVersion&&cmpVer(latestVersion,curVer)>0};
    })().then(respond,e=>respond({ok:false,error:String(e.message||e)}));
    return true;
  }`,
      'background.js disable EV_OPEN_RECHECK_MONITOR and add bg repair & GitHub updater handlers'
    );

    out = replaceOnce(
      out,
      `  port.onDisconnect.addListener(() => {
    if (tabId != null && activeAutoPorts.get(tabId) === port) activeAutoPorts.delete(tabId);
  });`,
      `  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    if (tabId != null && activeAutoPorts.get(tabId) === port) activeAutoPorts.delete(tabId);
  });`,
      'background.js port.onDisconnect clear runtime.lastError'
    );

    out = replaceOnce(
      out,
      `  if(message?.type==='EV_BG_PING'&&portalSender(sender)){
    respond({ok:true,ts:Date.now()});return true;
  }`,
      `  if(message?.type==='EV_BG_PING'&&portalSender(sender)){
    respond({ok:true,ts:Date.now()});return true;
  }
  if(message?.type==='EV_WAIT'&&portalSender(sender)){
    const delay=Math.min(5000,Math.max(10,Number(message.ms)||40));
    setTimeout(()=>{try{respond({ok:true});}catch{}},delay);
    return true;
  }`,
      'background.js EV_WAIT unthrottled background timer'
    );

    out = replaceOnce(
      out,
      `  for (const [tabId, port] of activeAutoPorts.entries()) {
    try {
      port.postMessage({ type: 'TICK', ts: Date.now() });
    } catch {
      activeAutoPorts.delete(tabId);
    }
  }
}, 750);`,
      `  for (const [tabId, port] of activeAutoPorts.entries()) {
    try {
      port.postMessage({ type: 'TICK', ts: Date.now() });
    } catch {
      activeAutoPorts.delete(tabId);
    }
  }
}, 450);
chrome.tabs.onRemoved?.addListener(tabId=>{
  chrome.storage.local.get('evBgRepairJob').then(d=>{
    const job=d.evBgRepairJob;
    if(job&&job.repairTabId===tabId){
      chrome.storage.local.set({evBgRepairJob:null}).catch(()=>{});
      if(job.recheckTabId!=null){
        chrome.tabs.sendMessage(job.recheckTabId,{type:'EV_REPAIR_TAB_FAILED',token:job.token,error:'Background repair tab was closed before saving.'}).catch(()=>{});
      }
    }
  }).catch(()=>{});
});`,
      'background.js faster 450ms TICK broadcast & tabs.onRemoved cleanup'
    );
  } else if (cleanName === 'manifest.json') {
    out = replaceOnce(out, `"version": "1.16.51",`, `"version": "1.16.63",`, 'manifest.json version');
    out = replaceOnce(
      out,
      `  "permissions": [
    "storage",
    "sidePanel",
    "notifications",
    "webNavigation"
  ],`,
      `  "permissions": [
    "storage",
    "notifications",
    "webNavigation"
  ],
  "host_permissions": [
    "https://api.github.com/*",
    "https://raw.githubusercontent.com/*"
  ],`,
      'manifest.json remove sidePanel permission and add GitHub host_permissions'
    );
    out = replaceOnce(
      out,
      `  "side_panel": {
    "default_path": "monitor.html"
  },
`,
      ``,
      'manifest.json remove side_panel section'
    );
    out = replaceOnce(
      out,
      `        "management.js",
        "enhancements.js",
        "collector-sync.js",
        "verified-batch.js",`,
      `        "management.js",
        "verified-batch.js",`,
      'manifest.json deduplicate content scripts'
    );
  } else if (cleanName === 'approval-search.js') {
    out = replaceOnce(
      out,
      `  function set(field,v){
    if(!visible(field))throw Error('Portal field is not editable.');
    field.value=v;
    // Draft only: do not dispatch portal handlers, click buttons or submit a form.
    if(trim(field.value)!==v)throw Error('Portal field did not retain the expected value.');
  }`,
      `  function set(field,v){
    if(!visible(field))throw Error('Portal field is not editable.');
    field.value=v;
    field.dispatchEvent(new Event('change',{bubbles:true}));
    if(trim(field.value)!==v)throw Error('Portal field did not retain the expected value.');
  }`,
      'approval-search.js set()'
    );
  } else if (cleanName === 'remittance-search.js') {
    out = replaceOnce(
      out,
      `      for(const [field,value] of items){
        if(!field.readOnly)field.value=value;
        if(String(field.value)!==value)throw Error('Official field did not retain the requested value.');
      }`,
      `      for(const [field,value] of items){
        if(!field.readOnly){
          field.value=value;
          field.dispatchEvent(new Event('input',{bubbles:true}));
          field.dispatchEvent(new Event('change',{bubbles:true}));
        }
        if(String(field.value)!==value)throw Error('Official field did not retain the requested value.');
      }`,
      'remittance-search.js fill()'
    );
  } else if (cleanName === 'approval-return.js') {
    out = replaceOnce(
      out,
      `  const page=location.pathname.slice(base.length);`,
      `  const page=(location.pathname||'').split(';')[0].slice(base.length);`,
      'approval-return.js jsessionid strip'
    );
    out = replaceOnce(
      out,
      `  const approvedMatch=text.match(/Records\\s+Approved\\s+(\\d+)\\s*\\.\\s*Records\\s+Pending\\s+(\\d+)/i);`,
      `  const approvedMatch=text.match(/Records\\s+Approved\\s*[:\\-]?\\s*(\\d+)\\s*[.,;]?\\s*Records\\s+Pending\\s*[:\\-]?\\s*(\\d+)/i);`,
      'approval-return.js flexible approvedMatch'
    );
  } else if (cleanName === 'arrear-delete-automation.js') {
    out = replaceOnce(
      out,
      `  const page=location.pathname.slice(BASE.length);`,
      `  const page=(location.pathname||'').split(';')[0].slice(BASE.length);`,
      'arrear-delete-automation.js jsessionid strip'
    );
    out = replaceOnce(
      out,
      `  async function loadQueue(){
    const d=await chrome.storage.local.get([Q_KEY,RUN_KEY,YEAR_KEY]);
    const q=d[Q_KEY]||{rows:[],index:0};
    const run=!!d[RUN_KEY];
    const yr=d[YEAR_KEY]||null;
    if(q.rows?.length&&!$('asmtList').value)$('asmtList').value=q.rows.join(', ');
    return {q,run,yr};
  }`,
      `  async function loadQueue(fillInput=false){
    const d=await chrome.storage.local.get([Q_KEY,RUN_KEY,YEAR_KEY]);
    const q=d[Q_KEY]||{rows:[],index:0};
    const run=!!d[RUN_KEY];
    const yr=d[YEAR_KEY]||null;
    if(fillInput&&q.rows?.length&&!$('asmtList').value)$('asmtList').value=q.rows.join(', ');
    return {q,run,yr};
  }`,
      'arrear-delete-automation.js loadQueue()'
    );
    out = replaceOnce(
      out,
      `  let evBgPort=null, evLockHeld=false;
  function acquireAntiThrottle(){
    if(!evLockHeld&&navigator.locks?.request){
      evLockHeld=true;
      navigator.locks.request('ev_arrear_anti_throttle',()=>new Promise(()=>{})).catch(()=>{evLockHeld=false;});
    }
    if(!evBgPort){
      try{
        evBgPort=chrome.runtime.connect({name:'ev-bg-keepalive'});
        evBgPort.onMessage.addListener(async msg=>{
          if(msg?.type!=='TICK')return;
          try{
            const {run,yr}=await loadQueue();
            if(yr?.running&&page==='htaxarrregyearjsp.do')runYearScan();
            else if(run&&page==='deletehtaxarrearsjsp.do')runDeleteSearch();
            else if(run&&page==='deletehtaxarrearsdetails.do')runDeleteDetails();
            else if(run&&page==='deletehtaxarrearsrecord.do'){const b=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(x=>!x.disabled&&/back/i.test(x.value||x.textContent));if(b)b.click();}
          }catch{}
        });
        evBgPort.onDisconnect.addListener(()=>{evBgPort=null;});
      }catch{evBgPort=null;}
    }
  }
  acquireAntiThrottle();`,
      `  let evBgPort=null, evLockHeld=false, evLockRelease=null;
  function acquireAntiThrottle(){
    if(!evLockHeld&&navigator.locks?.request){
      evLockHeld=true;
      navigator.locks.request('ev_arrear_anti_throttle',()=>new Promise(res=>{evLockRelease=res;})).catch(()=>{evLockHeld=false;evLockRelease=null;});
    }
    if(!evBgPort){
      try{
        evBgPort=chrome.runtime.connect({name:'ev-bg-keepalive'});
        evBgPort.onMessage.addListener(async msg=>{
          if(msg?.type!=='TICK')return;
          try{
            const {run,yr}=await loadQueue();
            if(yr?.running&&page==='htaxarrregyearjsp.do')runYearScan();
            else if(run&&page==='deletehtaxarrearsjsp.do')runDeleteSearch();
            else if(run&&page==='deletehtaxarrearsdetails.do')runDeleteDetails();
            else if(run&&page==='deletehtaxarrearsrecord.do'){const b=[...document.querySelectorAll('input[type="submit"],input[type="button"],button')].find(x=>!x.disabled&&/back/i.test(x.value||x.textContent));if(b)b.click();}
          }catch{}
        });
        evBgPort.onDisconnect.addListener(()=>{void chrome.runtime.lastError;evBgPort=null;});
      }catch{evBgPort=null;}
    }
  }
  window.addEventListener('pagehide',()=>{
    if(evBgPort){try{evBgPort.disconnect();}catch{}evBgPort=null;}
    if(evLockRelease){try{evLockRelease();}catch{}evLockRelease=null;evLockHeld=false;}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)acquireAntiThrottle();});
  acquireAntiThrottle();`,
      'arrear-delete-automation.js bfcache port disconnect on pagehide'
    );
    out = replaceOnce(
      out,
      `  (async()=>{
    const {q,run,yr}=await loadQueue();`,
      `  (async()=>{
    const {q,run,yr}=await loadQueue(true);`,
      'arrear-delete-automation.js init loadQueue(true)'
    );
  } else if (cleanName === 'import.js') {
    out = replaceOnce(
      out,
      `    const target=rel.getAttribute('Target'), path=target.startsWith('/')?target.slice(1):'xl/'+target;`,
      `    const target=rel.getAttribute('Target')||'', path=target.startsWith('/')?target.slice(1):target.startsWith('../')?target.replace(/^\\.\\.\\//,''):target.startsWith('xl/')?target:'xl/'+target;`,
      'import.js xlsxGrid target path'
    );
  } else if (cleanName === 'book-capture.js') {
    out = replaceOnce(
      out,
      `const valid=v=>/^\\d{1,15}$/.test(v)&&Number(v)>0;
function decode(label){
 const s=trim(label),m=s.match(/^(\\d+)\\s*[-:.–—]\\s*(.+)$/);
 return {name:m?m[2]:s,number:m&&valid(m[1])?m[1]:''};
}`,
      `const valid=v=>/^\\d{1,15}$/.test(v)&&Number(v)>0;
const isPlaceholder=v=>/^(?:na(?:\\s+na)*|n\\/?a|-+|—+)$/i.test(trim(v));
const onlyNum=v=>{const m=trim(v).match(/^(\\d{1,15})(?:\\s*[-:.–—].*)?$/);return m&&valid(m[1])?m[1]:'';};
function decode(label){
 const s=trim(label),m=s.match(/^(\\d+)\\s*[-:.–—]\\s*(.+)$/);
 if(m&&valid(m[1]))return {name:isPlaceholder(m[2])?'':m[2],number:m[1]};
 if(valid(s))return {name:'',number:s};
 return {name:isPlaceholder(s)?'':s,number:''};
}`,
      'book-capture.js placeholder & numeric decode()'
    );

    out = replaceOnce(
      out,
      `   const no=cell(book),person=decode(cell(bc)),close=cell(end);
   if(!valid(no)||!person.name||!['','-','—'].includes(close))continue;`,
      `   const no=cell(book),person=decode(cell(bc)),close=cell(end);
   if(!valid(no)||!['','-','—'].includes(close))continue;`,
      'book-capture.js allow NA NA row in books table'
    );

    out = replaceOnce(
      out,
      `  const selected=list.find(c=>c.value===el.value);
  if(!selected||!row||!doc.location?.pathname?.endsWith('/addfieldcoll.do'))continue;
  const fields=[...row.querySelectorAll('input,select')].filter(x=>x.getClientRects().length&&['booknumber','bookno'].includes(norm(x.closest('td,th')?.previousElementSibling?.textContent)));
  if(fields.length!==1)continue;
  const chosen=EVCollectorSync.books(fields[0]).filter(x=>x.selected);
  if(chosen.length===1)forms.push({name:selected.name,number:selected.number,book:chosen[0].book});`,
      `  const selected=list.find(c=>c.value===el.value)||(list.length===1?list[0]:null);
  if(!selected||!/\\/addfieldcoll\\.do(?:;|$)/i.test(doc.location?.pathname||''))continue;
  const scope=row||doc;
  const fields=[...scope.querySelectorAll('input,select')].filter(x=>x.getClientRects().length&&['booknumber','bookno'].includes(norm(x.closest('td,th')?.previousElementSibling?.textContent)));
  const allFields=fields.length?fields:[...doc.querySelectorAll('input,select')].filter(x=>x.getClientRects().length&&['booknumber','bookno'].includes(norm(x.closest('td,th')?.previousElementSibling?.textContent)));
  const chosen=allFields.length===1?EVCollectorSync.books(allFields[0]).filter(x=>x.selected):[];
  forms.push({name:'BC '+selected.number,number:selected.number,book:chosen.length===1?chosen[0].book:''});`,
      'book-capture.js capture collector number from Tax Entry form'
    );

    out = replaceOnce(
      out,
      `function items(data){
 if(!data)return [];
 const list=data.tableSeen?data.books:data.form?[data.form]:[];
 return list.map(b=>{
   const key=x=>trim(x).normalize('NFC').toLowerCase().split(' ').sort().join(' ');
   const matches=data.people.filter(p=>key(p.name)===key(b.name));
   const match=matches.length===1?matches[0]:null;
   const ambiguous=matches.length>1||match?.blocked||(match&&b.number&&match.number!==b.number);
   const number=ambiguous?'':b.number||match?.number||'';
   const reordered=!!number&&!!match&&trim(match.name).toLowerCase()!==trim(b.name).toLowerCase();
   return {...b,number,reordered,masterName:match?.name,ambiguous};
 });
}
function describe(data){
 const list=items(data);
 if(!list.length)return data?.tableSeen?'No available open book found':'Open View Receipt Book Details to detect the book.';
 return list.map(b=>[
  (data.tableSeen?'Open book ':'Last selected ')+b.book+' · '+b.name,
  b.ambiguous?'Check collector in Masters':b.reordered?'Possible BC '+b.number+' · '+b.masterName+' (verify name order)':b.number?'BC '+b.number:'Open View Bill Collector for BC code',
  data.tableSeen?(b.rangeOK?'Receipts '+b.first+' – '+b.final+' · Last used '+(b.used||'—'):'Verify range in Receipt Book Details'):''
 ].filter(Boolean).join('\\n')).join('\\n\\n');
}`,
      `function items(data){
 if(!data)return [];
 const list=data.tableSeen?data.books:data.form?[data.form]:[];
 const activePeople=(data.people||[]).filter(p=>!p.blocked&&onlyNum(p.number));
 return list.map(b=>{
   const cleanName=isPlaceholder(b.name)?'':b.name;
   const key=x=>trim(x).normalize('NFC').toLowerCase().split(' ').sort().join(' ');
   const matches=cleanName?data.people.filter(p=>!isPlaceholder(p.name)&&key(p.name)===key(cleanName)):[];
   const match=matches.length===1?matches[0]:null;
   const formNum=data.form&&(!data.form.book||data.form.book===b.book||list.length===1)?onlyNum(data.form.number):'';
   const singlePeopleNum=!cleanName&&activePeople.length===1?onlyNum(activePeople[0].number):'';
   const ambiguous=matches.length>1||match?.blocked||(match&&onlyNum(b.number)&&match.number!==onlyNum(b.number));
   const number=ambiguous?'':(onlyNum(b.number)||onlyNum(match?.number)||formNum||singlePeopleNum||'');
   return {...b,name:number?'BC '+number:'',number,reordered:false,masterName:match?.name,ambiguous};
 });
}
function describe(data){
 const list=items(data);
 if(!list.length)return data?.tableSeen?'No available open book found':'Open View Receipt Book Details to detect the book.';
 return list.map(b=>[
  (data.tableSeen?'Open book ':'Last selected ')+b.book+(b.number?' · BC '+b.number:''),
  b.ambiguous?'Check collector in Masters':b.number?'Bill Collector No: '+b.number:'BC number auto-captured during Tax Entry',
  data.tableSeen?(b.rangeOK?'Receipts '+b.first+' – '+b.final+' · Last used '+(b.used||'—'):'Verify range in Receipt Book Details'):''
 ].filter(Boolean).join('\\n')).join('\\n\\n');
}`,
      'book-capture.js items() & describe() strictly numeric BC'
    );
  } else if (cleanName === 'book-observer.js') {
    out = replaceOnce(
      out,
      `      ...(activeBook?{
        collectorCode:activeBook.number||prev.collectorCode||'',
        collectorName:activeBook.name||prev.collectorName||'',
        bookNo:activeBook.book||prev.bookNo||'',`,
      `      ...(()=>{
        const stCol=String(stored.evedhikaHTAXPlan1?.settings?.collector||'').trim();
        const stNum=/^\\d{1,15}$/.test(stCol)?stCol:'';
        const prevCode=/^\\d{1,15}$/.test(String(prev.collectorCode||'').trim())?String(prev.collectorCode).trim():'';
        const num=activeBook?.number||prevCode||stNum||'';
        return (activeBook||num)?{
          collectorCode:num,
          collectorName:num?'BC '+num:'',
          bookNo:activeBook?.book||prev.bookNo||'',`,
      'book-observer.js saveOnly clean numeric collector'
    );

    out = replaceOnce(
      out,
      `        rangeFirst:activeBook.first||prev.rangeFirst||'',
        rangeLast:activeBook.final||prev.rangeLast||'',
        lastUsed:activeBook.used||prev.lastUsed||''
      }:{})`,
      `          rangeFirst:activeBook?.first||prev.rangeFirst||'',
          rangeLast:activeBook?.final||prev.rangeLast||'',
          lastUsed:activeBook?.used||prev.lastUsed||''
        }:{};
      })()`,
      'book-observer.js saveOnly close IIFE'
    );

    out = replaceOnce(
      out,
      `  const stored=await chrome.storage.local.get([B.key,'evCapturedGP']);
  const shared=EVExtras.validGPHint(stored.evCapturedGP);`,
      `  const stored=await chrome.storage.local.get([B.key,'evCapturedGP','evedhikaHTAXPlan1']);
  const shared=EVExtras.validGPHint(stored.evCapturedGP);
  const planState=stored.evedhikaHTAXPlan1;`,
      'book-observer.js scan read planState'
    );

    out = replaceOnce(
      out,
      `  const office=gp||shared,old=B.validCache(stored[B.key],office);
  if(home)show(live||office,old);`,
      `  const office=gp||shared;
  const samePlanGP=!planState?.gpOfficeCode||planState.gpOfficeCode===office.code;
  const planCol=samePlanGP?String(planState?.settings?.collector||'').trim():'';
  const entryCollectorNum=/^\\d{1,15}$/.test(planCol)?planCol:'';
  let old=B.validCache(stored[B.key],office);
  if(old&&entryCollectorNum&&!old.form?.number){
    old={...old,form:{number:entryCollectorNum,name:'BC '+entryCollectorNum,book:samePlanGP?(planState?.settings?.book||''):''},formAt:Date.now()};
  }
  if(home)show(live||office,old);`,
      'book-observer.js scan apply same-GP entryCollectorNum to old cache'
    );

    out = replaceOnce(
      out,
      `  if(signature!==last&&(all.masterSeen||all.tableSeen||all.forms.length||all.people.length)){
   data={...B.combine(old,all,Date.now()),gp:office.code,name:office.name};
   await chrome.storage.local.set({[B.key]:data});last=signature;
  }`,
      `  if(signature!==last&&(all.masterSeen||all.tableSeen||all.forms.length||all.people.length)){
   data={...B.combine(old,all,Date.now()),gp:office.code,name:office.name};
   if(entryCollectorNum&&!data.form?.number){
     data.form={number:entryCollectorNum,name:'BC '+entryCollectorNum,book:samePlanGP?(planState?.settings?.book||''):''};
     data.formAt=Date.now();
   }
   await chrome.storage.local.set({[B.key]:data});last=signature;
  }`,
      'book-observer.js scan persist entryCollectorNum'
    );

    out = replaceOnce(
      out,
      `      ...(activeBook?{
        collectorCode:activeBook.number||prev.collectorCode||'',
        collectorName:activeBook.name||prev.collectorName||'',
        bookNo:activeBook.book||prev.bookNo||'',
        rangeFirst:activeBook.first||prev.rangeFirst||'',
        rangeLast:activeBook.final||prev.rangeLast||'',
        lastUsed:activeBook.used||prev.lastUsed||''
      }:{})`,
      `      ...(()=>{
        const prevCode=/^\\d{1,15}$/.test(String(prev.collectorCode||'').trim())?String(prev.collectorCode).trim():'';
        const num=activeBook?.number||prevCode||entryCollectorNum||'';
        return (activeBook||num)?{
          collectorCode:num,
          collectorName:num?'BC '+num:'',
          bookNo:activeBook?.book||prev.bookNo||'',
          rangeFirst:activeBook?.first||prev.rangeFirst||'',
          rangeLast:activeBook?.final||prev.rangeLast||'',
          lastUsed:activeBook?.used||prev.lastUsed||''
        }:{};
      })()`,
      'book-observer.js scan summaryHint clean numeric collector'
    );
  } else if (cleanName === 'audit.js') {
    out = replaceOnce(
      out,
      `    const periods=dueOptions.map(o=>String(o??'').replace(/\\s+/g,' ').trim());
    const onlyNextAdvance=periods.length>0&&periods.every(o=>
      periodMatches(o,year+1)&&
      /\\(\\s*(?:advonly|adv|advance|advance only)\\s*\\)\\s*$/i.test(o)&&
      !new RegExp('\\\\b'+year+'\\\\b').test(o));
    if(/Assessee\\s+Details/i.test(text)&&/Due\\s+Details/i.test(text)&&
      /\\bCurrent\\s+Remitted\\b/i.test(text)&&! /\\b(?:not paid|unpaid|not remitted)\\b/i.test(text)&&onlyNextAdvance)
      return {status:fiscalLabel(year)+' Current Remitted',advance:true,note:'Current Remitted; only '+fiscalLabel(year+1)+' advance is available. Skipped without filling or saving. Exact receipt still requires register verification.'};`,
      `    const periods=dueOptions.map(o=>String(o??'').replace(/[\\u00a0_]+/g,' ').replace(/\\s+/g,' ').trim()).filter(o=>/\\d{2}[\\/.\\u2212-]\\d{2}[\\/.\\u2212-]\\d{4}/.test(o));
    const isAdvOnly=o=>/(?:-|–|—|\\s)*\\(\\s*(?:advonly|adv|advance|advance\\s*only)\\s*\\)\\s*$/i.test(o);
    const isFutureYear=o=>{const m=o.match(/01[\\/.\\u2212-]04[\\/.\\u2212-](\\d{4})(?![0-9])/);return !!(m&&Number(m[1])>year);};
    const onlyNextAdvance=periods.length>0&&periods.every(o=>
      !periodMatches(o,year)&&isAdvOnly(o)&&(periodMatches(o,year+1)||isFutureYear(o)));
    if(/Assessee\\s+Details/i.test(text)&&/Due\\s+Details/i.test(text)&&
      /\\bCurrent\\s+Remitted\\b/i.test(text)&&!/\\b(?:not paid|unpaid|not remitted)\\b/i.test(text)&&onlyNextAdvance)
      return {status:fiscalLabel(year)+' Current Remitted',advance:true,note:'Already entered before us — Current Remitted; only '+fiscalLabel(year+1)+' advance (advonly) is available. Skipped without filling or saving. Exact receipt still requires register verification.'};`,
      'audit.js classifyStatus() underscore/future-year advonly detection'
    );
  } else if (cleanName === 'management.html') {
    out = replaceOnce(
      out,
      `<span class="version">v1.16.7</span>`,
      `<span class="version">v1.16.63</span>`,
      'management.html version'
    );
  }

  return out;
}
