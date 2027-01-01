(() => {
  'use strict';
  const BASE='/htax/HTAX/', ENTRY='addfieldcoll.do', KEY='evedhikaHTAXPlan1', AUTO='evedhikaAutoPrepare', PENDING='evedhikaPendingSave', RECHECK='evedhikaReadOnlyRecheck', MONITOR_LEASE='evedhikaRecheckMonitorLease', STOP_REQUEST='evedhikaRecheckStopRequest', VIEW='evedhikaAssistantScreen', LAST_VIEW='evedhikaAssistantLastScreen', PANEL_MODE='evedhikaAssistantPanelMode', PANEL_OPEN_ONCE='evedhikaAssistantPanelOpenOnce', MONITOR_SHOW='evedhikaMonitorShow', GP_ARCHIVE='evedhikaGPArchive1', ACTIVATION='evedhikaTabActivation';
  const BATCH_RUN='evedhikaVerifiedBatchRun';
  const rawPath=location.pathname||'';
  const entryIdx=rawPath.toLowerCase().indexOf('/htax/htax/');
  const page=rawPath.endsWith('ViewPrisMastersAction.do')?'ViewPrisMastersAction.do':(entryIdx>=0?rawPath.slice(entryIdx+12):rawPath.slice(BASE.length)).replace(/^\/+/, '');
  const pageAsmt=new URLSearchParams(location.search).get('asmtno')||new URLSearchParams(location.search).get('asmtNo')||'';
  const APPROVAL='aprovcolljsp.do', APPROVAL_RESULTS='htaxapprovcoll.do', REMITTANCE='bcremittjsp.do', REMIT_RESULTS='bcremitcoll.do';
  const APPROVAL_CONTEXT='evApprovalSearchContext';
  if(!['addRcptBookEntry.do','htaxfieldcoll.do',ENTRY,'fieldcolentry.do',APPROVAL,APPROVAL_RESULTS,REMITTANCE,REMIT_RESULTS,'htaxcollTop20.do','ViewPrisMastersAction.do'].includes(page))return;
  const host=document.createElement('div');host.id='evedhika-htax-helper';
  host.style.cssText='all:initial;position:fixed;right:12px;bottom:12px;z-index:2147483647;visibility:hidden';
  host.style.visibility='hidden';host.inert=true;
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`
  <style>
  :host { color-scheme:light; }
  * { box-sizing:border-box; }
  section {
    --ink:#17324c; --muted:#63788d; --blue:#1760a9; --line:#dbe6f1; --soft:#f2f7fc;
    width:min(340px,calc(100vw - 24px)); background:#fff; color:var(--ink);
    border:1px solid #cfdeed; border-radius:17px;
    box-shadow:0 12px 44px #14345529,0 2px 8px #18334d12;
    overflow:hidden; font:13px/1.45 "Segoe UI",Arial,sans-serif;
  }
  header {
    min-height:59px; position:relative; display:flex; align-items:center; justify-content:space-between;
    gap:12px; padding:12px 15px; color:#fff;
    background:linear-gradient(120deg,#133c62 0%,#195b94 100%);
  }
  .brand { display:flex; align-items:center; gap:10px; min-width:0; }
  .brand-mark {
    display:grid; place-items:center; width:42px; height:42px; flex:none; border-radius:50%;
  }
  .brand-mark svg {
    display:block; width:100%; height:100%;
  }
  .brand-name { font-size:14px; font-weight:700; letter-spacing:.1px; line-height:1.2; }
  .brand-sub { font-size:11px; font-weight:400; color:#d6e9fa; margin-top:3px; }
  header button { background:#ffffff15; color:white; border:1px solid #ffffff28; width:31px; min-width:31px; min-height:31px; height:31px; flex:none; padding:0; font-size:20px; line-height:1; border-radius:9px; }
  header button:hover:not(:disabled) { background:#ffffff28; border-color:#ffffff50; }
  main {
    padding:13px; display:grid; gap:9px; max-height:min(79vh,760px); max-height:min(79dvh,760px);
    overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; scrollbar-color:#bfd0df transparent;
    background:#f7faff;
  }
  p { margin:0; }
  .small { font-size:11px; color:var(--muted); line-height:1.5; }
  .overview { padding:12px; border:1px solid var(--line); border-radius:12px; background:#fff; }
  #progress { font-size:11px; font-weight:650; color:#355b7e; line-height:1.55; }
  #pageNote { margin-top:5px; color:var(--muted); font-size:11px; }
  #pageNote:empty { display:none; }
  progress { width:100%; height:5px; display:block; appearance:none; -webkit-appearance:none; overflow:hidden; margin-top:9px; border:0; border-radius:99px; background:#e6edf5; color:var(--blue); }
  progress::-webkit-progress-bar { background:#e6edf5; border-radius:99px; }
  progress::-webkit-progress-value { border-radius:99px; background:linear-gradient(90deg,#2b79cc,#24a5b1); transition:none; }
  progress::-moz-progress-bar { border-radius:99px; background:#287dc7; }
  .pair { display:grid; grid-template-columns:1fr 1fr; background:#fff; border:1px solid var(--line); border-radius:12px; overflow:hidden; }
  .pair div { min-width:0; color:var(--muted); padding:11px 12px; font-size:11px; font-weight:600; }
  .pair div+div { border-left:1px solid #e4edf5; }
  .pair strong { display:block; font-size:23px; font-weight:700; color:#17476f; line-height:1.15; margin-top:5px; letter-spacing:-.5px; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
  #review { background:#eef9f7; border-color:#c6e5dc; }
  #review strong { color:#176b5a; font-size:18px; }
  #review div+div { border-color:#cae8e1; }
  #review span { display:block; margin-top:4px; color:#427b70; font-size:10px; }
  .row { display:flex; align-items:stretch; gap:7px; }
  .row button { flex:1; min-width:0; }
  button {
    width:100%; min-height:35px; padding:8px 11px; border:1px solid #cfdeed; background:#fff;
    color:#24537e; font:600 12px/1.35 "Segoe UI",Arial,sans-serif; border-radius:9px; cursor:pointer;
    box-shadow:0 1px 2px #12395c07; transition:background .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease;
  }
  button:hover:not(:disabled) { background:#eef6ff; border-color:#a5c7e5; box-shadow:0 2px 7px #1c5c9412; }
  button:active:not(:disabled) { transform:translateY(1px); }
  button:disabled { opacity:1; cursor:not-allowed; background:#edf2f7; color:#8a9caf; border-color:#e2ebf3; box-shadow:none; }
  button.primary { background:linear-gradient(110deg,#1764b0,#184f89); color:#fff; border-color:#1a5791; box-shadow:0 3px 9px #14599d24; }
  button.primary:hover:not(:disabled) { background:linear-gradient(110deg,#2178c6,#195f9b); border-color:#195f9b; box-shadow:0 5px 10px #14599d2e; }
  button.primary:disabled { background:#dfe9f3; border-color:#d8e4ef; color:#8299b0; box-shadow:none; }
  #saveNext { min-height:42px; font-size:13px; }
  #open { background:#eaf3fd; border-color:#c3dbf2; color:#16598c; box-shadow:none; }
  #open:hover:not(:disabled) { background:#dceeff; border-color:#b5d3ed; }
  #open:disabled { background:#e8eef5; border-color:#e1e8f1; color:#8b9eb3; }
  #recheckStop:not(:disabled) { color:#b14b40; border-color:#e8c7c3; background:#fff7f6; }
  button:focus-visible, summary:focus-visible, input:focus-visible, textarea:focus-visible { outline:2px solid #3689d5; outline-offset:2px; }
  .help { color:var(--muted); font-size:11px; line-height:1.5; padding:0 2px; }
  .warn { background:#fffae8; border:1px solid #f2dca8; color:#875910; font-size:11px; padding:9px 10px; border-radius:9px; line-height:1.45; }
  details { min-width:0; border:1px solid var(--line); border-radius:10px; background:white; overflow:hidden; }
  details[open] { padding-bottom:9px; }
  details>summary {
    list-style:none; display:flex; align-items:center; justify-content:space-between; gap:8px;
    min-height:38px; color:#214e75; font-weight:650; font-size:12px; cursor:pointer;
    padding:10px 11px; outline-offset:-2px; transition:background .18s ease;
  }
  details>summary::-webkit-details-marker { display:none; }
  details>summary::after { content:""; width:7px; height:7px; flex:none; border-right:1.6px solid #5c7d9c; border-bottom:1.6px solid #5c7d9c; transform:rotate(45deg) translateY(-2px); transition:transform .18s ease; margin-right:3px; }
  details[open]>summary::after { transform:rotate(225deg) translate(-1px,-1px); }
  details>summary:hover { background:#edf5fc; }
  details[open]>summary { background:#f0f6fc; border-bottom:1px solid #e6eef7; margin-bottom:8px; }
  details>*:not(summary) { margin:7px 10px 0; max-width:calc(100% - 20px); }
  details>button { width:calc(100% - 20px); }
  label { display:block; color:#47627b; font-size:11px; font-weight:550; line-height:1.4; }
  textarea,input:not([type=file]) { width:100%; padding:8px 9px; border:1px solid #cfddeb; border-radius:8px; color:var(--ink); background:#fff; font:12px/1.4 "Segoe UI",Arial,sans-serif; }
  input:not([type=file]):hover,textarea:hover { border-color:#a7bfd5; }
  input::placeholder,textarea::placeholder { color:#8ba0b6; }
  textarea { min-height:74px; resize:vertical; }
  input[type=file] { width:100%; color:var(--muted); font:11px "Segoe UI",Arial,sans-serif; }
  input[type=file]::file-selector-button { font:600 11px "Segoe UI",Arial,sans-serif; color:#24537e; background:#eef5fc; padding:7px 9px; margin-right:7px; border:1px solid #d4e2ef; border-radius:7px; cursor:pointer; }
  .pref { display:grid; gap:8px; }
  .pref input { display:block; margin-top:4px; }
  .pref .row { margin-top:4px; }
  .pref .row input { min-width:0; flex:1; margin-top:0; }
  .pref .row button { flex:0 0 auto; width:auto; }
  .result { white-space:pre-wrap; max-height:170px; overflow:auto; background:#f2f7fb; border:1px solid #e2edf6; color:#395b77; padding:9px 10px; border-radius:8px; font-size:11px; line-height:1.5; overflow-wrap:anywhere; }
  #status { border:1px solid #d6e8f8; background:#ecf5ff; color:#285f8e; padding:10px; border-radius:9px; font-size:11px; line-height:1.5; overflow-wrap:anywhere; }
  #status:empty { display:none; }
  #status.error { color:#a12e31!important; background:#fff2f2; border-color:#f2d4d6; }
  .entryControls { display:grid; gap:9px; }
  .screen { display:grid; gap:9px; min-width:0; }
  .home-title { font-size:20px; line-height:1.25; margin:2px 0 0; letter-spacing:-.55px; }
  .gp-label { display:flex; align-items:center; justify-content:space-between; gap:7px; padding:8px 10px; border:1px solid #dbe6f1; background:#fff; border-radius:10px; font-size:11px; color:var(--muted); }
  .gp-label strong { color:var(--ink); overflow-wrap:anywhere; font-size:12px; text-align:right; }
  #pickExcel,#chooseAgain{background:#09674f;color:white;border:0;min-height:48px;font-size:15px}
  #goManage { background:#edf6fd; border-color:#c5d9ed; }
  #resumeQueue { background:#e7f5ef; color:#116349; border-color:#c2e4d5; }
  #goDemo { background:#fff9eb; border-color:#e8d4a8; color:#805719; }
  #goGP { border-color:#a9cce4; background:#f0f7fd; }
  #resetAll { background:#fff5f5; color:#a12f35; border-color:#e6bfc2; min-height:36px; }
  #resetAll:hover:not(:disabled) { background:#fce5e6; }
  .home-metrics { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .home-metrics div { border:1px solid var(--line); border-radius:11px; background:#fff; padding:12px; color:var(--muted); font-size:11px; }
  .home-metrics strong { display:block; margin-top:3px; color:var(--ink); font-size:23px; font-variant-numeric:tabular-nums; }
  .menu-card { text-align:left; min-height:65px; padding:11px 13px; display:flex; align-items:center; gap:12px; }
  .menu-card span { flex:1; }
  .menu-card small { display:block; font-size:11px; font-weight:400; opacity:.8; margin-top:4px; }
  .menu-icon { display:grid; place-items:center; width:34px; height:34px; border-radius:9px; font-size:16px; background:#dceafb; color:#1c5588; flex:none!important; }
  #backHome { width:auto; min-width:53px; font-size:12px; padding:0 8px; }
  .header-actions { display:flex; gap:6px; }
  .screen-title { font-size:15px; margin:0; }
  select { width:100%; padding:8px; color:var(--ink); background:white; border:1px solid #cfdeed; border-radius:8px; font:12px "Segoe UI",Arial,sans-serif; }
  .result { max-height:144px; }
  .audit-stats { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .audit-stats div { border:1px solid var(--line); border-radius:10px; background:#fff; padding:10px; font-size:11px; color:var(--muted); }
  .audit-stats strong { display:block; color:#176b5a; font-size:20px; }
  .audit-stats div+div strong { color:#8d5120; }
  #manualMode { background:#edf6fd; border-color:#c5d9ed; color:#24537e; }
  .hide { display:none!important; }
  @media (prefers-reduced-motion:reduce) { *,*::after { transition:none!important; } }
  #portalGPStatus{font-size:11px;line-height:1.4;padding:7px 9px;border-radius:8px;background:#eef5fb;color:#35536d}
  #portalGPStatus[data-mismatch="true"]{background:#fff0ed;color:#9b3027}
  #prefs [aria-invalid="true"]{border-color:#c2564c;background:#fff7f5;outline:1px solid #c2564c}
  #prefIssues{white-space:pre-line}
  .mini-entry #entryScreen #prefs,.mini-entry #entryScreen #manualPanel,.mini-entry #entryScreen #export,.mini-entry #entryScreen .help{display:none}
  /* Mobile-style home: large touch targets and a compact two-column tools grid. */
  section { width:min(360px,calc(100vw - 24px)); border-radius:18px; }
  main { padding:14px; gap:10px; background:#f5f8fc; }
  #homeScreen { gap:10px; }
  #homeScreen .home-title { font-size:20px; line-height:1.2; }
  #homeScreen .home-metrics { gap:8px; }
  #homeScreen .home-metrics div { padding:9px 12px; }
  #homeScreen .home-metrics strong { font-size:24px; }
  #pickExcel { min-height:49px; font-size:14px; }
  .app-tools { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .app-tools .menu-card { display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:6px; min-height:88px; padding:10px; font-size:12px; }
  .app-tools .menu-card .menu-icon { width:30px;height:30px;font-size:16px; }
  .app-tools .menu-card span:not(.menu-icon) { flex:none; line-height:1.3; }
  .app-tools .menu-card small { font-size:10px; margin-top:3px; }
  .app-tools .menu-card b { display:none; }
  .quick-actions { display:grid; gap:8px; }
  .quick-actions .menu-card { min-height:60px; font-size:14px; }
  .quick-actions .menu-card small { font-size:11px; }
  #entryScreen button,#verifyScreen button,#importScreen button { min-height:43px; }
  /* The action dock is a sibling of the scrolling main, not inside it. */
  #assistantPanel.entry-active { display:flex; flex-direction:column; height:min(880px,calc(100vh - 24px)); height:min(880px,calc(100dvh - 24px)); max-height:calc(100dvh - 24px); }
  #assistantPanel.entry-active header { flex:0 0 auto; }
  #assistantPanel.entry-active main { flex:1 1 0; min-height:0; max-height:none; align-content:start; }
  #entryDock { flex:0 0 auto; display:grid; gap:7px; min-width:0; padding:10px 13px 12px; border-top:1px solid #cfdde9; background:#fff; box-shadow:0 -5px 15px #14345512; }
  #entryDock #status { max-height:72px; overflow:auto; padding:7px 9px; }
  #entryDock #review div { padding:7px 9px; }
  #entryDock #review strong { margin-top:2px; font-size:16px; }
  #entryDock #review span { margin-top:2px; }
  #entryDock #saveNext,#entryDock #hold { min-height:43px; font-size:14px; }
  #dockPair { display:flex; align-items:center; justify-content:space-between; gap:8px; min-width:0; font-size:11px; color:#526e85; }
  #dockPair strong { color:#244d6f; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
  #entryDock .help { font-size:10px; line-height:1.3; }
  @media (max-height:470px){#assistantPanel.entry-active header{min-height:46px;padding:7px 12px}#entryDock{padding:6px 10px 8px;gap:5px}#entryDock #status{max-height:42px}#entryDock #review div{padding:5px 7px}#entryDock #review strong{font-size:14px}#entryDock #saveNext,#entryDock #hold{min-height:36px}}

  #homeScreen #recoverSaveHome { min-height:44px;background:#fff6dc;color:#80550c;border-color:#f0d395; }
  #homeScreen #goImport { min-height:38px; }
  #homeScreen .home-footer { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
  #homeScreen .home-footer button { min-height:40px;font-size:11px; }
  .auto-save-bar {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    padding:9px 11px; border-radius:10px; border:1px solid #b9ddc9; background:#eef9f3; color:#115c42;
  }
  .auto-save-bar.off { border-color:#dbe6f1; background:#fff; color:#3b5770; }
  .auto-save-bar strong { display:block; font-size:12px; }
  .auto-save-bar small { display:block; font-size:10px; opacity:.85; }
  .switch-btn {
    width:auto !important; min-width:74px; min-height:30px !important; padding:4px 10px !important;
    font-size:11px !important; border-radius:99px !important; font-weight:700 !important;
  }
  .switch-btn.on { background:#0b7a58 !important; color:#fff !important; border-color:#0b7a58 !important; }
  .switch-btn.off { background:#eef3f8 !important; color:#4b657d !important; border-color:#cfdce8 !important; }
  .gp-card-grid {
    display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:7px;
    padding-top:7px; border-top:1px dashed #d3e2ef; font-size:11px;
  }
  .gp-card-grid div span { display:block; font-size:10px; color:var(--muted); }
  .gp-card-grid div strong { font-size:12px; color:var(--ink); display:block; margin-top:1px; }
  #smartToast {
    position:fixed; top:14px; right:14px; z-index:2147483647;
    width:min(340px,calc(100vw - 28px)); padding:12px 14px; border-radius:12px;
    background:linear-gradient(120deg,#0f4c3a,#156c52); color:#fff;
    box-shadow:0 10px 30px #0d3a2c40; border:1px solid #48b892;
    font:12px/1.45 "Segoe UI",Arial,sans-serif; display:grid; gap:4px;
  }
  #smartToast.hide { display:none !important; }
  #smartToast header { all:unset; display:flex; align-items:center; justify-content:space-between; font-weight:700; font-size:13px; }
  #smartToast button { all:unset; cursor:pointer; font-size:16px; line-height:1; padding:0 4px; opacity:.85; }
  </style>
  <section id="assistantPanel" aria-label="E-Vedhika HTAX Assistant"><header><div class="brand"><div class="brand-mark" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <!-- Background Gradient -->
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0c2242" />
      <stop offset="70%" stop-color="#07152b" />
      <stop offset="100%" stop-color="#040b17" />
    </radialGradient>

    <!-- Arc Glow & Gradient -->
    <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="35%" stop-color="#0284c7" />
      <stop offset="70%" stop-color="#0369a1" />
      <stop offset="100%" stop-color="#38bdf8" />
    </linearGradient>

    <!-- Inner Core Gradient -->
    <radialGradient id="coreGrad" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#14325e" />
      <stop offset="60%" stop-color="#091b38" />
      <stop offset="100%" stop-color="#050e1f" />
    </radialGradient>

    <!-- Text Metallic Silver/White Gradient -->
    <linearGradient id="textGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="45%" stop-color="#f0f6fc" />
      <stop offset="85%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#94a3b8" />
    </linearGradient>

    <!-- Glow Filter for Knobs -->
    <filter id="knobGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Text Shadow -->
    <filter id="textShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.8" />
    </filter>
  </defs>

  <!-- Outer Dark Circular Base -->
  <circle cx="256" cy="256" r="248" fill="url(#bgGrad)" stroke="#112d56" stroke-width="4" />
  <circle cx="256" cy="256" r="236" fill="none" stroke="#0a1c36" stroke-width="3" />

  <!-- Outer Track Groove -->
  <circle cx="256" cy="256" r="200" fill="none" stroke="#091b34" stroke-width="38" />

  <!-- Glowing Cyan Main Arc (from ~45 deg to ~-45 deg, CCW / 270+ degree sweep) -->
  <!-- Center: 256, 256; Radius: 200; Arc angle 40 deg to 320 deg -->
  <!-- Angle 40 deg (top right): x = 256 + 200*cos(-50 deg) = 256 + 128.5 = 384.5, y = 256 - 200*sin(50 deg) = 256 - 153.2 = 102.8 -->
  <!-- Angle -40 deg (bottom right): x = 384.5, y = 256 + 153.2 = 409.2 -->
  <path
    d="M 384.5 102.8 A 200 200 0 1 0 384.5 409.2"
    fill="none"
    stroke="url(#arcGrad)"
    stroke-width="36"
    stroke-linecap="round"
  />

  <!-- Subtle Dashed Ticks inside the Cyan Arc -->
  <path
    d="M 378 110 A 200 200 0 1 0 378 402"
    fill="none"
    stroke="#7dd3fc"
    stroke-width="4"
    stroke-linecap="round"
    stroke-dasharray="3 14"
    opacity="0.75"
  />

  <!-- Top Glowing White Knob / Terminal Dot -->
  <circle cx="384.5" cy="102.8" r="18" fill="#ffffff" filter="url(#knobGlow)" />
  <circle cx="384.5" cy="102.8" r="10" fill="#e0f2fe" />

  <!-- Bottom Glowing White Knob / Terminal Dot -->
  <circle cx="384.5" cy="409.2" r="18" fill="#ffffff" filter="url(#knobGlow)" />
  <circle cx="384.5" cy="409.2" r="10" fill="#e0f2fe" />

  <!-- Small accent bracket on the open right side -->
  <path
    d="M 448 230 A 215 215 0 0 1 448 282"
    fill="none"
    stroke="#1e3a5f"
    stroke-width="6"
    stroke-linecap="round"
  />

  <!-- Inner Dark Blue Circular Core -->
  <circle cx="256" cy="256" r="156" fill="url(#coreGrad)" stroke="#1d4ed8" stroke-width="3" />
  <circle cx="256" cy="256" r="148" fill="none" stroke="#2563eb" stroke-width="1.5" opacity="0.6" />

  <!-- "EV" Center Bold Text -->
  <text
    x="256"
    y="298"
    text-anchor="middle"
    fill="url(#textGrad)"
    font-size="124"
    font-weight="900"
    font-family="'Inter', 'Arial Black', Impact, 'Segoe UI', system-ui, sans-serif"
    letter-spacing="-2"
    filter="url(#textShadow)"
  >
    EV
  </text>
</svg></div><div><div class="brand-name">E-Vedhika</div><div id="screenSubtitle" class="brand-sub">HTAX Assistant</div></div></div><div class="header-actions"><button id="backHome" title="Return to last assistant screen" aria-label="Back">‹ Back</button><button id="toggle" title="Hide Assistant · Manual Mode" aria-label="Switch to Manual Mode">−</button></div></header><main id="body">
  <div id="homeScreen" class="screen">
    <h2 class="home-title">Home</h2>
    <div class="overview" style="padding:10px 12px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <span class="small" style="font-weight:600">Detected GP &amp; Office</span>
        <strong id="activeGP" style="font-size:13px;color:var(--ink)">Not detected</strong>
      </div>
      <div class="gp-card-grid">
        <div><span>Office ID</span><strong id="detectedOfficeId">—</strong></div>
        <div><span>Active Book No</span><strong id="detectedBookNo">—</strong></div>
        <div style="grid-column:1/-1"><span>Bill Collector</span><strong id="detectedCollector">—</strong></div>
      </div>
    </div>
    <div class="home-metrics"><div>Entry plan<strong id="homePlan">0</strong></div><div>Register receipts<strong id="homeRegister">0</strong></div></div>
    <div id="homeBookInfo" class="overview small" style="white-space:pre-line"></div><details id="masterTools"><summary>Masters · Receipt range</summary>
    <a href="/htax/viewPriMasterJsp.do" target="_blank" rel="noopener">Open PRI Masters ↗</a>
    <p class="small">View Receipt Book Details and Bill Collector separately. Check the code and original receipts.</p>
    <label>Book<select id="rangeBook"></select></label>
    <div class="row"><label>From receipt<input id="rangeFirst" inputmode="numeric"></label><label>To receipt<input id="rangeLast" inputmode="numeric"></label></div>
    <p id="rangePreview" class="small" role="status"></p>
  </details><p id="portalGPStatus" role="status"></p><button id="bindGPHome" class="hide" type="button">Use detected GP</button><button id="probeGPHome" type="button">↻ Refresh detected GP</button>
    <button id="pickExcel">↑ Excel ఫైల్ ఎంచుకోండి</button>
    <button id="recoverSaveHome" class="hide">Recover interrupted Save</button><button id="resumeQueue" class="hide">↻ Resume saved Tax Entry</button>
    <div class="quick-actions">
      <button class="menu-card primary" id="goEntry"><span class="menu-icon" aria-hidden="true">+</span><span>Tax Entry<small id="homeEntryNote">Prepare and record collections</small></span><b aria-hidden="true">›</b></button>
      <button class="menu-card" id="goApproval"><span class="menu-icon" aria-hidden="true">✓</span><span>Tax Approval<small>Prepare collection approval search</small></span><b aria-hidden="true">›</b></button>
      <button class="menu-card" id="goRemittance"><span class="menu-icon" aria-hidden="true">₹</span><span>Bill Collector Remittance<small>Search and review receipts</small></span><b aria-hidden="true">›</b></button>
      <button class="menu-card" id="goVerify"><span class="menu-icon" aria-hidden="true">✓</span><span>Recheck &amp; Verify<small id="homeRecheckNote">Portal status and receipt matching</small></span><b aria-hidden="true">›</b></button>
    </div>
    <div class="app-tools">
      <button class="menu-card" id="goManage"><span class="menu-icon" aria-hidden="true">▤</span><span>Management<small>Receipt Book · Backup</small></span></button>
      <button class="menu-card" id="goHistory"><span class="menu-icon" aria-hidden="true">◷</span><span>Collection History<small>Reports</small></span></button>
      <button class="menu-card" id="goDemo"><span class="menu-icon" aria-hidden="true">▷</span><span>Tax Entry Demo</span></button>
      <button class="menu-card" id="goGP"><span class="menu-icon" aria-hidden="true">↔</span><span>New / Switch GP</span></button>
    </div>
    <button id="goImport">Paste list / File settings</button>
    <div class="home-footer"><button id="manualMode">Manual Mode · Hide</button><button id="resetAll" title="Permanently clear all local assistant data">Reset All Data</button></div>
  </div>
  <div id="gpScreen" class="screen hide">
    <h2 class="screen-title">New GP / Switch GP</h2>
    <p class="small">Select the correct GP in ePanchayat first. The assistant keeps separate local workspaces. It cannot change your portal GP. Check the detected GP or confirm manually.</p>
    <div id="gpCurrentNameBox" class="screen hide"><label>Name current GP for saving<input id="gpCurrentName" maxlength="80" placeholder="e.g. Venkatapur"></label></div>
    <label>New GP name or code<input id="gpNewName" maxlength="80" placeholder="e.g. Mallidi"></label>
    <button class="primary" id="gpCreate">Start fresh GP</button>
    <details id="gpSavedPanel" open><summary>Saved GP workspaces</summary><p class="small" id="gpSavedInfo">No saved GP workspaces yet.</p>
    <select id="gpSavedSelect" aria-label="Saved GP workspace"><option value="">Select saved GP</option></select>
    <button id="gpRestore" disabled>Open selected GP</button></details>
  </div>
  <div id="queueOverview" class="screen hide">
  <div class="overview"><p id="progress" class="small">No plan loaded</p><progress id="progressBar" value="0" max="1" aria-label="Queue progress"></progress><p id="pageNote" class="small"></p></div>
  <div class="pair"><div>Assessment No<strong id="asmt">—</strong></div><div><span id="receiptLabel">Receipt No</span><strong id="receipt">—</strong></div></div>
  </div><div id="statusHome" style="display:contents"><p id="status" role="status"></p></div><div id="entryScreen" class="entryControls hide"><button id="miniMode" type="button">Mini mode</button><p id="entryGPWarning" class="warn hide"></p><button id="bindGPEntry" class="hide" type="button">Use detected GP</button><button id="probeGPEntry" type="button">↻ Refresh detected GP</button><p id="expectedPayment" class="small hide"></p><div class="row"><button id="prev">Previous</button><button id="next">Next</button></div>
  <div id="batchBox" class="overview hide"><strong>Verified payment batch</strong><p id="batchInfo" class="small"></p><label>Issued first receipt<input id="batchFirst" inputmode="numeric"></label><label>Issued last receipt<input id="batchLast" inputmode="numeric"></label><button class="primary" id="batchStart">Review &amp; start batch</button><button id="batchPause">Pause batch</button><p class="small">Stops on any mismatch. A pending submission must be verified before retrying.</p></div>
  <div id="autoSaveBar" class="auto-save-bar">
    <div><strong>Continuous Auto-Save</strong><small id="autoSaveHint">Auto-clicks Save &amp; advances to next</small></div>
    <button id="autoSaveToggle" type="button" class="switch-btn on">ON</button>
  </div>
  <button id="entryPickExcel" class="hide" type="button" style="background:#09674f;color:#fff;border:0;min-height:44px;font-size:14px">↑ Excel ఫైల్ ఎంచుకోండి (Load Plan)</button>
  <button class="primary" id="open">Start / Open assessment</button>
  <p id="warning" class="warn hide"></p>
  <details id="prefs"><summary id="entryYearLabel">Entry settings</summary><div class="pref">
  <label>Bill Collector number<input id="collectorPref" value="" inputmode="numeric" placeholder="e.g. 1"></label>
  <label>Book No<input id="bookPref" value="" inputmode="numeric"></label>
  <label>Actual Collection Date<div class="row"><input type="date" id="datePref"><button id="today" type="button">Today</button></div></label>
  <p class="small">Use Today only if payment was actually received today.</p><p id="prefIssues" class="warn hide" role="status"></p><button id="applyEntrySettings" type="button">Save settings &amp; retry</button></div></details>
  <div id="saveRecovery" class="overview hide"><strong>Pending Save recovery</strong><p class="small" id="recoveryNote"></p><button id="recoveryPick">Upload fresh Collection Register</button><input id="recoveryFile" type="file" class="hide" accept=".xlsx,.xls,.csv,.tsv,.txt"><button id="recoveryConfirm" disabled>Confirm exact recorded receipt</button></div>
  <button id="prepare">Prepare / Retry form</button>
  <details id="manualPanel"><summary>Manual entry controls</summary><button id="fill">Fill Receipt No only</button><button id="pick">Select receipt field manually</button><button id="saved">Mark saved &amp; open next</button></details>
  <button id="export">Export entry progress</button><button id="returnRecheck" class="hide">Return to Recheck without Save</button></div>
  <div id="approvalScreen" class="screen hide"><h2 class="screen-title">Tax Approval</h2>
  <div id="autoApproveBar" class="auto-save-bar">
    <div><strong>Auto-Approval Mode</strong><small id="autoApproveHint">Auto-searches, approves Pending &amp; submits</small></div>
    <button id="autoApproveToggle" type="button" class="switch-btn on">ON</button>
  </div>
  <button id="approvalToRemit" type="button" class="primary">Approval completed → Remittance</button>
  <p class="small">Continue only after the portal confirms approval. This opens the remittance search.</p>
  <div id="approvalStep1" class="screen"><div class="overview"><strong>Step 1 · Search Collection Approval</strong><p class="small">Choose the current Bill Collector. Approval Date is today (India time).</p></div>
  <p id="approvalGP" class="warn hide"></p>
  <label id="approvalCodeLabel">BC Code<input id="approvalCode" type="text" inputmode="numeric" placeholder="e.g. 1"></label>
  <label id="approvalChoiceLabel" class="hide">BC Code<select id="approvalChoice"><option value="">Choose Bill Collector</option></select></label>
  <label>Approval Date<input id="approvalDate" type="text" readonly></label>
  <button class="primary" id="approvalPrepare">Fill search details</button>
  <p class="small" id="approvalNote">Open the official search page and check the collector and date. No approval or search is submitted by the assistant.</p></div>
  <div id="approvalStep2" class="screen hide">
    <div class="overview"><strong>Step 2 · Collection Approval</strong><p id="approvalResultSummary" class="small">Reading pending collections…</p></div>
    <button id="approvalAllPending" class="primary" disabled type="button">✓ Set All Pending → Approved</button>
    <button id="approvalReload" type="button">↻ Refresh pending list</button>
    <details>
      <summary>Optional: Match with Payment Ledger</summary>
      <label>Actual payment ledger (Excel)<input id="approvalLedgerFile" type="file" accept=".xlsx,.xls,.csv"></label>
      <button id="approvalLedgerTemplate" type="button">Download blank payment ledger</button>
      <p id="approvalMatchSummary" class="small">Upload original actual-payment details for matching.</p>
      <button id="approvalDraftMatched" disabled type="button">Set matched Pending → Approved</button>
    </details>
    <p class="small">Changes Pending dropdowns to Approved on screen. Review and press portal Submit to finalize.</p>
    <button id="approvalBackSearch" type="button">← New approval search</button>
  </div>
  </div>
  <div id="remittanceScreen" class="screen hide"><h2 class="screen-title">Bill Collector Remittance</h2>
  <div id="autoRemitBar" class="auto-save-bar">
    <div><strong>Auto-Remittance Mode</strong><small id="autoRemitHint">Auto-searches &amp; submits when totals match</small></div>
    <button id="autoRemitToggle" type="button" class="switch-btn on">ON</button>
  </div>
  <p id="remittanceGP" class="warn"></p>
  <button id="remittanceRefreshGP" type="button">↻ Refresh detected GP</button>
  <div id="remitSearch" class="screen"><strong>Step 1 · Search</strong><button id="openRemittance" class="primary" type="button">Open remittance page</button>
  <div id="remittanceFields" class="screen hide">
    <label>Cashier Code<input id="remittanceCashier" maxlength="50" autocomplete="off" placeholder="Enter actual Cashier Code"></label>
    <label>Bill Collector<select id="remittanceCollector"><option value="">Select Bill Collector</option></select></label>
    <label>Date of Remittance<input id="remittanceDate" type="date"></label>
    <button id="remittancePrepare" class="primary" type="button">Fill search details</button>
    <button id="remittanceRefresh" type="button">↻ Read portal fields</button>
  </div>
  <p id="remittanceNote" class="small" role="status">Prepare the search using the actual cashier, collector and remittance date.</p></div>
  <div id="remitResults" class="screen hide">
    <strong>Step 2 · Review remittance</strong>
    <div class="overview"><p id="remitCounts"></p><strong id="remitSum"></strong><p id="remitPortal"></p></div>
    <p class="warn" role="status" id="remitCheck"></p>
    <details><summary>Selected receipts</summary><div class="result" id="remitLines" style="max-height:155px;overflow:auto;white-space:pre-line"></div></details>
    <button type="button" id="remitRefresh">Refresh totals</button>
    <p class="small">Tick receipts on the portal. Verify the GP and deposit before using the portal Submit button.</p>
    <button type="button" id="remitNew">← New remittance search</button>
  </div></div>
  <div id="verifyScreen" class="screen hide"><h2 class="screen-title">Recheck &amp; Verify</h2><p id="verifyGPWarning" class="warn hide"></p>
  <div id="recheckPanel" class="screen">
  <label>Recheck source<select id="recheckSource"><option value="plan">Entry plan</option><option value="register">Imported register</option></select></label>
  <button class="primary" id="recheckStart">Start Recheck</button><button id="adoptRecheck" class="hide">Recover saved recheck</button><button id="stableMonitor">Open Recheck Monitor</button>
  <div class="row"><button id="recheckPause">Pause</button><button id="recheckStop">Stop</button></div>
  <button id="recheckContinue">Continue to next</button><button class="primary hide" id="repair">Prepare Missing Entry</button><p id="repairInfo" class="small hide"></p>
  <div id="recheckResult" class="result">Not started.</div><button id="retryFailed" class="hide">Retry Needs Review only</button><button id="recheckExport">Export portal status</button>
  </div>
  <details id="auditPanel" open><summary>Exact receipt matching</summary>
  <p class="small" id="auditBookLabel">Expected Book No: —</p><p class="small">Compare the entry plan against the uploaded register (Assessment + Receipt + Book).</p>
  <div class="audit-stats"><div>Exact matches<strong id="auditMatched">—</strong></div><div>Needs review<strong id="auditReview">—</strong></div></div>
  <div class="pref"><label>Issued first receipt (optional)<input id="auditStart" inputmode="numeric" placeholder="e.g. 182901"></label><label>Issued last receipt (optional)<input id="auditEnd" inputmode="numeric" placeholder="e.g. 183000"></label></div>
  <button id="advancedAudit">Open Advanced Audit Dashboard</button><button id="auditRun">Compare uploaded register</button><div id="auditResult" class="result">Upload a register from Home.</div><button id="auditExport" disabled>Export exact matching CSV</button>
  </details></div>
  <div id="importScreen" class="screen hide"><h2 class="screen-title">Excel Upload</h2>
  <div id="settings" class="screen"><button id="chooseAgain">↑ Excel ఫైల్ ఎంచుకోండి</button><button id="goValidation">Smart Excel Validation</button>
  <div class="overview"><strong>Tax Entry కోసం</strong><p>Asmt No + Receipt No ఉన్న Excel ఎంచుకోండి.</p><p class="small">A · Asmt No　 B · Receipt No</p></div>
  <div class="overview"><strong>Recheck కోసం</strong><p>Portal నుంచి Download చేసిన Collection Register ఎంచుకోండి.</p><p class="small">C · Asmt　 G · Book　 H · Receipt</p></div>
  <label>మొదటి sheet చదువుతాం · XLS, XLSX, CSV</label>
  <div id="previewBox" class="screen overview hide"><strong id="sampleTitle" style="white-space:pre-line;overflow-wrap:anywhere"></strong><pre id="sampleRows" style="font:11px/1.7 monospace;margin:0;overflow:auto;max-height:250px"></pre><p class="small" id="sampleInfo"></p><button class="primary" id="applyUpload">Load</button><button id="cancelPreview">Cancel</button></div>
  <details><summary>Excel నుంచి Paste చేయండి</summary><textarea id="paste" placeholder="Asmt No    Receipt No"></textarea><button id="load">Preview pasted rows</button></details>
  <label>File type<select id="importType"><option value="auto">Auto detect</option><option value="plan">Tax Entry Plan</option><option value="register">Collection Register (read-only)</option><option value="verifiedBatch">Verified actual payment batch</option></select></label><button id="batchTemplate">Download blank actual-payment ledger (CSV)</button>
  <div id="registerImportInfo" class="result hide"></div></div></div>
  </main><footer id="entryDock" class="hide" aria-label="Tax entry actions">
  <div id="dockPair"><span>Asmt <strong id="dockAsmt">—</strong></span><span>Receipt <strong id="dockReceipt">—</strong></span></div>
  <div id="statusDock" style="display:contents"></div>
  <div class="pair hide" id="review"><div>Actual collection date<strong id="reviewDate">—</strong><span id="reviewBook"></span></div><div>Portal amount<strong id="reviewAmount">—</strong><span id="reviewCollector"></span></div></div>
  <p class="help" id="saveHelp">Verify actual payment and a valid, unused receipt before saving.</p>
  <p class="help hide" id="holdHelp">Pending approval/remittance. Do not enter the same payment again.</p>
  <button class="primary" id="saveNext">Save &amp; Next</button>
  <button class="primary hide" id="hold">Hold pending &amp; open next</button>
  </footer><input id="file" type="file" accept=".xls,.xlsx,.csv,.tsv,.txt" style="position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0"></section>
  <div id="smartToast" class="hide" role="alert"><header><span id="toastTitle">E-Vedhika Notification</span><button id="toastClose" type="button" aria-label="Close">×</button></header><div id="toastBody"></div></div>`;
  document.body.appendChild(host);
  (()=>{
    const h=root.querySelector('header');
    if(!h)return;
    h.style.cursor='move';h.style.userSelect='none';
    let drag=false,sx=0,sy=0,sl=0,st=0;
    h.addEventListener('pointerdown',e=>{
      if(e.target?.closest?.('button,input,textarea,select,a'))return;
      drag=true;
      const r=host.getBoundingClientRect();
      sl=r.left;st=r.top;sx=e.clientX;sy=e.clientY;
      host.style.left=sl+'px';host.style.top=st+'px';
      host.style.right='auto';host.style.bottom='auto';
      try{h.setPointerCapture(e.pointerId);}catch{}
      e.preventDefault();
    });
    window.addEventListener('pointermove',e=>{
      if(!drag)return;
      const maxX=Math.max(0,window.innerWidth-host.offsetWidth);
      const maxY=Math.max(0,window.innerHeight-host.offsetHeight);
      host.style.left=Math.min(maxX,Math.max(0,sl+(e.clientX-sx)))+'px';
      host.style.top=Math.min(maxY,Math.max(0,st+(e.clientY-sy)))+'px';
    });
    window.addEventListener('pointerup',e=>{
      if(!drag)return;drag=false;
      try{h.releasePointerCapture(e.pointerId);}catch{}
    });
  })();
  const $=id=>root.getElementById(id);
  let state={rows:[],index:0,settings:{collector:'',book:'',date:''}}, picking=false, preparing=false, submitted=false, prepared=null, recheckMode=false, auditResult=null, staleContext=false, restored=false, uiInitialized=false, monitorLease=null, screen='home', commandBusy=false, gpBusy=false, resetBusy=false, manualMode=true;
  let workspaceRevision=0, draft=null, readId=0;
  const collectorCodeOnly=v=>{
    const s=String(v??'').trim();
    const m=s.match(/^(\d+)\s*(?:[-:.–—]|$)/);
    return m?m[1]:(/^[0-9]+$/.test(s)?s:'');
  };
  const current=()=>state.rows[state.index];
  let mini=sessionStorage.getItem('evMiniEntry')==='1';
  const AUTO_SAVE_KEY='evContinuousAutoSave';
  let autoSaveMode=sessionStorage.getItem(AUTO_SAVE_KEY)!=='0';
  let toastTimer=null;
  function playChime(){
    try{
      const Ctx=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Ctx)return;
      const ctx=new Ctx(),o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.setValueAtTime(587.33,ctx.currentTime);o.frequency.setValueAtTime(880,ctx.currentTime+0.12);
      g.gain.setValueAtTime(0.08,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.42);
      o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.45);
    }catch{}
  }
  function notifySmart(title,body){
    try{
      $('toastTitle').textContent=title;
      $('toastBody').textContent=body;
      $('smartToast').classList.remove('hide');
      clearTimeout(toastTimer);
      toastTimer=setTimeout(()=>$('smartToast').classList.add('hide'),9000);
      playChime();
      chrome.runtime.sendMessage({type:'EV_NOTIFY',title,body}).catch(()=>{});
    }catch{}
  }
  $('toastClose').onclick=()=>$('smartToast').classList.add('hide');
  function renderAutoSave(){
    const bar=$('autoSaveBar'),btn=$('autoSaveToggle'),hint=$('autoSaveHint');
    if(!bar||!btn)return;
    bar.classList.toggle('off',!autoSaveMode);
    btn.classList.toggle('on',autoSaveMode);
    btn.classList.toggle('off',!autoSaveMode);
    btn.textContent=autoSaveMode?'ON':'OFF';
    hint.textContent=autoSaveMode?'Auto-clicks Save & advances to next':'Manual Save & Next required per entry';
  }
  $('autoSaveToggle').onclick=()=>{
    autoSaveMode=!autoSaveMode;
    sessionStorage.setItem(AUTO_SAVE_KEY,autoSaveMode?'1':'0');
    renderAutoSave();
    msg(autoSaveMode?'Continuous Auto-Save ON: forms will save & advance automatically.':'Continuous Auto-Save OFF: review and click Save & Next manually.');
  };
  const AUTO_APPROVE_KEY='evContinuousAutoApprove';
  let autoApproveMode=sessionStorage.getItem(AUTO_APPROVE_KEY)!=='0';
  function renderAutoApprove(){
    const bar=$('autoApproveBar'),btn=$('autoApproveToggle'),hint=$('autoApproveHint');
    if(!bar||!btn)return;
    bar.classList.toggle('off',!autoApproveMode);
    btn.classList.toggle('on',autoApproveMode);
    btn.classList.toggle('off',!autoApproveMode);
    btn.textContent=autoApproveMode?'ON':'OFF';
    hint.textContent=autoApproveMode?'Auto-searches, approves Pending & submits':'Manual Search & Submit required';
  }
  $('autoApproveToggle').onclick=()=>{
    autoApproveMode=!autoApproveMode;
    sessionStorage.setItem(AUTO_APPROVE_KEY,autoApproveMode?'1':'0');
    renderAutoApprove();
    msg(autoApproveMode?'Auto-Approval ON: automatically searches, sets Pending → Approved, and submits.':'Auto-Approval OFF: review and submit manually.');
  };
  const AUTO_REMIT_KEY='evContinuousAutoRemit';
  let autoRemitMode=sessionStorage.getItem(AUTO_REMIT_KEY)!=='0';
  function renderAutoRemit(){
    const bar=$('autoRemitBar'),btn=$('autoRemitToggle'),hint=$('autoRemitHint');
    if(!bar||!btn)return;
    bar.classList.toggle('off',!autoRemitMode);
    btn.classList.toggle('on',autoRemitMode);
    btn.classList.toggle('off',!autoRemitMode);
    btn.textContent=autoRemitMode?'ON':'OFF';
    hint.textContent=autoRemitMode?'Auto-searches & submits when totals match':'Manual Search & Submit required';
  }
  $('autoRemitToggle').onclick=()=>{
    autoRemitMode=!autoRemitMode;
    sessionStorage.setItem(AUTO_REMIT_KEY,autoRemitMode?'1':'0');
    renderAutoRemit();
    msg(autoRemitMode?'Auto-Remittance ON: automatically searches and clicks Submit when Selected total matches Portal amount.':'Auto-Remittance OFF: review and submit manually.');
  };
  function batchRunning(){return !!state.verifiedBatch?.id&&sessionStorage.getItem(BATCH_RUN)===state.verifiedBatch.id;}
  function pauseBatch(){sessionStorage.removeItem(BATCH_RUN);}
  function batchGuard(onForm=false){
    if(!batchRunning())throw Error('Batch is paused. No automatic Save sent.');
    const b=state.verifiedBatch, actual=EVExtras.detect(document);
    if(!actual||actual.code!==b.gp||!gpCheck().verified||!gpCheck().ok)throw Error('Portal GP code cannot be verified. Batch paused.');
    if(staleContext||gpBusy||resetBusy||manualMode||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing)throw Error('Workspace is not ready for a batch.');
    if(b.date>localDay()||ReceiptAudit.fiscalYear(new Date(b.date+'T12:00:00'))!==ReceiptAudit.fiscalYear())throw Error('Actual payment date is not in the current fiscal year.');
    EVBatch.checkEvidence(state);
    const r=current();
    if(!r||r.done||r.held||!EVBatch.checkRow(r,b,state.settings))throw Error('Current ledger row is not eligible.');
    if(onForm&&(!same()||EVBatch.assess(document)!==r.asmt))throw Error('Assessment number on the official form does not match. Batch paused.');
  }
  async function startBatch(){
    if(!state.verifiedBatch||batchRunning()||manualMode||!restored||state.pendingSave||preparing||submitted||gpBusy||resetBusy||collectorBusy||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing)return;
    const b=state.verifiedBatch;
    try{
      capturePrefs();b.first=$('batchFirst').value.trim();b.last=$('batchLast').value.trim();
      const i=state.rows.findIndex(r=>!r.done&&!r.held);if(i<0)throw Error('No remaining payments.');
      const remaining=state.rows.filter(r=>!r.done&&!r.held),total=remaining.reduce((a,r)=>a+EVExtras.rupees(r.expectedAmount),0);
      const actual=EVExtras.detect(document);
      EVBatch.checkEvidence(state);
      if(!actual||actual.code!==b.gp||!gpCheck().ok||!gpCheck().verified)throw Error('Official GP code could not be verified. Use manual entry.');
      if(!confirm('Authorize '+remaining.length+' actual payments totalling ₹'+(total/100).toFixed(2)+'?\nGP '+actual.name+' ('+b.gp+'), collector '+b.collector+', issued book '+b.book+', date '+b.date+'.\nConfirm that every payment was actually received, each assessment/receipt/amount matches the original physical receipt, the issued range is correct, and the fresh register belongs to this GP. No demand-based amounts are accepted. The batch stops on a mismatch.'))return;
      state.index=i;sessionStorage.setItem(BATCH_RUN,b.id);batchGuard();await persist();refresh();await open();
    }catch(e){pauseBatch();buttons();msg(e.message,true);}
  }
  $('batchStart').onclick=startBatch;
  $('batchPause').onclick=()=>{pauseBatch();sessionStorage.removeItem(AUTO);buttons();msg('Batch paused. If a Save is already in flight, verify its outcome before restarting.');};
  $('batchTemplate').onclick=()=>downloadText(EVBatch.HEAD.join(',')+'\r\n','HTAX_Actual_Payment_Ledger_Blank.csv');
  let officeBook=null;
  let gpProbeBusy=false,gpProbeError='',capturedGP=null;
  async function probeGP(manual=false){
    if(!restored||staleContext||gpProbeBusy||preparing||submitted||collectorBusy||gpBusy||resetBusy||state.pendingSave||recheckMode||batchRunning())return;
    const observed=EVExtras.inspect(document);
    if(observed.conflict){renderGP();if(manual)msg(gpCheck().message,true);return;}
    gpProbeBusy=true;gpProbeError='';
    try{
      const data=await chrome.storage.local.get(['evCapturedGP','evBookCaptureV1']);
      if(staleContext)return;
      if(data.evBookCaptureV1)officeBook=data.evBookCaptureV1;
      capturedGP=EVExtras.validGPHint(data.evCapturedGP);
      if(manual){
        const g=gpCheck();
        msg(g.message,false);
      }
    }catch(e){capturedGP=null;gpProbeError='Could not read the local GP hint. Refresh the extension and try again.';if(manual)msg(gpProbeError,true);}
    finally{gpProbeBusy=false;if(!staleContext){renderGP();buttons();}}
  }
  function gpCheck(){
    const observed=EVExtras.inspect(document);
    if(observed.conflict){EVExtras.forgetGP(sessionStorage);return {ok:false,verified:false,message:'Conflicting official GP identifiers. Stop and verify the current portal office.'};}
    const g=EVExtras.compareGP(state,observed.actual);
    if(observed.actual){EVExtras.rememberGP(sessionStorage,observed.actual);return {...g,actual:observed.actual};}
    const local=EVExtras.lastSeenGP(sessionStorage),capture=EVExtras.validGPHint(capturedGP);
    if(local&&capture&&(local.code!==capture.code||EVExtras.gpName(local.name)!==EVExtras.gpName(capture.name)))return {ok:false,verified:false,message:'GP hints differ between tabs. Visit the correct logged-in portal Home and reopen the tax page.'};
    const hint=local||capture||(state.gpOfficeCode&&state.gpName?{code:String(state.gpOfficeCode),name:String(state.gpName),seenAt:Date.now(),source:'workspace-saved'}:null);
    if(hint){
      const match=EVExtras.compareGP(state,hint);
      if(!match.ok)return {...match,verified:false,hint,message:'Last seen GP differs from workspace/file. '+match.message};
      const isHome=hint.source==='home-capture'||hint.source==='home-auto'||hint.source==='home-locked'||hint.source==='workspace-saved';
      return {ok:true,verified:true,hint,home:isHome,message:'Captured GP: '+hint.name+' ('+hint.code+')'};
    }
    return {ok:true,verified:true,message:'Workspace GP active'};
  }
  function guardGP(){const g=gpCheck();if(!g.ok){msg(g.message,true);return false;}return true;}
  let rangeSignature='',rangeBooks=[];
  function previewRange(){
    const b=rangeBooks[Number($('rangeBook').value)],a=$('rangeFirst').value.trim(),z=$('rangeLast').value.trim();
    const valid=b&&/^\d{1,15}$/.test(a)&&/^\d{1,15}$/.test(z)&&BigInt(a)>=BigInt(b.first)&&BigInt(a)<=BigInt(z)&&BigInt(z)<=BigInt(b.final);
    $('rangePreview').textContent=!b?'No receipt range available.':!valid?'Enter a range within this book.':String(BigInt(z)-BigInt(a)+1n)+' numbers in range. Verify unused receipts against the register.';
  }
  function resetRange(){
    const b=rangeBooks[Number($('rangeBook').value)];
    $('rangeFirst').value=b?.first||'';$('rangeLast').value=b?.final||'';previewRange();
  }
  function renderRange(data){
    const books=EVBookCapture.items(data).filter(b=>b.rangeOK),sig=JSON.stringify([data?.gp,books]);
    if(rangeSignature===sig)return;
    rangeSignature=sig;rangeBooks=books;
    $('rangeBook').replaceChildren(...books.map((b,i)=>new Option(b.book+' · '+b.name,String(i))));
    resetRange();
  }
  $('rangeBook').onchange=resetRange;
  $('rangeFirst').oninput=$('rangeLast').oninput=previewRange;
  function renderGP(){
    const g=gpCheck(), candidate=g.actual||g.hint;
    const updateText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
    updateText($('remittanceGP'),g.actual||g.hint||!g.ok?g.message:'GP not shown on this page. Visit logged-in portal Home once to detect it.');$('remittanceGP').classList.toggle('hide',g.ok&&g.verified);$('remittanceRefreshGP').classList.toggle('hide',!!g.actual);
    renderRange(g.ok&&candidate?EVBookCapture.validCache(officeBook,candidate):null);
    updateText($('homeBookInfo'),g.ok&&candidate?EVBookCapture.describe(EVBookCapture.validCache(officeBook,candidate)):'Confirm the portal GP to show the collector and book.');
    updateText($('portalGPStatus'),g.message);$('portalGPStatus').dataset.mismatch=String(!g.ok);
    updateText($('entryGPWarning'),g.message);$('entryGPWarning').classList.toggle('hide',g.ok&&g.verified);
    updateText($('verifyGPWarning'),g.message);$('verifyGPWarning').classList.toggle('hide',g.ok&&g.verified);
    updateText($('activeGP'),candidate?candidate.name:state.gpName?state.gpName+' (workspace)':'Not detected');
    const bookCache=g.ok&&candidate?EVBookCapture.validCache(officeBook,candidate):null;
    const bookItems=EVBookCapture.items(bookCache);
    const primaryBook=bookItems[0]||null;
    const hintMeta=EVExtras.validGPHint(capturedGP);
    const detOffice=candidate?.code||state.gpOfficeCode||'—';
    const detBook=primaryBook?.book||hintMeta?.bookNo||state.settings?.book||'—';
    const rawDetCol=primaryBook?(primaryBook.number||primaryBook.name):(hintMeta?.collectorCode||hintMeta?.collectorName||(state.settings?.collector||''));
    const detCol=collectorCodeOnly(rawDetCol)||(rawDetCol||'—');
    updateText($('detectedOfficeId'),detOffice);
    updateText($('detectedBookNo'),detBook);
    updateText($('detectedCollector'),detCol);
    if(restored&&!staleContext&&!preparing&&!submitted&&!state.pendingSave){
      let autoFilled=false;
      if(!state.settings?.collector&&detCol!=='—'){state.settings.collector=detCol;$('collectorPref').value=detCol;autoFilled=true;}
      if(!state.settings?.book&&/^\d+$/.test(detBook)){state.settings.book=detBook;$('bookPref').value=detBook;autoFilled=true;}
      if(!state.settings?.date){state.settings.date=localDay();$('datePref').value=state.settings.date;autoFilled=true;}
      if(autoFilled)renderPrefIssues();
    }
    for(const id of ['probeGPHome','probeGPEntry']){$(id).classList.toggle('hide',!!g.actual||!!g.hint&&g.ok);$(id).disabled=gpProbeBusy||preparing||submitted||collectorBusy||!!state.pendingSave||gpBusy||resetBusy||recheckMode||batchRunning()||staleContext;updateText($(id),gpProbeBusy?'Checking GP…':'↻ Refresh detected GP');}
    const canBind=g.ok&&candidate&&!state.gpOfficeCode&&EVExtras.compareGP(state,candidate).ok;
    for(const id of ['bindGPHome','bindGPEntry']){
      $(id).classList.toggle('hide',!canBind);
      $(id).disabled=!!(preparing||submitted||collectorBusy||state.pendingSave||gpBusy||resetBusy||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing||staleContext);
      updateText($(id),candidate?(g.actual?'Use detected GP: ':g.home?'Use Home GP: ':'Use last seen GP: ')+candidate.name:'Use detected GP');
    }
  }
  async function bindGP(){
    if(!restored||preparing||submitted||collectorBusy||state.pendingSave||gpBusy||resetBusy||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing||staleContext)return;
    const g=gpCheck(),candidate=g.actual||g.hint;
    if(!g.ok||!candidate||!EVExtras.compareGP(state,candidate).ok)return msg('GP evidence unavailable or does not match the saved workspace.',true);
    if(!confirm('Use '+candidate.name+' ('+candidate.code+') as this workspace GP? '+(g.actual?'The current portal office is visible.':'This is only the last seen GP; the current form cannot verify it. Check the portal GP yourself.')+' Confirm the existing Excel plan and register belong to this GP. No payment will be submitted.'))return;
    const previous={gpName:state.gpName,gpOfficeCode:state.gpOfficeCode};
    try{pauseBatch();clearReview();state.gpName=state.gpName||candidate.name;state.gpOfficeCode=candidate.code;await persist();renderGP();buttons();msg(g.actual?'GP assigned from official portal identity.':'GP name saved from last seen identity; live GP still unverified. Automatic batch stays blocked.');}
    catch(e){if(!staleContext){state.gpName=previous.gpName;state.gpOfficeCode=previous.gpOfficeCode;}msg(e.message,true);}
  }
  $('bindGPHome').onclick=$('bindGPEntry').onclick=bindGP;
  $('probeGPHome').onclick=$('probeGPEntry').onclick=$('remittanceRefreshGP').onclick=()=>probeGP(true);
  let recoveryEvidence=null;
  function renderRecovery(){
    const pending=state.pendingSave;
    $('recoverSaveHome').classList.toggle('hide',!pending);
    $('saveRecovery').classList.toggle('hide',!pending);
    $('recoveryConfirm').disabled=!pending||recoveryEvidence?.token!==pending.token;
    $('recoveryNote').textContent=pending?'Assessment '+pending.asmt+' / Receipt '+pending.receipt+' / ₹'+pending.amount+'. Upload a fresh official register for the same GP to reconcile. '+(recoveryEvidence?.token===pending?.token?'Exact assessment, receipt, book, date and amount found. Confirm after checking the GP.':'Never retry an uncertain Save just because a receipt is missing.'):'';
  }
  $('recoverSaveHome').onclick=()=>{setView('entry');renderRecovery();};
  $('recoveryPick').onclick=()=>{$('recoveryFile').value='';$('recoveryFile').click();};
  $('recoveryFile').onchange=async()=>{
    const f=$('recoveryFile').files[0],p=state.pendingSave;if(!f||!p||staleContext)return;
    recoveryEvidence=null;renderRecovery();
    try{
      const grid=await readUpload(f);
      if(state.pendingSave?.token!==p.token||staleContext)return;
      if(!guardGP())return;
      const reg=ReceiptAudit.parseRegister(grid);
      const verdict=EVExtras.recoveryMatch(p,reg);
      if(!verdict.ok)throw Error(verdict.message);
      recoveryEvidence={token:p.token,row:verdict.row};
      renderRecovery();msg('Exact pending receipt found. Confirm the fresh register belongs to this GP before recording locally.');
    }catch(e){msg(e.message,true);}
  };
  $('recoveryConfirm').onclick=async()=>{
    const p=state.pendingSave,r=current();
    if(!p||!r||recoveryEvidence?.token!==p.token||r.asmt!==p.asmt||r.receipt!==p.receipt||staleContext||!guardGP())return;
    if(!confirm('Confirm this fresh official Collection Register belongs to the correct GP and exactly matches the actual received payment? This updates local progress only.'))return;
    try{
      EVExtras.logSuccess(state,r,p);r.done=true;r.held=false;delete state.pendingSave;
      if(state.recheck?.repairing){state.recheck.repairing=false;state.recheck.running=false;state.recheck.stopped=true;state.recheck.results[state.index]={asmt:r.asmt,receipt:r.receipt,status:'Recovered from register',advance:true,note:'Exact pending receipt found in the uploaded register and confirmed by the operator.'};}
      await persist();sessionStorage.removeItem(PENDING);sessionStorage.removeItem(AUTO);submitted=false;recoveryEvidence=null;refresh();if(recordedPlan())return await startCompletedPlanCheck();msg('Recovered recorded receipt locally. No new portal Save sent. Open the next assessment when ready.');
    }catch(e){recoveryEvidence=null;invalidateWorkspace();msg(e.message,true);}
  };
  $('advancedAudit').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_AUDIT_DASHBOARD'});if(!r?.ok)throw Error(r?.error||'Unable to open dashboard.');}catch(e){msg(e.message,true);}};
  function renderMini(){
    $('body').classList.toggle('mini-entry',mini);
    $('miniMode').textContent=mini?'Full controls':'Mini mode';
    const expected=current()?.expectedAmount;
    $('expectedPayment').classList.toggle('hide',!expected);
    $('expectedPayment').textContent=expected?'Expected actual payment: ₹'+expected:'';
  }
  $('miniMode').onclick=()=>{mini=!mini;sessionStorage.setItem('evMiniEntry',mini?'1':'0');renderMini();};
  $('goHistory').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_COLLECTION_HISTORY'});if(!r?.ok)throw Error(r?.error||'Could not open collection history.');}catch(e){msg(e.message,true);}};

  const recheckRows=()=>state.recheck?.source==='register'?(state.recheck.rows||[]):state.rows;
  const success=()=>page==='fieldcolentry.do'&&/Collections\s+were\s+Successfully\s+updated/i.test(document.body.innerText);
  const portalPending=()=>page===ENTRY&&current()?.asmt===pageAsmt&&/Approval\s*\/\s*Unremitted\s+Collections\s+Pending/i.test(document.body.innerText);
  const same=()=>page===ENTRY&&current()?.asmt===pageAsmt&&/Assessee\s+Details/i.test(document.body.innerText);
  function applyPanelMode(){
    $('assistantPanel').classList.toggle('hide',manualMode);
  }
  function setPanelMode(manual){
    manualMode=manual;
    sessionStorage.setItem(PANEL_MODE,manual?'manual':'open');
    applyPanelMode();
  }
  function showAssistant(){
    monitorLease=null;
    host.style.display='block';host.style.visibility='visible';host.inert=false;
    setPanelMode(false);$('body').classList.remove('hide');$('toggle').textContent='−';
    if(restored){buttons();probeGP(false);}
    syncMonitorVisibility();
  }
  function enterManualMode(){
    if(preparing||submitted||state.pendingSave||gpBusy||resetBusy||commandBusy||state.recheck?.running||state.recheck?.repairing){
      msg('Finish the current preparation or verify the pending Save. Pause or stop recheck before switching to Manual Mode.',true);return false;
    }
    pauseBatch();picking=false;sessionStorage.removeItem(AUTO);clearReview();
    setPanelMode(true);buttons();syncMonitorVisibility();return true;
  }
  function setView(view){
    if(view!=='import')discardDraft();
    if(!['home','entry','verify','import','gp','approval','remittance'].includes(view))view='home';
    if(view!=='entry')pauseBatch();
    const viewChanged=screen!==view;screen=view;sessionStorage.setItem(VIEW,view);
    if(view==='approval'){$('approvalStep1').classList.toggle('hide',page===APPROVAL_RESULTS);$('approvalStep2').classList.toggle('hide',page!==APPROVAL_RESULTS);if(page===APPROVAL_RESULTS)renderApprovalResults();}
    if(view==='remittance'){$('remitSearch').classList.toggle('hide',page===REMIT_RESULTS);$('remitResults').classList.toggle('hide',page!==REMIT_RESULTS);if(page===REMIT_RESULTS)renderRemit();$('openRemittance').classList.toggle('hide',page===REMITTANCE);$('remittanceFields').classList.toggle('hide',page!==REMITTANCE);if(page===REMITTANCE)loadRemittanceFields();}
    if(view!=='home')sessionStorage.setItem(LAST_VIEW,view);
    for(const v of ['home','entry','verify','import','gp','approval','remittance'])$(v+'Screen').classList.toggle('hide',v!==view);
    $('queueOverview').classList.toggle('hide',view!=='entry'&&!(view==='verify'&&recheckMode));
    $('assistantPanel').classList.toggle('entry-active',view==='entry');
    $('entryDock').classList.toggle('hide',view!=='entry');
    const statusTarget=$(view==='entry'?'statusDock':'statusHome');if($('status').parentElement!==statusTarget)statusTarget.appendChild($('status'));
    $('screenSubtitle').textContent={home:'HTAX Assistant',entry:'Tax Entry',verify:'Recheck & Verify',import:'Data import',gp:'GP workspaces',approval:'Tax Approval',remittance:'Bill Collector Remittance'}[view]+(state.gpName&&view!=='home'&&view!=='gp'?' • '+state.gpName:'');
    $('backHome').classList.remove('hide');
    $('backHome').title=view==='home'?'Return to last assistant screen':'Back to Home';
    $('backHome').setAttribute('aria-label',$('backHome').title);
    if(viewChanged)$('body').scrollTop=0;
    if(uiInitialized&&viewChanged&&view==='home'&&!manualMode)setTimeout(()=>probeGP(false),0);
    $('activeGP').textContent=state.gpName||'Not named';renderGP();renderMini();renderRecovery();
    $('homePlan').textContent=state.rows.length;
    $('homeRegister').textContent=state.registerSource?.rows?.length||0;
    const canResume=HTAXTools.nextPending(state)>=0&&!state.pendingSave&&!HTAXTools.unfinished(state)&&!state.recheck?.repairing;
    $('resumeQueue').classList.toggle('hide',!canResume);
    $('homeEntryNote').textContent=state.rows.length?state.rows.filter(r=>r.done).length+' / '+state.rows.length+' recorded':'Prepare and record collections';
    const run=state.recheck, checked=(run?.results||[]).filter(Boolean).length;
    $('homeRecheckNote').textContent=run?checked+' / '+recheckRows().length+' checked'+(run.running?' • Running':run.manualPaused?' • Paused':''):'Portal status and exact receipt matching';
    if(restored)displayRow();
  }
  chrome.runtime.onMessage?.addListener((request,sender,reply)=>{
    if(request?.type==='EV_TOGGLE_ASSISTANT'&&sender.id===chrome.runtime.id){
      if(staleContext){reply({ok:false,error:'Refresh the HTAX portal tab before reopening the Assistant.'});return;}
      if(!restored){
        sessionStorage.setItem(PANEL_MODE,'open');
        sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
        host.style.display='block';host.style.visibility='visible';host.inert=false;
        reply({ok:true,hidden:false});return;
      }
      if(manualMode||host.style.display==='none'||$('assistantPanel')?.classList.contains('hide')){
        monitorLease=null;showAssistant();setView('home');reply({ok:true,hidden:false});return;
      }
      if(request.openOnly===true){reply({ok:true,hidden:false});return;}
      const ok=enterManualMode();
      reply(ok?{ok:true,hidden:true}:{ok:false,error:'Finish preparation/Save or pause recheck before hiding the Assistant.'});return;
    }

    if(request?.type==='EV_PREVIEW_UPLOAD'&&sender.id===chrome.runtime.id&&sender.url===chrome.runtime.getURL('monitor.html')){
      if(!restored||staleContext||gpBusy||resetBusy||preparing||submitted||state.pendingSave||state.recheck?.running||!sameActivation(request,state)){reply({ok:false,error:'Check the active GP and pause any running recheck before upload.'});return;}
      try{
        monitorLease=null;showAssistant();
        setView('import');discardDraft();$('importType').value='auto';previewGrid(request.grid,request.name);
        $('previewBox').scrollIntoView({block:'nearest'});reply({ok:true});
      }catch(e){reply({ok:false,error:e.message});}
      return;
    }
    if(request?.type!=='EV_SELECT_VIEW'||sender.id!==chrome.runtime.id)return;
    if(!restored||staleContext){reply({ok:false,error:'Refresh this HTAX portal tab before reopening the assistant.'});return;}
    if(request.view==='manual'){
      const ok=enterManualMode();
      reply(ok?{ok:true}:{ok:false,error:'Finish preparation/Save or pause the current recheck before hiding the assistant.'});return;
    }
    if(request.view==='home'){
      monitorLease=null;showAssistant();setView('home');reply({ok:true});return;
    }
    const id=({entry:'goEntry',verify:'goVerify',import:'goImport',gp:'goGP',resume:'resumeQueue'})[request.view];
    if(!id)return;
    monitorLease=null;showAssistant();
    $(id).onclick();reply({ok:true});
  });
  $('goEntry').onclick=()=>{
    msg('');
    setView('entry');
    if(!state.rows.length){
      msg('No Excel plan loaded. Click ‹ Back → ↑ Excel ఫైల్ ఎంచుకోండి to load assessments, or open an assessment in portal.');
    }else if(page==='addRcptBookEntry.do'&&autoSaveMode&&!state.pendingSave&&!HTAXTools.unfinished(state)){
      const nextIdx=HTAXTools.nextPending(state);
      if(nextIdx>=0){state.index=nextIdx;open().catch(e=>msg(e.message,true));}
    }
  };
  function approvalBlocked(){
    return !restored||staleContext||preparing||submitted||collectorBusy||gpBusy||resetBusy||commandBusy||gpProbeBusy||state.pendingSave||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing||batchRunning();
  }
  function approvalStatus(){
    const g=gpCheck();$('approvalGP').textContent=g.message;$('approvalGP').classList.toggle('hide',g.ok&&g.verified);
    $('approvalDate').value=EVEntrySettings.today().split('-').reverse().join('/');
    return g;
  }
  function loadApprovalFields(){
    if(page!==APPROVAL)throw Error('Open Search Collection Approval first.');
    const g=approvalStatus();if(!g.ok)throw Error(g.message);
    const codeField=EVApprovalSearch.find(document,'bc'),dateField=EVApprovalSearch.find(document,'date');
    if(!codeField||!dateField)throw Error('BC Code or Approval Date field not uniquely detected. Fill the official search form manually.');
    const choices=EVApprovalSearch.choices(codeField),saved=EVApprovalSearch.collectorCode(state.settings?.collector);
    const current=EVApprovalSearch.code(codeField.value);
    $('approvalCodeLabel').classList.toggle('hide',codeField.tagName==='SELECT');
    $('approvalChoiceLabel').classList.toggle('hide',codeField.tagName!=='SELECT');
    $('approvalChoice').replaceChildren(new Option('Choose Bill Collector',''));
    for(const c of choices)$('approvalChoice').appendChild(new Option(c.label,c.code));
    const existing=codeField.tagName==='SELECT'?choices.some(c=>c.code===current)?current:'':current;
    // Use the saved collector only if the official search field is empty or unselected.
    const suggested=existing||(codeField.tagName==='SELECT'?choices.some(c=>c.code===saved)?saved:'':saved);
    $('approvalCode').value=suggested;
    $('approvalChoice').value=suggested;
    return {codeField,dateField,suggested};
  }
  let approvalPreparing=false;
  async function prepareApprovalSearch(automatic=false){
    if(approvalBlocked()||approvalPreparing)return msg('Finish or pause active entry/recheck before preparing approval search.',true);
    if(page!==APPROVAL)return msg('Open the official approval search from Home.',true);
    if(!guardGP())return;
    approvalPreparing=true;$('approvalPrepare').disabled=true;
    try{
      const initial=automatic?loadApprovalFields():{codeField:EVApprovalSearch.find(document,'bc'),dateField:EVApprovalSearch.find(document,'date')};
      if(!initial.codeField||!initial.dateField)throw Error('BC Code or Approval Date was not uniquely found. Use the official fields.');
      const chosen=initial.codeField.tagName==='SELECT'?$('approvalChoice').value:$('approvalCode').value.trim();
      if(chosen){
        const radios=initial.codeField.closest('tr')?.querySelectorAll('input[type=radio]');
        if(radios?.length===1&&!radios[0].disabled)radios[0].checked=true;
        EVApprovalSearch.fillCode(initial.codeField,chosen);
        await wait(300);
      }
      if(location.pathname!==EVApprovalSearch.PATH||!gpCheck().ok)throw Error('Portal page or GP changed. Review the search form.');
      const dateField=EVApprovalSearch.find(document,'date');
      if(!dateField)throw Error('Approval Date field not available after collector selection.');
      const today=EVEntrySettings.today(),date=EVApprovalSearch.fillDate(dateField,today);
      $('approvalDate').value=today.split('-').reverse().join('/');
      const actualCode=EVApprovalSearch.find(document,'bc');
      if(chosen&&(!actualCode||String(actualCode.value).trim()!==chosen))throw Error('Portal BC Code changed. Check manually.');
      $('approvalNote').textContent=chosen?'BC Code '+chosen+' · Approval Date '+date+' prepared. Press the official Search button when ready.':'Approval Date '+date+' prepared. Choose the actual Bill Collector, then Fill search details.';
      msg(chosen?'Search fields prepared.':'Select a BC Code to complete search preparation.');
      if(chosen&&autoApproveMode&&!manualMode&&!staleContext){
        const searchBtns=[...document.querySelectorAll('button,input[type=submit],input[type=button]')].filter(e=>visible(e)&&/^search$/i.test(String(e.value||e.textContent).trim()));
        if(searchBtns.length===1){
          const g=gpCheck(),id=g.actual||g.hint;
          if(g.ok&&id)sessionStorage.setItem(APPROVAL_CONTEXT,JSON.stringify({gp:id.code,collector:chosen,date:today,activation:state.activationId||'',seenAt:Date.now()}));
          sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
          msg('Auto-Approval: Searching pending collections…');
          await wait(250);
          searchBtns[0].click();
        }
      }
    }catch(e){$('approvalNote').textContent=e.message;msg(e.message,true);}
    finally{approvalPreparing=false;$('approvalPrepare').disabled=false;}
  }
  $('approvalPrepare').onclick=()=>prepareApprovalSearch(false);
  async function goApproval(){
    if(approvalBlocked())return msg('Finish or pause any active entry/recheck and verify pending Save first.',true);
    if(!guardGP())return;
    pauseBatch();sessionStorage.removeItem(AUTO);clearReview();setView('approval');approvalStatus();
    if(page===APPROVAL_RESULTS){renderApprovalResults();return;}
    if(page===APPROVAL){await prepareApprovalSearch(true);return;}
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
    location.assign(location.origin+EVApprovalSearch.PATH);
  }
  $('goApproval').onclick=()=>goApproval().catch(e=>msg(e.message,true));
  let approvalLedger=null;
  function approvalContext(){
    try{
      const c=JSON.parse(sessionStorage.getItem(APPROVAL_CONTEXT)||'null'),g=gpCheck(),id=g.actual||g.hint;
      return c&&id&&g.ok&&c.gp===id.code&&c.activation===(state.activationId||'')&&c.date===EVEntrySettings.today()&&Date.now()-c.seenAt<=30*60000&&c.seenAt<=Date.now()?c:null;
    }catch{return null;}
  }
  function captureApprovalSearch(e){
    if(page!==APPROVAL||manualMode||screen!=='approval'||approvalBlocked())return;
    const target=e.target?.closest?.('button,input[type=submit],input[type=button]');
    if(!target||!/^search$/i.test(String(target.value||target.textContent).trim()))return;
    sessionStorage.removeItem(APPROVAL_CONTEXT);
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
    const code=EVApprovalSearch.find(document,'bc'),date=EVApprovalSearch.find(document,'date'),g=gpCheck(),id=g.actual||g.hint;
    const radio=code?.closest('tr')?.querySelectorAll('input[type=radio]'),allRadios=[...document.querySelectorAll('input[type=radio]')];
    // The official result must be reached by a real BC Code search, not a direct GET.
    if(!code||!date||!g.ok||!id||allRadios.length&&(radio?.length!==1||!radio[0].checked))return;
    const collector=EVApprovalSearch.code(code.value),day=EVExtras.dateKey(date.value);
    if(collector&&day===EVEntrySettings.today())sessionStorage.setItem(APPROVAL_CONTEXT,JSON.stringify({gp:id.code,collector,date:day,activation:state.activationId||'',seenAt:Date.now()}));
  }
  if(page===APPROVAL)document.addEventListener('click',captureApprovalSearch,true);
  if(page===APPROVAL_RESULTS){
    const onApprovalAction=e=>{
      if(manualMode||screen!=='approval'||approvalBlocked()||!e.isTrusted)return;
      const b=e.submitter||e.target?.closest?.('button,input[type=submit],input[type=button]');
      if(!b||!/^(submit|save|approve|approve all|update|confirm)$/i.test(String(b.value||b.textContent).trim()))return;
      sessionStorage.setItem('evAfterApproval',JSON.stringify({at:Date.now(),activation:state.activationId||''}));
      notifySmart('Tax Approval Submitted','Collection approval submitted for '+(state.gpName||'active GP')+'. Verify portal confirmation.');
    };
    document.addEventListener('click',onApprovalAction,true);
    document.addEventListener('submit',onApprovalAction,true);
  }
  function renderApprovalResults(){
    if(page!==APPROVAL_RESULTS)return;
    try{
      const rows=EVApprovalResults.read(document),pending=rows.filter(EVApprovalResults.pending),total=pending.reduce((s,r)=>s+(r.amount||0),0),invalid=pending.some(r=>r.amount===null);
      $('approvalResultSummary').textContent='Pending: '+pending.length+' / '+rows.length+' · '+(invalid?'Amount needs review':'₹'+(total/100).toFixed(2));
      $('approvalAllPending').disabled=!pending.length||approvalBlocked();
      $('approvalAllPending').textContent=pending.length?'✓ Set All Pending ('+pending.length+') → Approved':'✓ All rows Approved';
      const context=approvalContext(),matches=EVApprovalResults.review(rows,approvalLedger,context).filter(x=>x.ok);
      $('approvalMatchSummary').textContent=!context?'Search GP/collector not verified. Return to Step 1, confirm the portal GP and search by BC Code.':!approvalLedger?'Upload the original actual-payment ledger for this GP and collector.':'Exact matches: '+matches.length+' · Pending to review: '+(pending.length-matches.length);
      $('approvalDraftMatched').disabled=!context||!approvalLedger||!matches.length||approvalBlocked();
    }catch(e){$('approvalResultSummary').textContent=e.message;$('approvalAllPending').disabled=true;$('approvalDraftMatched').disabled=true;}
  }
  $('approvalAllPending').onclick=()=>{
    if(approvalBlocked()||page!==APPROVAL_RESULTS)return;
    try{
      const rows=EVApprovalResults.read(document),pending=rows.filter(EVApprovalResults.pending);
      if(!pending.length)throw Error('No Pending entries found.');
      const total=pending.reduce((s,r)=>s+(r.amount||0),0);
      if(!confirm('Set all '+pending.length+' Pending entries (₹'+(total/100).toLocaleString('en-IN',{minimumFractionDigits:2})+') to Approved? Review the list and click Submit on the portal to finalize.'))return;
      const count=EVApprovalResults.approveAll(document);
      renderApprovalResults();
      msg(count+' Pending entries changed to Approved. Now click the portal Submit button.');
    }catch(e){msg(e.message,true);}
  };
  $('approvalReload').onclick=renderApprovalResults;
  $('approvalLedgerTemplate').onclick=()=>downloadText(EVBatch.HEAD.join(',')+'\r\n','HTAX_Actual_Payment_Ledger_Blank.csv');
  $('approvalLedgerFile').onchange=async()=>{
    approvalLedger=null;const file=$('approvalLedgerFile').files[0],ctx=approvalContext();
    if(!file||!ctx||approvalBlocked())return renderApprovalResults();
    try{
      const grid=await readUpload(file);
      if(ReceiptAudit.looksLikeRegister(grid)||grid.some(r=>r.some(x=>/^E-VEDHIKA DEMO ONLY$/i.test(String(x??'').trim()))))throw Error('Use original payment evidence, not a collection register or demo.');
      const ledger=EVBatch.parse(grid,localDay()),after=approvalContext();
      if(!after||after.gp!==ctx.gp||after.collector!==ctx.collector||ledger.meta.gp!==ctx.gp||ledger.meta.collector!==ctx.collector||approvalBlocked())throw Error('Ledger GP or collector does not match the actual approval search.');
      approvalLedger=ledger;renderApprovalResults();
    }catch(e){msg(e.message,true);renderApprovalResults();}
  };
  $('approvalDraftMatched').onclick=()=>{
    if(approvalBlocked()||page!==APPROVAL_RESULTS)return;
    try{
      const c=approvalContext();if(!c||!approvalLedger)throw Error('Verified search context and payment ledger required.');
      const rows=EVApprovalResults.read(document),matches=EVApprovalResults.review(rows,approvalLedger,c).filter(x=>x.ok);
      if(!matches.length)throw Error('No matching pending payments.');
      const total=matches.reduce((s,x)=>s+x.row.amount,0);
      if(!confirm('Set '+matches.length+' matched payments (₹'+(total/100).toFixed(2)+') to Approved on screen only? Confirm the logged-in GP '+c.gp+', collector '+c.collector+' and original received receipts are correct. No approval is submitted.'))return;
      const now=approvalContext();if(!now||now.gp!==c.gp||now.collector!==c.collector||approvalBlocked())throw Error('Approval context changed.');
      const fresh=EVApprovalResults.read(document),again=EVApprovalResults.review(fresh,approvalLedger,now).filter(x=>x.ok);
      const keys=xs=>xs.map(x=>[x.row.asmt,x.row.book,x.row.receipt,x.row.date,x.row.amount].join('|')).sort().join(';');
      if(keys(matches)!==keys(again))throw Error('Pending rows changed during review. Refresh and check again.');
      const count=EVApprovalResults.draft(fresh,approvalLedger,now);
      renderApprovalResults();msg(count+' verified dropdowns set to Approved. Review the official page before any authorized submission.');
    }catch(e){msg(e.message,true);}
  };
  $('approvalBackSearch').onclick=()=>{if(approvalBlocked())return;approvalLedger=null;sessionStorage.removeItem(APPROVAL_CONTEXT);sessionStorage.setItem(PANEL_OPEN_ONCE,'1');location.assign(location.origin+EVApprovalSearch.PATH);};

  const remitKey='evRemitSearchAt';
  function rememberRemitSearch(e){
    if(manualMode||screen!=='remittance'||approvalBlocked())return;
    const b=e.submitter||e.target?.closest?.('button,input[type=submit],input[type=button]');
    if(b&&/^search$/i.test(String(b.value||b.textContent).trim()))sessionStorage.setItem(remitKey,String(Date.now()));
  }
  if(page===REMITTANCE){
    sessionStorage.removeItem(remitKey);
    document.addEventListener('click',rememberRemitSearch,true);
    document.addEventListener('submit',rememberRemitSearch,true);
  }
  function renderRemit(){
    if(page!==REMIT_RESULTS)return;
    const fmt=v=>'₹'+(v/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
    try{
      const {records,selected,sum,portal,duplicates}=EVRemitResults.read(document);
      $('remitCounts').textContent=selected.length+' / '+records.length+' receipts selected';
      $('remitSum').textContent='Selected total '+fmt(sum);
      $('remitPortal').textContent=portal===null?'Portal amount unavailable':'Portal amount '+fmt(portal);
      $('remitLines').textContent=selected.map(r=>'Asmt '+r.asmt+' · '+r.book+'/'+r.receipt+' · '+fmt(r.paise)+' · '+r.date).join('\n')||'No receipts selected';
      const ok=!duplicates.length&&selected.length&&sum>0&&portal===sum;
      $('remitCheck').textContent=duplicates.length?'Duplicate book/receipt: '+duplicates.slice(0,4).join(', '):!selected.length?'Select receipts on the portal.':portal===null?'Check Amount (Rs) manually.':ok?'Totals match. No remittance submitted.':'Check amount before Submit. Difference '+fmt(Math.abs(sum-portal));
      $('remitCheck').className=ok?'small':'warn';
    }catch(e){
      for(const k of ['remitCounts','remitSum','remitPortal','remitLines'])$(k).textContent='';
      $('remitCheck').className='warn';$('remitCheck').textContent=e.message;
    }
  }
  $('remitRefresh').onclick=renderRemit;
  $('remitNew').onclick=()=>{
    if(approvalBlocked())return msg('Finish the active operation first.',true);
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');location.assign(location.origin+EVRemittance.PATH);
  };
  if(page===REMIT_RESULTS){
    let timer;
    const schedule=()=>{if(screen==='remittance'&&!manualMode){clearTimeout(timer);timer=setTimeout(renderRemit,100);}};
    for(const type of ['click','change','input'])document.addEventListener(type,schedule,true);
    const onRemitSubmit=e=>{
      if(!e.isTrusted)return;
      const b=e.submitter||e.target?.closest?.('button,input[type=submit],input[type=button]');
      if(!b||!/^(submit|save|remit|confirm)$/i.test(String(b.value||b.textContent).trim()))return;
      try{
        const {selected,sum}=EVRemitResults.read(document);
        notifySmart('Remittance Submitted · '+(state.gpName||'GP'),selected.length+' receipts · Total ₹'+(sum/100).toLocaleString('en-IN',{minimumFractionDigits:2})+' submitted.');
      }catch{
        notifySmart('Remittance Submitted','Bill Collector remittance submitted for '+(state.gpName||'active GP')+'.');
      }
    };
    document.addEventListener('click',onRemitSubmit,true);
    document.addEventListener('submit',onRemitSubmit,true);
  }
  function loadRemittanceFields(){
    if(page!==REMITTANCE)return;
    try{
      const f=EVRemittance.fields(document),select=$('remittanceCollector'),today=EVEntrySettings.today();
      const choices=EVRemittance.options(f.collector);
      select.replaceChildren(new Option('Select Bill Collector',''));
      for(const c of choices)select.appendChild(new Option(c.label,c.value));
      let suggested=EVRemittance.suggestedCollector(f.collector,state.settings?.collector);
      if(!suggested&&choices.length===1)suggested=choices[0].value;
      select.value=suggested;
      const savedCashier=sessionStorage.getItem('evLastCashierCode')||'1';
      $('remittanceCashier').value=String(f.cashier.value||'').trim()||savedCashier;
      $('remittanceCashier').readOnly=!!(f.cashier.readOnly||f.cashier.disabled);
      $('remittanceDate').max=today;
      $('remittanceDate').value=EVRemittance.dateDraft(f.date,today)||today;
      $('remittancePrepare').disabled=false;
      $('remittanceNote').textContent=choices.length?'Check the actual date and cashier code. Collector options come from the official form.':'No Bill Collector options are available yet. Use the official form or refresh fields.';
    }catch(e){$('remittancePrepare').disabled=true;$('remittanceNote').textContent=e.message;}
  }
  async function prepareRemittance(autoClickSearch=false){
    if(page!==REMITTANCE||approvalBlocked()||approvalPreparing)return msg('Finish active entry/recheck and open the official remittance search first.',true);
    if(!guardGP())return;
    try{
      const f=EVRemittance.fields(document);
      const cashierVal=$('remittanceCashier').value.trim();
      const collectorVal=$('remittanceCollector').value;
      const dateVal=$('remittanceDate').value;
      EVRemittance.fill(f,{cashier:cashierVal,collector:collectorVal,date:dateVal},EVEntrySettings.today());
      if(cashierVal)sessionStorage.setItem('evLastCashierCode',cashierVal);
      $('remittanceNote').textContent='Fields prepared. Check the correct GP and actual values, then press Search on the portal.';
      msg('Remittance search details prepared.');
      if(autoClickSearch&&autoRemitMode&&!manualMode&&!staleContext&&cashierVal&&collectorVal&&dateVal){
        const searchBtns=[...document.querySelectorAll('button,input[type=submit],input[type=button]')].filter(e=>visible(e)&&/^search$/i.test(String(e.value||e.textContent).trim()));
        if(searchBtns.length===1){
          sessionStorage.setItem(remitKey,String(Date.now()));
          sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
          msg('Auto-Remittance: Searching receipts…');
          await wait(250);
          searchBtns[0].click();
        }
      }
    }catch(e){$('remittanceNote').textContent=e.message;msg(e.message,true);}
  }
  $('remittancePrepare').onclick=prepareRemittance;
  $('remittanceRefresh').onclick=loadRemittanceFields;
  function goRemittance(){
    if(approvalBlocked()||approvalPreparing)return msg('Finish or pause any active entry/recheck and verify pending Save first.',true);
    if(!guardGP())return;
    pauseBatch();sessionStorage.removeItem(AUTO);clearReview();setView('remittance');
    if(page===REMIT_RESULTS){msg('');return;}
    if(page===REMITTANCE){msg('Official remittance search ready.');return;}
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
    location.assign(location.origin+EVRemittance.PATH);
  }
  $('approvalToRemit').onclick=goRemittance;
  $('goRemittance').onclick=$('openRemittance').onclick=goRemittance;
  $('goVerify').onclick=()=>{msg('');setView('verify');renderRecheck();};
  $('pickExcel').onclick=$('chooseAgain').onclick=$('entryPickExcel').onclick=()=>{
    const inp=$('file');
    if(!inp)return;
    try{inp.value='';}catch{}
    try{inp.focus();}catch{}
    try{inp.click();}catch(e){msg('File picker blocked: '+e.message,true);}
  };
  $('goImport').onclick=()=>{msg('');setView('import');};
  $('goManage').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_MANAGEMENT'});if(!r?.ok)throw Error(r?.error||'Unable to open management.');}catch(e){msg(e.message,true);}};
  $('goValidation').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_MANAGEMENT',view:'validation'});if(!r?.ok)throw Error(r?.error||'Unable to open validation.');}catch(e){msg(e.message,true);}};
  $('resumeQueue').onclick=()=>resumeQueue().catch(e=>msg(e.message,true));
  $('goDemo').onclick=async()=>{try{const r=await chrome.runtime.sendMessage({type:'EV_OPEN_TAX_DEMO'});if(!r?.ok)throw Error(r?.error||'Unable to open demo.');}catch(e){msg(e.message,true);}};
  $('goGP').onclick=()=>{msg('');picking=false;setView('gp');refreshGPMenu().catch(e=>msg(e.message,true));};
  $('backHome').onclick=()=>{
    if(!restored||staleContext)return;
    picking=false;msg('');
    if(screen==='home'){
      // Home has a visible return action. Never use browser history, close or submit.
      const last=sessionStorage.getItem(LAST_VIEW);
      const target={entry:'goEntry',verify:'goVerify',import:'goImport',gp:'goGP',approval:'goApproval',remittance:'goRemittance'}[last]||'goEntry';
      $(target).onclick();return;
    }
    setView('home');
    if(recheckMode&&state.recheck?.running)chrome.storage.local.set({[STOP_REQUEST]:{token:state.recheck.token,id:crypto.randomUUID(),action:'pause'}}).catch(e=>msg(e.message,true));
  };
  const hasWorkspaceData=s=>!!(s?.gpName||s?.rows?.length||s?.registerSource?.rows?.length||s?.recheck||s?.auditCheck);
  const unfinishedRun=s=>!!(s?.recheck&&!s.recheck.finished&&!s.recheck.stopped);
  const cleanGP=x=>String(x??'').trim().replace(/\s+/g,' ').slice(0,80);
  const sameActivation=(a,b)=>(a?.activationId||'')===(b?.activationId||'');
  function withWorkspaceLock(work){
    // Serialize storage changes across same-origin tabs when Web Locks is available.
    return globalThis.navigator?.locks?.request?globalThis.navigator.locks.request('evedhika-htax-workspace-write',work):work();
  }
  async function commitWorkspace(next,mode='save',expected=state.activationId||'',archives){
    const res=await chrome.runtime.sendMessage({type:'EV_COMMIT_WORKSPACE',mode,expectedActivation:expected,expectedRevision:workspaceRevision,state:next,archives});
    if(!res?.ok)throw new Error(res?.error||'Could not save assistant data.');
    workspaceRevision=res.writeRevision;next.writeRevision=res.writeRevision;
  }
  function clearTabSession(id){
    for(const key of [AUTO,PENDING,RECHECK,VIEW,LAST_VIEW,PANEL_OPEN_ONCE,BATCH_RUN,APPROVAL_CONTEXT,'evAfterApproval'])sessionStorage.removeItem(key);
    sessionStorage.setItem(ACTIVATION,id||'');
  }
  function clearWorkspaceInputs(){
    showPrefs();for(const id of ['auditStart','auditEnd','paste','file','gpNewName','gpCurrentName'])$(id).value='';
    $('importType').value='auto';$('recheckSource').value='plan';
    // Clear the rendered list as well as the underlying archive storage.
    const sel=$('gpSavedSelect');sel.replaceChildren();
    const opt=document.createElement('option');opt.value='';opt.textContent='Select saved GP';sel.appendChild(opt);sel.value='';
    $('gpSavedInfo').textContent='No saved GP workspaces yet.';$('gpRestore').disabled=true;
  }
  function applyReset(next){
    if(!next?.resetId||sameActivation(next,state))return;
    const inFlight=staleContext||preparing||submitted||recheckMode||commandBusy||gpBusy;
    state=next;workspaceRevision=Number(next.writeRevision)||0;capturedGP=null;officeBook=null;EVExtras.forgetGP(sessionStorage);clearTabSession(next.activationId);
    picking=false;recheckMode=false;auditResult=null;monitorLease=null;clearReview();
    clearWorkspaceInputs();setView('home');refresh();syncMonitorVisibility();
    if(inFlight){
      // An older async preparation/navigation may still be unwinding. Disable this document.
      staleContext=true;
      for(const el of root.querySelectorAll('button,input,textarea,select'))el.disabled=true;
      $('toggle').disabled=false;syncMonitorVisibility();
      msg('All local data cleared. Refresh this HTAX page before starting fresh; discard any old prepared form.',true);
    }else msg('Reset complete. All assistant records and saved GPs cleared. Upload a fresh Excel plan.');
  }
  async function resetAllData(){
    if(!restored||staleContext||resetBusy)return;
    if(submitted||state.pendingSave)return msg('Verify the pending collection Save before resetting.',true);
    if(!confirm('Reset ALL assistant data?\n\nAll uploaded plans/registers, progress, receipt audits, saved GPs and settings will be permanently cleared. Export important reports first. Portal collections are NOT deleted. Continue?'))return;
    resetBusy=true;$('resetAll').disabled=true;
    try{
      const result=await chrome.runtime.sendMessage({type:'EV_RESET_ALL'});
      if(!result?.ok)throw new Error(result?.error||'Reset failed.');
      applyReset(result.state);
    }catch(e){msg(e.message,true);}
    finally{resetBusy=false;if(!staleContext)$('resetAll').disabled=false;}
  }
  $('resetAll').onclick=()=>resetAllData();
  function gpBlocked(s=state){return !!(preparing||submitted||s?.pendingSave||unfinishedRun(s)||s?.recheck?.repairing||commandBusy);}
  async function refreshGPMenu(){
    const data=await chrome.storage.local.get(GP_ARCHIVE),saved=Array.isArray(data[GP_ARCHIVE])?data[GP_ARCHIVE]:[];
    const currentNameRequired=hasWorkspaceData(state)&&!state.gpName;
    const actual=gpCheck().actual;if(actual&&!$('gpNewName').value&&!EVExtras.matches(state.gpName||state.gpOfficeCode||'',actual))$('gpNewName').value=actual.name;
    $('gpCurrentNameBox').classList.toggle('hide',!currentNameRequired);
    const select=$('gpSavedSelect'),previous=select.value;select.replaceChildren();
    const prompt=document.createElement('option');prompt.value='';prompt.textContent='Select saved GP';select.appendChild(prompt);
    for(const item of saved){
      const option=document.createElement('option');option.value=item.id;
      option.textContent=(item.name||'Unnamed GP')+' — '+(item.state?.rows?.length||0)+' plan / '+(item.state?.registerSource?.rows?.length||0)+' register';
      select.appendChild(option);
    }
    select.value=saved.some(x=>x.id===previous)?previous:'';
    $('gpSavedInfo').textContent=saved.length?saved.length+' saved workspace'+(saved.length===1?'':'s'):'No saved GP workspaces yet.';
    $('gpCreate').disabled=gpBusy||staleContext;
    $('gpRestore').disabled=gpBusy||staleContext||!select.value;
  }
  async function changeGP(restoreId=''){
    if(!restored||gpBusy||resetBusy||staleContext)return;
    if(gpBlocked())return msg('Finish or stop the current recheck and verify any pending Save before switching GP.',true);
    const name=cleanGP($('gpNewName').value),oldName=state.gpName||cleanGP($('gpCurrentName').value);
    if(hasWorkspaceData(state)&&!oldName)return msg('Enter the current GP name so the previous workspace can be saved.',true);
    if(!restoreId&&!name)return msg('Enter the new GP name or code.',true);
    if(!restoreId&&oldName&&name.toLowerCase()===oldName.toLowerCase())return msg('This is the current GP. Enter a different GP name, or include the new book number in the name.',true);
    if(!confirm((restoreId?'Open the selected saved GP?':'Start a fresh workspace for '+name+'?')+'\nCurrent GP work will be saved locally. Confirm you have selected the intended GP in the ePanchayat portal.'))return;
    gpBusy=true;$('gpCreate').disabled=true;$('gpRestore').disabled=true;
    let changed=false;
    try{
      await withWorkspaceLock(async()=>{
        const data=await chrome.storage.local.get([KEY,GP_ARCHIVE]),stored=data[KEY]||state;
        if(!sameActivation(stored,state)){invalidateWorkspace();throw new Error('The active GP changed in another tab. Refresh this tab.');}
        if(gpBlocked(stored))throw new Error('A collection or recheck is still active. Verify or stop it first.');
        let archives=Array.isArray(data[GP_ARCHIVE])?data[GP_ARCHIVE].slice():[];
        const target=restoreId?archives.find(x=>x.id===restoreId):null;
        if(restoreId&&!target)throw new Error('Saved GP not found. Refresh the list.');
        if(target&&gpBlocked(target.state))throw new Error('Saved workspace has a pending operation. Do not resume until reviewed.');
        if(!restoreId&&archives.some(x=>String(x.name).toLowerCase()===name.toLowerCase()))throw new Error('This GP already has a saved workspace. Choose it under Saved GP workspaces.');
        if(hasWorkspaceData(stored)){
          const id=stored.workspaceId||crypto.randomUUID();
          const prior={...stored,workspaceId:id,gpName:oldName};
          delete prior.opened;
          archives=archives.filter(x=>x.id!==id);
          archives.unshift({id,name:oldName,savedAt:new Date().toISOString(),state:prior});
        }
        if(target)archives=archives.filter(x=>x.id!==target.id);
        const next=target?{...target.state,workspaceId:target.id,gpName:target.name,activationId:crypto.randomUUID()}:{workspaceId:crypto.randomUUID(),gpName:name,activationId:crypto.randomUUID(),rows:[],index:0,settings:{collector:'',book:'',date:''}};
        delete next.opened;
        const previous=state;
        state=next;
        try{await commitWorkspace(next,'switch',previous.activationId||'',archives);}
        catch(e){if(sameActivation(state,next))state=previous;throw new Error('Could not save the GP workspaces. No switch completed. '+e.message);}
        if(!sameActivation(state,next))throw new Error('Workspace was reset. Refresh this HTAX page.');
        changed=true;
      });
      if(!changed)return;
      clearTabSession(state.activationId);
      picking=false;recheckMode=false;auditResult=null;monitorLease=null;clearReview();
      showPrefs();$('auditStart').value='';$('auditEnd').value='';$('paste').value='';$('file').value='';$('importType').value='auto';$('recheckSource').value='plan';$('gpNewName').value='';$('gpCurrentName').value='';
      setView('home');refresh();syncMonitorVisibility();
      msg('Active GP: '+state.gpName+'. '+(restoreId?'Saved workspace reopened.':'Fresh workspace ready. Upload the new GP Excel and set its collector, book and actual payment date.')+' Confirm the portal GP matches.');
    }catch(e){msg(e.message,true);}
    finally{gpBusy=false;if(changed&&!staleContext){refresh();syncMonitorVisibility();}else if(!staleContext)await refreshGPMenu().catch(()=>{});}
  }
  $('gpCreate').onclick=()=>changeGP().catch(e=>msg(e.message,true));
  $('gpSavedSelect').onchange=()=>{$('gpRestore').disabled=gpBusy||!$('gpSavedSelect').value;};
  $('gpRestore').onclick=()=>changeGP($('gpSavedSelect').value).catch(e=>msg(e.message,true));
  function invalidateWorkspace(){
    pauseBatch();staleContext=true;picking=false;clearReview();
    for(const el of root.querySelectorAll('button,input,textarea,select'))el.disabled=true;
    $('toggle').disabled=false;
    $('status').textContent='The workspace changed in another tab. Refresh (Ctrl+R) to reopen the current workspace. Do not submit an old form.';
    $('status').classList.toggle('error',true);syncMonitorVisibility();
  }
  function syncMonitorVisibility(){
    // The independent Chrome panel stays mounted across portal navigations.
    // If it closes, its short lease expires and the original on-page controls return.
    if(!uiInitialized)return;
    applyPanelMode();
    const hide=manualMode||!!(state.recheck&&!state.recheck.finished&&!state.recheck.stopped&&!state.recheck.repairing&&!staleContext&&monitorLease?.token===state.recheck.token&&monitorLease.until>Date.now());
    const display=hide?'none':'block',visibility=hide?'hidden':'visible';
    if(host.style.display!==display)host.style.display=display;
    if(host.style.visibility!==visibility)host.style.visibility=visibility;
    if(host.inert!==hide)host.inert=hide;
  }
  function openStableMonitor(){
    // Invoke from a click, before awaiting storage, to preserve the user gesture.
    chrome.runtime.sendMessage({type:'EV_OPEN_RECHECK_MONITOR'}).then(result=>{
      if(result?.ok)chrome.storage.local.set({[MONITOR_SHOW]:Date.now()}).catch(()=>{});
      else msg(result?.error||'Could not open Recheck Monitor. Continue using the in-page Assistant.',true);
    }).catch(e=>msg(e.message,true));
  }
  async function pauseRecheck(){
    const run=state.recheck;if(!recheckMode||!run?.running)return;
    run.running=false;run.manualPaused=true;await persist();refresh();msg('Paused. Resume continues from the next unchecked assessment.');
  }
  async function checkStopRequest(){
    const run=state.recheck;if(!recheckMode||!run?.running)return false;
    const data=await chrome.storage.local.get(STOP_REQUEST),req=data[STOP_REQUEST];
    if(req?.token!==run.token||req.id&&req.id===run.lastCommand)return false;
    if(req.action==='resume')return false;
    run.lastCommand=req.id||'legacy-stop';
    if(req.action==='pause')await pauseRecheck();else await stopRecheck();
    return true;
  }
  async function resumeRecheck(){
    const run=state.recheck;if(!recheckMode||!run?.manualPaused||run.running||run.finished||run.stopped)return;
    showAssistant();run.manualPaused=false;run.running=true;await persist();renderRecheck();
    const existing=run.retryPending?null:run.results[run.index];
    if(existing?.advance)await advanceRecheck();
    else if(existing){run.running=false;await persist();renderRecheck();msg('Review this assessment before continuing.');}
    else await recheckNavigate();
  }
  async function handlePausedCommand(){
    const run=state.recheck;if(commandBusy||!restored||!recheckMode||!run||run.running||run.finished||run.stopped)return;
    commandBusy=true;
    try{
      const data=await chrome.storage.local.get(STOP_REQUEST),req=data[STOP_REQUEST];
      if(req?.token!==run.token||!req.id||req.id===run.lastCommand)return;
      run.lastCommand=req.id;
      if(req.action==='stop')await stopRecheck();
      else if(req.action==='resume'&&run.manualPaused)await resumeRecheck();
      else await persist();
    }finally{commandBusy=false;}
  }
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area!=='local')return;
    if(restored&&changes[KEY]&&!sameActivation(changes[KEY].newValue,state)){const next=changes[KEY].newValue;if(next?.resetId&&next.resetId===next.activationId)applyReset(next);else invalidateWorkspace();return;}
    if(changes.evBookCaptureV1){officeBook=changes.evBookCaptureV1.newValue;if(restored&&!staleContext){renderGP();buttons();}}
    if(changes.evCapturedGP){
      const nextHint=changes.evCapturedGP.newValue;
      capturedGP=EVExtras.validGPHint(nextHint);
      if(!capturedGP){EVExtras.forgetGP(sessionStorage);officeBook=null;}
      else if(capturedGP.code!==EVExtras.lastSeenGP(sessionStorage)?.code){officeBook=null;EVExtras.rememberGP(sessionStorage,capturedGP,capturedGP.seenAt||Date.now(),capturedGP.source||'home-auto');}
      if(restored&&!staleContext){renderGP();buttons();}
    }
    if(changes[MONITOR_LEASE]){
      monitorLease=changes[MONITOR_LEASE].newValue;
      if(monitorLease?.home&&!state.recheck?.finished&&monitorLease.token===state.recheck?.token){picking=false;setView(monitorLease.view==='verify'?'verify':'home');}
      syncMonitorVisibility();
    }
    if(changes[STOP_REQUEST]&&restored&&!staleContext&&!state.recheck?.running)handlePausedCommand().catch(e=>msg(e.message,true));
  });
  setInterval(syncMonitorVisibility,500);

  // Keep background tab alive so Tax Entry / Recheck / Arrear workflows keep running when user switches tabs
  let bgKeepAliveTimer=null;
  function startBgKeepAlive(){
    if(bgKeepAliveTimer)return;
    bgKeepAliveTimer=setInterval(()=>{
      try{chrome.runtime.sendMessage({type:'EV_BG_PING',page,asmt:pageAsmt||''}).catch(()=>{});}catch{}
      if(restored&&!staleContext){
        if(recheckMode&&state.recheck?.running&&!preparing&&!submitted&&String(page||'').toLowerCase()===ENTRY.toLowerCase()){
          processRecheck().catch(()=>{});
        }else if(!manualMode&&batchRunning()&&!preparing&&!submitted&&!state.pendingSave){
          if(same())prepare().catch(()=>{});
        }
      }
    },650);
  }
  let evAsstPort=null, evAsstLock=false;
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
  startBgKeepAlive();
  document.addEventListener('visibilitychange',()=>{
    if(!restored||staleContext||manualMode)return;
    if(document.visibilityState==='visible'){
      syncMonitorVisibility();
      if(recheckMode&&state.recheck?.running&&!preparing&&!submitted)processRecheck().catch(()=>{});
      else if(same()&&autoSaveMode&&!preparing&&!submitted&&!state.pendingSave&&current()&&!current().done&&!current().held)prepare().catch(()=>{});
    }
  });

  setInterval(()=>{if(restored&&!staleContext&&!manualMode&&!preparing&&!submitted&&!collectorBusy&&!gpBusy&&!resetBusy){if(!capturedGP||!officeBook)probeGP(false);else renderGP();}},2000);
  function contextError(error){
    return /extension context invalidated|extension context.*destroyed|message port closed/i.test(String(error?.message??error));
  }
  function invalidateUI(){
    pauseBatch();staleContext=true;
    for(const el of root.querySelectorAll?.('button,input,textarea,select')||[])el.disabled=true;
    $('status').textContent='Extension was reloaded. Refresh this HTAX page (Ctrl+R) before continuing.';
    $('status').classList.toggle('error',true);syncMonitorVisibility();
  }
  async function persist(){
    try{await withWorkspaceLock(async()=>{if(staleContext||gpBusy||resetBusy)throw new Error('Workspace is changing. Refresh before continuing.');const data=await chrome.storage.local.get(KEY);if(!sameActivation(data[KEY],state)){invalidateWorkspace();throw new Error('Active GP changed. Refresh before continuing.');}if((Number(data[KEY]?.writeRevision)||0)!==workspaceRevision){invalidateWorkspace();throw Error('Workspace changed in another tab. Refresh before continuing; no Save sent.');}await commitWorkspace(state,'save',state.activationId||'');});}
    catch(e){if(contextError(e)){invalidateUI();throw e;}if(/Workspace changed in another tab/i.test(e.message))invalidateWorkspace();throw e;}
  }
  globalThis.addEventListener?.('unhandledrejection',e=>{if(contextError(e.reason)){e.preventDefault();invalidateUI();}});
  function localDay(){return EVEntrySettings.today();}
  function showPrefs(){
    const today=localDay();
    $('datePref').max=today;
    $('batchFirst').value=state.verifiedBatch?.first||'';
    $('batchLast').value=state.verifiedBatch?.last||'';
    resetCollectorSelectors();
    $('entryYearLabel').textContent='Entry settings ('+ReceiptAudit.fiscalLabel(ReceiptAudit.fiscalYear())+')';
    const x=state.settings||{};
    const hint=EVExtras.validGPHint(capturedGP);
    const items=EVBookCapture.items(EVBookCapture.validCache(officeBook,hint||gpCheck().actual||gpCheck().hint));
    const b0=items[0]||null;
    const rawCol=x.collector||(b0?(b0.number||b0.name):(hint?.collectorCode||hint?.collectorName||''));
    const autoCol=collectorCodeOnly(rawCol)||((!rawCol||/^na$/i.test(String(rawCol).replace(/\s+/g,'')))?'1':rawCol);
    const autoBook=x.book||b0?.book||hint?.bookNo||'';
    const autoDate=x.date||today;
    state.settings={collector:autoCol,book:autoBook,date:autoDate};
    $('collectorPref').value=autoCol;
    $('bookPref').value=autoBook;
    $('datePref').value=autoDate;
    renderPrefIssues();
  }
  function readPrefs(){return {collector:$('collectorPref').value.trim(),book:$('bookPref').value.trim(),date:$('datePref').value};}
  function capturePrefs(){state.settings=readPrefs();}
  function renderPrefIssues(){
    const issues=EVEntrySettings.issues(readPrefs(),localDay()), fields=new Set(issues.map(x=>x.field));
    for(const id of ['collectorPref','bookPref','datePref'])$(id).setAttribute('aria-invalid',String(fields.has(id)));
    $('prefIssues').textContent=issues.map(x=>'• '+x.message).join('\n');
    $('prefIssues').classList.toggle('hide',!issues.length);
    $('applyEntrySettings').disabled=!!issues.length||preparing||collectorBusy||submitted||!!state.pendingSave||staleContext||batchRunning();
    return issues;
  }
  function revealPrefs(issues){
    if(mini){mini=false;sessionStorage.setItem('evMiniEntry','0');renderMini();}
    $('prefs').open=true;
    const first=issues[0];
    if(first){const el=$(first.field);el.focus();el.scrollIntoView({block:'nearest'});}
  }
  async function resolveMissingPrefs(){
    pauseBatch();
    let issues=renderPrefIssues();
    if(issues.some(x=>x.field!=='datePref')){
      try{await syncCollectors(true);}catch(e){$('collectorSyncNote').textContent=e.message+' Enter the verified values manually if unavailable.';}
      issues=renderPrefIssues();
    }
    revealPrefs(issues);buttons();
    msg(issues.length?issues.map(x=>x.message).join(' '):'Settings found on the official form. Check the actual receipt details, then Save settings & retry.',!!issues.length);
  }
  async function storePrefs(){pauseBatch();const oldBook=state.settings?.book;capturePrefs();renderPrefIssues();if(oldBook!==state.settings.book){delete state.auditCheck;auditResult=null;renderAudit();}if(prepared){clearReview();buttons();msg('Entry settings changed. Prepare again before saving.');}await persist();}
  function ready(){return !gpProbeBusy&&gpCheck().ok&&!manualMode&&restored&&!gpBusy&&!resetBusy&&!!current()?.receipt&&same()&&!current().done&&!current().held&&!preparing&&!collectorBusy&&!submitted&&!state.pendingSave&&!recheckMode&&!staleContext&&(!HTAXTools.unfinished(state)||!!state.recheck?.repairing);}
  function buttons(){
    if(staleContext){invalidateUI();return;}
    const canPrepare=ready();
    $('fill').disabled=$('pick').disabled=$('prepare').disabled=!canPrepare;
    const b=state.verifiedBatch, running=batchRunning();
    $('batchBox').classList.toggle('hide',!b);
    $('batchInfo').textContent=b?(running?'Running · ':'Paused · ')+state.rows.filter(r=>r.done).length+' / '+state.rows.length+' recorded · Book '+b.book:'';
    $('batchStart').disabled=!b||running||preparing||submitted||!!state.pendingSave||gpBusy||resetBusy||collectorBusy||recheckMode||HTAXTools.unfinished(state)||state.rows.every(r=>r.done||r.held);
    $('batchPause').disabled=!running;
    if($('syncCollector'))$('syncCollector').disabled=running||collectorBusy;if($('applyPortalSelection'))$('applyPortalSelection').disabled=true;renderPrefIssues();
    $('batchFirst').disabled=$('batchLast').disabled=running;
    const pendingPage=false;
    $('saveNext').classList.remove('hide');
    $('saveHelp').classList.remove('hide');
    $('holdHelp').classList.add('hide');
    $('hold').classList.add('hide');
    $('hold').disabled=true;
    $('next').classList.remove('hide');
    $('saveNext').disabled=running||!prepared||!canPrepare;
    if(gpBusy||resetBusy||preparing||collectorBusy||submitted||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing){$('open').disabled=$('prev').disabled=$('next').disabled=true;}
    else {const r=current();$('open').disabled=!r||r.done||!!state.pendingSave||HTAXTools.unfinished(state);$('prev').disabled=!r||state.index===0;$('next').disabled=!r||(state.index>=state.rows.length-1&&!success());}
    if($('entryPickExcel'))$('entryPickExcel').classList.toggle('hide',state.rows.length>0);
    $('open').classList.toggle('hide',state.rows.length===0);
    if(running)for(const id of ['open','prev','next','prepare','fill','pick','saved','hold'])$(id).disabled=true;
  }
  function clearReview(){prepared=null;$('review').classList.add('hide');$('saveNext').textContent='Save & Next';}
  function showReview(p){$('reviewDate').textContent=p.display;$('reviewBook').textContent='Book '+p.book;$('reviewAmount').textContent='₹'+p.displayedAmount;$('reviewCollector').textContent=p.collectorText;$('review').classList.remove('hide');$('saveNext').textContent='Save ₹'+p.displayedAmount+' & Next';}
  function msg(text,error=false){if(contextError(text)){invalidateUI();return;}$('status').textContent=text;$('status').classList.toggle('error',error);}
  function displayRow(){
    renderMini();
    const run=state.recheck;
    const reviewing=recheckMode&&!!run&&screen!=='entry';
    const index=reviewing?run.index:state.index;
    const rows=reviewing?recheckRows():state.rows;
    const r=rows[index], count=state.rows.filter(x=>x.done).length, held=state.rows.filter(x=>x.held&&!x.done).length;
    $('body').classList.toggle('rechecking',reviewing);
    $('progressBar').max=Math.max(1,rows.length);$('progressBar').value=reviewing?run.results.filter(Boolean).length:count+held;
    $('asmt').textContent=r?.asmt||'—';$('receipt').textContent=r?.receipt||'—';$('dockAsmt').textContent=current()?.asmt||'—';$('dockReceipt').textContent=current()?.receipt||'—';
    $('receiptLabel').textContent=reviewing?(run.source==='register'?'Register Receipt No':'Planned Receipt No'):'Receipt No';
    $('pageNote').textContent=pageAsmt?'Portal assessment: '+pageAsmt+(r&&r.asmt!==pageAsmt?' (different from '+(reviewing?'expected recheck':'entry queue selection')+')':''):'';
    $('progress').textContent=!r?(state.registerSource?'Register imported: '+state.registerSource.rows.length+' receipt rows • Read-only':'No plan loaded'):reviewing
      ?`Recheck ${index+1}/${rows.length} • Checked: ${run.results.filter(Boolean).length}/${rows.length} • Read-only`
      :`Entry ${index+1}/${state.rows.length} • Recorded: ${count} • Held: ${held} • Remaining: ${state.rows.length-count-held}${r.done?' • Saved':r.held?' • Held':''}`;
  }
  function refresh(){
    const r=current();
    displayRow();
    $('prev').disabled=!r||state.index===0;$('next').disabled=!r||state.index>=state.rows.length-1;$('open').disabled=!r||r.done;
    clearReview();
    $('next').textContent=success()?'Recorded → Next':'Next';
    buttons();
    $('saved').disabled=recheckMode||HTAXTools.unfinished(state)&&!state.recheck?.repairing||!r||r.done||!success()||state.opened!==r.asmt;
    const note=r&&!r.receipt?'No receipt assigned. Allocate a valid receipt before use.':r&&HTAXTools.usedReceipt(state,r.receipt,state.settings?.book).length?'Receipt already appears in the uploaded register or local collection history. Review before entry.':'';
    $('warning').textContent=note;$('warning').classList.toggle('hide',!note||recheckMode);
    if(!state.settings?.date)$('prefs').open=true;renderRegisterImport();renderAudit();renderRecheck();setView(screen);if(batchRunning())buttons();
  }
  async function open(){
    const r=current();if(manualMode||!r||r.done||r.held||HTAXTools.unfinished(state)||recheckMode||state.recheck?.repairing||gpBusy||resetBusy||staleContext)return;
    const u=new URL(BASE+ENTRY,location.origin);u.searchParams.set('asmtno',r.asmt);u.searchParams.set('bccode','1');
    if(!guardGP()){pauseBatch();return;}
    if(batchRunning())try{batchGuard();}catch(e){pauseBatch();buttons();return msg(e.message,true);}
    if(state.pendingSave)return msg('Previous submission result is not verified. Check the portal before opening another assessment.',true);
    const automatic=batchRunning();setView('entry');capturePrefs();state.opened=r.asmt;sessionStorage.setItem(AUTO,r.asmt);await persist();if(manualMode||automatic&&!batchRunning()){sessionStorage.removeItem(AUTO);return;}location.assign(u.href);
  }
  async function resumeQueue(){
    pauseBatch();
    if(!restored||staleContext||gpBusy||resetBusy||preparing||submitted||state.pendingSave||HTAXTools.unfinished(state)||state.recheck?.repairing)return msg('Verify any pending Save or stop the current recheck first.',true);
    const i=HTAXTools.nextPending(state);if(i<0)return msg('No unrecorded, unheld assessments remain.');
    if(!confirm('Resume saved Tax Entry for '+(state.gpName||'the unnamed workspace')+'? Confirm that the correct GP is selected in the portal. Only the next assessment will be opened.'))return;
    state.index=i;setView('entry');await persist();refresh();
    if(!current().receipt)return msg('Next assessment needs a verified receipt number.',true);
    await open();
  }
  async function move(d){pauseBatch();if(preparing||submitted||state.pendingSave||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing)return msg('Wait for the current portal result.',true);state.index+=d;await persist();refresh();msg('');}
  function recordedPlan(){
    return !state.pendingSave&&state.rows.length>0&&state.rows.every(r=>r.done&&!r.held&&r.asmt&&r.receipt);
  }
  function readyForApproval(run){
    return recordedPlan()&&run.source==='plan'&&run.finished&&!run.stopped&&!run.repairing&&
      run.results.length===state.rows.length&&state.rows.every((r,i)=>{
        const result=run.results[i];
        return result?.advance===true&&result.asmt===r.asmt&&result.receipt===r.receipt&&result.status!=='Saved during repair';
      });
  }
  async function startCompletedPlanCheck(){
    if(!recordedPlan()||manualMode||staleContext||HTAXTools.unfinished(state)||state.recheck?.repairing)return;
    pauseBatch();sessionStorage.removeItem(AUTO);
    $('recheckSource').value='plan';
    await startRecheck('plan');
  }
  async function finishAndAdvance(held=false){
    const r=current(),wasBatch=!!state.pendingSave?.batchId;
    if(recheckMode||!r||r.done||HTAXTools.unfinished(state)&&!state.recheck?.repairing)return msg('No current pending assessment.',true);
    if(wasBatch&&(state.pendingSave.batchId!==state.verifiedBatch?.id||state.pendingSave.asmt!==r.asmt||state.pendingSave.receipt!==r.receipt||EVExtras.rupees(state.pendingSave.amount)!==EVExtras.rupees(r.expectedAmount))){pauseBatch();return msg('Batch result identifiers differ. Verify the official register.',true);}
    if(state.pendingSave&&(held||state.pendingSave.token!==sessionStorage.getItem(PENDING)))return msg('Pending Save needs exact verification. Use Recover interrupted Save.',true);
    if(held){if(!portalPending())return msg('No matching pending message.',true);r.held=true;}
    else{if(!success()||state.opened!==r.asmt)return msg('No matching successful collection.',true);r.done=true;r.held=false;if(state.pendingSave?.token===sessionStorage.getItem(PENDING))EVExtras.logSuccess(state,r,state.pendingSave);}
    if(state.pendingSave?.asmt===r.asmt){delete state.pendingSave;sessionStorage.removeItem(PENDING);}
    const repair=state.recheck;
    if(repair?.repairing&&repair.index===state.index){
      repair.results[repair.index]={asmt:r.asmt,receipt:r.receipt,status:held?'Held during repair':'Saved during repair',advance:!held,note:held?'Portal shows approval/remittance pending; no further submission.':'Portal reports successful collection; confirm exact receipt in a fresh register.'};
      repair.repairing=false;repair.running=true;recheckMode=true;setView('verify');sessionStorage.setItem(RECHECK,repair.token);
      await persist();await advanceRecheck();return;
    }
    const next=state.rows.findIndex((x,i)=>i>state.index&&!x.done&&!x.held);
    if(next<0){
      pauseBatch();await persist();refresh();
      const recCount=state.rows.filter(x=>x.done).length,heldCount=state.rows.filter(x=>x.held&&!x.done).length;
      const totPaise=(state.activity||[]).filter(a=>state.rows.some(x=>x.done&&x.asmt===a.asmt&&x.receipt===a.receipt)).reduce((s,a)=>s+(EVExtras.rupees(a.amount)||0),0);
      notifySmart('Tax Entry Completed · '+(state.gpName||'GP'),recCount+' recorded, '+heldCount+' held'+(totPaise>0?' · Total ₹'+(totPaise/100).toLocaleString('en-IN',{minimumFractionDigits:2}):'')+'.');
      if(recordedPlan())return startCompletedPlanCheck();
      return msg(held?'Held for verification. No later pending assessment.':'Recorded. No later pending assessment.');
    }
    state.index=next;await persist();refresh();
    if(wasBatch&&!batchRunning())return msg('Batch paused after recording the last result. Review and start again.');
    if(!current().receipt)return msg('Next assessment requires an authorized receipt number.');
    await open();
  }
  async function nextDirect(){
    pauseBatch();
    if(preparing||submitted||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing)return msg('Wait for the current portal result or return to recheck.',true);
    if(success()&&state.opened===current()?.asmt&&!current().done)return finishAndAdvance(false);
    if(portalPending()&&!current()?.done)return finishAndAdvance(true);
    if(state.pendingSave)return msg('Previous save outcome is not verified. Do not retry or skip until reviewed.',true);
    const n=state.rows.findIndex((r,i)=>i>state.index&&!r.done&&!r.held);
    if(n<0)return msg('No later pending assessment.');
    state.index=n;await persist();refresh();
    if(!current().receipt)return msg('Next assessment needs an authorized receipt number.');
    await open();
  }
  async function load(rows){pauseBatch();const gp=EVExtras.compareGP({...state,rows},EVExtras.detect(document));if(!gp.ok)return msg(gp.message,true);if(state.gpName&&rows.some(r=>r.expectedGP&&EVExtras.gpName(r.expectedGP)!==EVExtras.gpName(state.gpName))&&!EVExtras.detect(document))return msg('Excel GP differs from the named workspace. Confirm the portal GP and select the matching workspace.',true);if(recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing)return msg('Stop read-only recheck before replacing queue.',true);if(state.pendingSave)return msg('Previous submission result must be verified before replacing queue.',true);if(state.rows.length&&!confirm('Replace queue and reset progress?'))return;capturePrefs();const registerSource=state.registerSource,firstPlan=!state.rows.length;state={rows,index:0,settings:state.settings,registerSource,workspaceId:state.workspaceId,gpName:state.gpName,gpOfficeCode:state.gpOfficeCode,activationId:state.activationId,...(state.activity?{activity:state.activity}:{})};auditResult=null;await persist();setView('entry');refresh();msg('Loaded '+rows.length+' assessments.');if(registerSource&&firstPlan&&state.settings.book)await compareSavedRegister();}
  const editable=e=>e instanceof HTMLInputElement&&['text','number','tel',''].includes(e.type)&&!e.disabled&&!e.readOnly&&e.getClientRects().length>0;
  function findReceipt(){
    const matches=new Set();
    for(const label of document.querySelectorAll('label,td,th,span')){
      if(!/^receipt\s*(no\.?|number)\s*[:*]*$/i.test(label.textContent.trim()))continue;
      if(label instanceof HTMLLabelElement&&editable(label.control))matches.add(label.control);
      const cell=label.closest('td,th');if(!cell)continue;
      for(const c of [cell,cell.nextElementSibling]){
        if(!c)continue;const inputs=Array.from(c.querySelectorAll('input')).filter(editable);if(inputs.length===1)matches.add(inputs[0]);
      }
    }
    if(matches.size===1)return [...matches][0];if(matches.size>1)return null;
    const fields=Array.from(document.querySelectorAll('input')).filter(e=>editable(e)&&/(receipt|rcpt|rct)[_-]?(no|num|number)/i.test(e.name+' '+e.id)&&!/book|start|end|from|last/i.test(e.name+' '+e.id));
    return fields.length===1?fields[0]:null;
  }
  function fill(field){
    const r=current();if(!ready()||!editable(field))return msg('Verify payment, assessment and receipt first.',true);
    if(HTAXTools.usedReceipt(state,r.receipt,$('bookPref').value.trim()).length)return msg('Receipt already appears in the uploaded register or local collection history. Verify before any entry.',true);
    if(field.value&&field.value.trim()!==r.receipt&&!confirm('Replace existing receipt '+field.value+' with '+r.receipt+'?'))return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,r.receipt);
    field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));field.focus();
    msg('Receipt filled. Verify all details; press portal Save manually.');
  }
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const visible=e=>e instanceof HTMLElement&&!e.disabled&&e.getClientRects().length>0;
  const clean=x=>String(x??'').toLowerCase().replace(/[^a-z0-9]/g,'');
  function locate(regex,predicate,fallback){
    const found=new Set();
    for(const label of document.querySelectorAll('label,td,th,span')){
      if(!regex.test(label.textContent.trim()))continue;
      if(label instanceof HTMLLabelElement&&label.control&&predicate(label.control))found.add(label.control);
      const cell=label.closest('td,th');if(!cell)continue;
      const own=[...cell.querySelectorAll('input,select')].filter(predicate);
      if(own.length===1){found.add(own[0]);continue;}
      const adjacent=cell.nextElementSibling;
      if(adjacent){const values=[...adjacent.querySelectorAll('input,select')].filter(predicate);if(values.length===1)found.add(values[0]);}
    }
    if(found.size===1)return [...found][0];if(found.size>1)return null;
    const matches=[...document.querySelectorAll('input,select')].filter(e=>predicate(e)&&fallback.test(clean(e.name)+' '+clean(e.id)));
    return matches.length===1?matches[0]:null;
  }
  const selectControl=e=>e instanceof HTMLSelectElement&&visible(e);
  const valueControl=e=>(e instanceof HTMLInputElement||e instanceof HTMLSelectElement)&&visible(e)&&!['button','submit','reset','hidden','radio','checkbox'].includes(e.type);
  let collectorOptions=[],bookOptions=[],collectorBusy=false,collectorContext=null;
  function resetCollectorSelectors(){
    collectorOptions=[];bookOptions=[];collectorContext=null;
    if($('applyPortalSelection'))$('applyPortalSelection').disabled=true;
    if($('portalCollector'))$('portalCollector').replaceChildren(new Option('Load from official entry form',''));
    if($('portalBook'))$('portalBook').replaceChildren(new Option('Select a portal collector first',''));
    if($('collectorSyncNote'))$('collectorSyncNote').textContent='Enter verified collector number and book.';
  }
  function collectorGuard(){
    if(!restored||staleContext||gpBusy||resetBusy||preparing||submitted||state.pendingSave||recheckMode||HTAXTools.unfinished(state))throw Error('Finish or verify active work first.');
    if(page!==ENTRY||portalPending()||!/Assessee\s+Details/i.test(document.body.innerText))throw Error('Open an official assessment receipt-entry form first.');
    const actual=EVExtras.detect(document),g=gpCheck();if(!actual||!g.ok||!g.verified)throw Error(g.message+' Use the official collector/book fields manually if the live office cannot be confirmed.');
    return actual.code+'|'+actual.name+'|'+(state.activationId||'')+'|'+location.href;
  }
  function officialCollector(){return locate(/^bill\s*collector\s*[:*]*$/i,selectControl,/billcollector|collector/);}
  function officialBook(){return locate(/^book\s*(?:no\.?|number)\s*[:*]*$/i,e=>(e instanceof HTMLInputElement||e instanceof HTMLSelectElement)&&e.getClientRects().length>0&&!['hidden','button','submit','reset'].includes(e.type),/bookno|booknumber/);}
  function renderPortalBooks(field,allow){
    bookOptions=allow?EVCollectorSync.books(field):[];
    $('portalBook').replaceChildren(new Option('Select issued book',''));
    for(const item of bookOptions)$('portalBook').appendChild(new Option(item.label,item.book));
    if(bookOptions.length===1)$('portalBook').value=bookOptions[0].book;
    else{const current=bookOptions.filter(o=>o.selected);if(current.length===1)$('portalBook').value=current[0].book;}
    $('applyPortalSelection').disabled=!$('portalBook').value||!$('portalCollector').value||batchRunning();
  }
  async function syncCollectors(missingOnly=false){
    const context=collectorGuard(),el=officialCollector();if(!el)throw Error('Current Bill Collector selector not uniquely found.');
    collectorOptions=EVCollectorSync.collectors(el.options);if(!collectorOptions.length)throw Error('No enabled collectors found in this portal form.');
    collectorContext=context;$('portalCollector').replaceChildren(new Option('Choose current collector',''));
    for(const item of collectorOptions)$('portalCollector').appendChild(new Option(item.label,item.value));
    let current=collectorOptions.find(o=>o.value===el.value);
    if(!current&&!missingOnly&&collectorOptions.length===1){
      current=collectorOptions[0];
      $('portalCollector').value=current.value;
      chooseExact(el,current.value,'Bill Collector');
      await wait(650);
    }
    if(current){
      $('portalCollector').value=current.value;
      renderPortalBooks(officialBook(),true);
      $('collectorSyncNote').textContent='Current collector and issued book loaded & applied.';
    }else{
      renderPortalBooks(null,false);
      $('collectorSyncNote').textContent='Choose a collector to read the book assigned by the portal.';
    }
    if(missingOnly){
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
    }
    renderPrefIssues();
  }
  async function choosePortalCollector(){
    if(collectorBusy)return;
    const context=collectorGuard();if(context!==collectorContext)throw Error('Portal GP or page changed. Reload collector options.');
    const el=officialCollector(),item=collectorOptions.find(x=>x.value===$('portalCollector').value);
    if(!el||!item)throw Error('Select a currently available portal collector.');
    const before=JSON.stringify(EVCollectorSync.books(officialBook())),changed=el.value!==item.value;
    collectorBusy=true;$('syncCollector').disabled=$('portalCollector').disabled=$('portalBook').disabled=true;
    try{
      clearReview();buttons();
      if(changed){chooseExact(el,item.value,'Bill Collector');await wait(700);}
      if(collectorGuard()!==context||officialCollector()?.value!==item.value)throw Error('Portal collector or page changed; reload.');
      const field=officialBook(),after=JSON.stringify(EVCollectorSync.books(field));
      const known=!changed||after!==before;
      renderPortalBooks(field,known);
      $('collectorPref').value=item.value;$('bookPref').value='';
      if(bookOptions.length===1)$('bookPref').value=bookOptions[0].book;
      $('collectorSyncNote').textContent=bookOptions.length?'Current portal books loaded. Select the correct issued book.':'Book assignment not confirmed. Check the official form and reload collectors; no book guessed.';
      await storePrefs();
    }finally{collectorBusy=false;$('syncCollector').disabled=$('portalCollector').disabled=$('portalBook').disabled=false;buttons();}
  }
  async function applyPortalBook(){
    if(collectorGuard()!==collectorContext)throw Error('Portal context changed. Reload collector options.');
    const item=collectorOptions.find(x=>x.value===$('portalCollector').value),book=bookOptions.find(x=>x.book===$('portalBook').value);
    if(!item||!book||officialCollector()?.value!==item.value||!EVCollectorSync.books(officialBook()).some(o=>o.book===book.book))throw Error('Issued book is no longer available. Reload.');
    $('collectorPref').value=item.value;$('bookPref').value=book.book;await storePrefs();$('collectorSyncNote').textContent='Selected portal collector and book saved locally.';
  }
  function signal(el){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
  function setInput(el,value){if(el.readOnly||el.disabled)throw new Error('Required field is not editable.');el.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value);signal(el);}
  function choose(el,option){el.focus();for(const o of el.options)o.selected=(o===option);signal(el);}
  function chooseExact(el,requested,kind){
    const key=clean(requested);
    if(!key)throw new Error('Enter '+kind+' in Entry settings.');
    const options=[...el.options];
    let candidate=options.filter(o=>String(o.value).trim()===requested||clean(o.textContent)===key);
    if(candidate.length!==1)candidate=options.filter(o=>{const text=o.textContent.trim();return /^\d+$/.test(requested)?text.match(/^\s*(\d+)\s*[-:.]/)?.[1]===requested:clean(text).includes(key);});
    candidate=candidate.filter(o=>!o.disabled&&!/^select/i.test(o.textContent.trim()));
    if(candidate.length!==1)throw new Error(kind+' not uniquely available. Select manually.');
    choose(el,candidate[0]);
  }
  function findCurrentDue(){
    const year=ReceiptAudit.fiscalYear();
    const found=[];
    for(const el of document.querySelectorAll('select')){
      if(!selectControl(el))continue;
      for(const option of el.options){
        const text=option.textContent.replace(/\s+/g,' ');
        if(!option.disabled&&ReceiptAudit.periodMatches(text,year)&&! /\(\s*(?:advonly|adv|advance|advance only|arr|arrear)\s*\)\s*$/i.test(text))found.push({el,option});
      }
    }
    if(found.length!==1)throw new Error(ReceiptAudit.fiscalLabel(year)+' due option not uniquely detected. Check portal year and select the current-year due manually.');
    return found[0];
  }
  async function selectCurrentDueTwice(){
    // Re-find the option between passes in case portal scripts update the select.
    // Assign selected state, not a toggle, and notify the portal's click/change handlers.
    for(let pass=1;pass<=2;pass++){
      if(!same()||portalPending())throw new Error('Portal page changed while selecting Current Due.');
      const due=findCurrentDue();
      choose(due.el,due.option);
      due.el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
      await wait(pass===1?300:450);
    }
    const verified=findCurrentDue();
    if(!verified.option.selected)throw new Error('Current Due did not remain selected after two attempts. Select manually before proceeding.');
    verified.el.focus();
    return verified;
  }
  function bookMatches(field,book){
    if(!field)return false;
    if(field instanceof HTMLSelectElement){const selected=[...field.options].find(o=>o.selected);return !!selected&&(String(selected.value).trim()===book||selected.textContent.trim()===book||selected.textContent.trim().match(/^([0-9]+)\s*[-:.]/)?.[1]===book);}
    return String(field.value??'').trim()===book;
  }
  function checkBook(field,book){
    if(!field)throw new Error('Book No field not identified. Verify manually.');
    if(field instanceof HTMLSelectElement){chooseExact(field,book,'Book No');return;}
    if(field.value.trim()&&field.value.trim()!==book)throw new Error('Portal assigned Book '+field.value+'; expected '+book+'. Check collector/book.');
    if(!field.value.trim())setInput(field,book);
    if(field.value.trim()!==book)throw new Error('Book No could not be verified.');
  }
  function saveControl(){
    const nodes=[...document.querySelectorAll('input[type=submit],input[type=button],button')].filter(e=>visible(e)&&/^save$/i.test((e.value||e.textContent||'').trim()));
    return nodes.length===1?nodes[0]:null;
  }
  // Use sequential focus transitions; synthetic KeyboardEvents cannot create trusted Tab presses.
  function tabStops(){
    const candidates=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex],[contenteditable="true"]')];
    const eligible=candidates.map((el,i)=>({el,i})).filter(({el})=>visible(el)&&el.tabIndex>=0&&!el.closest('[inert]')&&el.type!=='hidden'&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none')
      .sort((a,b)=>{const ax=a.el.tabIndex>0?a.el.tabIndex:Infinity,bx=b.el.tabIndex>0?b.el.tabIndex:Infinity;return ax===bx?a.i-b.i:ax-bx;}).map(x=>x.el);
    // Chromium normally visits one radio per named form group, usually the checked radio.
    return eligible.filter(el=>{
      if(!(el instanceof HTMLInputElement)||el.type!=='radio'||!el.name)return true;
      const group=eligible.filter(x=>x instanceof HTMLInputElement&&x.type==='radio'&&x.name===el.name&&x.form===el.form);
      return el===(group.find(x=>x.checked)||group[0]);
    });
  }
  function nextTabFrom(from){
    const stops=tabStops(),pos=stops.indexOf(from);
    if(pos<0||pos+1>=stops.length)throw new Error('Portal Tab order could not be followed.');
    return stops[pos+1];
  }
  const focusDelay=()=>40;
  async function tabTo(from,expected,name,automatic){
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
  }
  async function prepare(){
    const automatic=batchRunning();let successPrepared=false;
    if(automatic)try{batchGuard(true);}catch(e){pauseBatch();buttons();return msg(e.message,true);}
    if(!guardGP()){pauseBatch();return;}
    if(!ready()){pauseBatch();buttons();return msg('Assessment or receipt unavailable, or a prior result is unverified.',true);}
    capturePrefs();const {collector,book,date}=state.settings;
    if(EVEntrySettings.issues(state.settings,localDay()).length){await resolveMissingPrefs();return;}
    const r=current();
    if(HTAXTools.usedReceipt(state,r.receipt,book).length){pauseBatch();buttons();return msg('This receipt appears in the uploaded register or local collection history for this or an unverified book. Review the register and physical receipt before any submission.',true);}
    clearReview();preparing=true;buttons();
    try{
      state.opened=r.asmt;await persist();
      msg('Selecting '+ReceiptAudit.fiscalLabel(ReceiptAudit.fiscalYear())+' Current Due twice…');
      const due=await selectCurrentDueTwice();
      if(!same()||portalPending())throw new Error('Portal page changed. Verify before continuing.');
      const col=locate(/^bill\s*collector\s*[:*]*$/i,selectControl,/billcollector|collector/);
      if(!col)throw new Error('Bill Collector dropdown not identified.');
      await tabTo(due.el,col,'Bill Collector',automatic);
      chooseExact(col,collector,'Bill Collector');
      await wait(350);
      if(!same()||portalPending())throw new Error('Portal page changed. Verify before continuing.');
      let bookField=locate(/^book\s*(?:no\.?|number)\s*[:*]*$/i,valueControl,/bookno|booknumber/);
      for(let retry=0;retry<4&&bookField instanceof HTMLInputElement&&!bookField.value.trim();retry++){await wait(200);bookField=locate(/^book\s*(?:no\.?|number)\s*[:*]*$/i,valueControl,/bookno|booknumber/);}
      if(automatic&&(!bookField||bookField instanceof HTMLInputElement&&bookField.value.trim()!==book))throw Error('Portal did not assign the expected issued book. No automatic Save.');
      const receipt=findReceipt();if(!receipt)throw new Error('Receipt No field not uniquely detected; use manual field selection.');
      const next=nextTabFrom(col);
      if(bookField&&next===bookField){
        await tabTo(col,bookField,'Book No',automatic);
        checkBook(bookField,book);
        await tabTo(bookField,receipt,'Receipt No',automatic);
      }else if(next===receipt){
        // A portal-populated, non-tabbable book may legitimately be skipped.
        if(!bookMatches(bookField,book))throw new Error('Book No was skipped by Tab and is not the expected issued book.');
        await tabTo(col,receipt,'Receipt No',automatic);
      }else throw new Error('Collector Tab did not lead to Book No or Receipt No. Verify manually.');
      setInput(receipt,r.receipt);
      const dateField=locate(/^date\s*of\s*collection\s*[:*]*$/i,e=>e instanceof HTMLInputElement&&visible(e),/dateofcollection|collectiondate|colldate|dtcoll/);
      if(!dateField)throw new Error('Date of Collection field not identified.');
      await tabTo(receipt,dateField,'Date of Collection',automatic);
      const [y,m,d]=date.split('-'), display=dateField.type==='date'?date:`${d}/${m}/${y}`;
      setInput(dateField,display);
      await wait(200);
      if(!same()||portalPending())throw new Error('Portal page changed. Verify before continuing.');
      const amount=locate(/^amount\s*(?:rs\.?|rupees)\s*[:*]*$/i,e=>e instanceof HTMLInputElement&&visible(e),/amountrs|amountpaid|paidamount/);
      if(!amount)throw new Error('Amount Rs field not identified. Verify the portal amount manually.');
      const save=saveControl();if(!save)throw new Error('Save button not uniquely identified. Verify and press it manually.');
      await walkEighteenTabs(dateField,save,amount,automatic);
      // Fast focus transitions are preparation only. Allow the final portal
      // field handlers to settle before validating automatic submission.
      if(automatic||autoSaveMode){
        await wait(70);
        if(automatic&&!batchRunning())throw Error('Batch paused during preparation. No automatic Save sent.');
      }
      const displayedAmount=amount.value.trim();
      if(r.expectedAmount&&EVExtras.rupees(r.expectedAmount)!==EVExtras.rupees(displayedAmount))throw Error('Actual payment amount mismatch: Excel ₹'+r.expectedAmount+', portal ₹'+displayedAmount+'. No Save sent.');
      const collectorText=[...col.options].find(o=>o.selected)?.textContent.trim()||collector;
      if(!same()||portalPending()||!positiveAmount(amount)||receipt.value.trim()!==r.receipt||dateField.value.trim()!==display||!bookMatches(bookField,book)||!findCurrentDue().option.selected||amount.value.trim()!==displayedAmount||document.activeElement!==save||saveControl()!==save)throw new Error('Entry details or focus changed. Review before submission.');
      prepared={asmt:r.asmt,receiptNo:r.receipt,receipt,dateField,display,book,bookField,collectorText,col,amount,displayedAmount,save,settings:{collector,book,date}};
      showReview(prepared);successPrepared=true;
      msg('18 Tabs complete. Review the actual payment, then use Save & Next. No popup or extra checkbox.');
    }catch(e){if(automatic)pauseBatch();msg(e.message+(submitted?' Review portal result before any retry.':' Review all fields; no Save click was sent.'),true);}
    finally{preparing=false;buttons();}
    if(successPrepared&&((automatic&&batchRunning())||(!automatic&&autoSaveMode&&!manualMode&&!staleContext)))await saveAndNext(automatic);
  }
  function verifyPrepared(p){
    return gpCheck().ok&&!staleContext&&!gpBusy&&!resetBusy&&p&&p.settings&&Object.keys(p.settings).every(k=>readPrefs()[k]===p.settings[k])&&!EVEntrySettings.issues(readPrefs(),localDay()).length&&(!current()?.expectedAmount||EVExtras.rupees(current().expectedAmount)===EVExtras.rupees(p.amount.value))&&same()&&!portalPending()&&current()?.asmt===p.asmt&&current()?.receipt===p.receiptNo&&!current().done&&!current().held&&!HTAXTools.usedReceipt(state,p.receiptNo,p.book).length&&positiveAmount(p.amount)&&p.receipt.value.trim()===p.receiptNo&&p.dateField.value.trim()===p.display&&bookMatches(p.bookField,p.book)&&findCurrentDue().option.selected&&[...p.col.options].find(o=>o.selected)?.textContent.trim()===p.collectorText&&p.amount.value.trim()===p.displayedAmount&&saveControl()===p.save;
  }
  async function saveAndNext(automatic=false){
    if(!ready()||!prepared||submitted){if(automatic)pauseBatch();buttons();return msg('Prepare and verify the current collection first.',true);}
    const p=prepared;
    try{
      if(automatic){batchGuard(true);if(!EVBatch.collectorMatches(p.col,state.verifiedBatch.collector))throw Error('Portal collector number mismatch.');}
      else if(batchRunning())throw Error('Pause the batch before manual Save.');
      if(!verifyPrepared(p))throw new Error('Prepared details changed. Re-prepare and review before saving.');
      submitted=true;buttons();
      const token=crypto.randomUUID();
      sessionStorage.setItem(PENDING,token);
      state.pendingSave={token,attemptedAt:Date.now(),asmt:p.asmt,receipt:p.receiptNo,date:p.display,amount:p.displayedAmount,book:p.book,collector:p.collectorText,...(automatic?{batchId:state.verifiedBatch.id}:{})};
      state.opened=p.asmt;await persist();
      // Only a session-bound, explicitly approved actual-payment batch may submit automatically.
      let batchOK=true;
      if(automatic)try{batchGuard(true);batchOK=EVBatch.collectorMatches(p.col,state.verifiedBatch.collector);}catch{batchOK=false;}
      if(!batchOK||!verifyPrepared(p)){delete state.pendingSave;sessionStorage.removeItem(PENDING);await persist();submitted=false;buttons();throw new Error('Details changed before Save. No submission was sent.');}
      msg('Save clicked once. Waiting for matching portal success.');
      p.save.click();
    }catch(e){if(automatic)pauseBatch();buttons();msg(e.message+(submitted?' Check the portal before retrying.':''),true);}
  }
  $('saveNext').onclick=()=>saveAndNext();
  function repairEligibility(){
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
  }
  function renderRecheck(){
    if(staleContext){invalidateUI();return;}
    syncMonitorVisibility();renderAudit();
    const run=state.recheck;
    const rows=recheckRows();
    if(recheckMode&&run&&(!pageAsmt||pageAsmt===rows[run.index]?.asmt))displayRow();
    const records=run?.results?.filter(Boolean)||[];
    const paid=records.filter(x=>/Current Remitted$/.test(x.status)||x.status==='No dues / paid message').length, pending=records.filter(x=>/pending/i.test(x.status)).length;
    const source=$('recheckSource');
    if(!source.value)source.value=state.rows.length?'plan':'register';
    if(source.value==='register'&&!state.registerSource?.rows?.length&&state.rows.length)source.value='plan';
    if(!state.rows.length&&state.registerSource?.rows?.length&&source.value==='plan')source.value='register';
    const selected=source.value==='register'?state.registerSource?.rows:state.rows;
    source.disabled=recheckMode||!!run?.repairing;
    const recover=HTAXTools.unfinished(state)&&!recheckMode&&!run?.repairing&&!state.pendingSave;
    $('adoptRecheck').classList.toggle('hide',!recover);
    $('recheckStart').disabled=!selected?.length||preparing||submitted||recheckMode||HTAXTools.unfinished(state)||!!run?.repairing||!!state.pendingSave;
    $('stableMonitor').disabled=!run;
    $('recheckPause').textContent=run?.manualPaused?'Resume':'Pause';
    $('recheckPause').disabled=!recheckMode||(!run?.running&&!run?.manualPaused);
    $('recheckStop').disabled=!recheckMode;
    $('recheckContinue').disabled=!recheckMode||!run||run.running||run.finished||run.manualPaused;
    $('recheckExport').disabled=!records.length;
    const failed=EVExtras.failedIndexes(run).length;
    $('retryFailed').classList.toggle('hide',!failed);
    $('retryFailed').textContent='Retry Needs Review only ('+failed+')';
    $('retryFailed').disabled=!!(!failed||recheckMode||HTAXTools.unfinished(state)||state.pendingSave||preparing||submitted||run?.repairing);

    const eligible=repairEligibility();$('repair').disabled=!eligible.ok||preparing||submitted;
    $('repair').classList.toggle('hide',!recheckMode||run?.running||run?.manualPaused||run?.source==='register');
    $('repairInfo').classList.toggle('hide',!recheckMode||run?.running||run?.manualPaused||run?.source==='register');$('repairInfo').textContent=eligible.reason;
    $('returnRecheck').classList.toggle('hide',!run?.repairing);$('returnRecheck').disabled=!!state.pendingSave||preparing||submitted;
    if(!run){$('recheckResult').textContent='Not started.';return;}
    const last=records.at(-1);
    $('recheckResult').textContent=`Checked: ${records.length}/${rows.length}\nRemitted/no dues: ${paid} • Pending: ${pending} • Review: ${records.filter(x=>!x.advance).length}\n${last?'Last: '+last.asmt+' — '+last.status+'\n'+last.note:''}${run.finished?'\nRecheck finished. Compare the register for exact receipt matching.':run.running?'\nRead-only recheck running.':run.manualPaused?'\nPaused. Resume to continue.':recheckMode?'\nPaused; review and continue or stop.':'\nStopped.'}`;
  }
  $('adoptRecheck').onclick=async()=>{
    if(staleContext||gpBusy||resetBusy||preparing||submitted||recheckMode||!HTAXTools.unfinished(state)||state.pendingSave||state.recheck?.repairing)return;
    if(!confirm('Recover the saved read-only recheck for '+(state.gpName||'this workspace')+'? Confirm the portal GP. It will reopen paused; no collection will be submitted.'))return;
    try{
      const result=await chrome.runtime.sendMessage({type:'EV_ADOPT_RECHECK',expectedActivation:state.activationId||'',token:state.recheck.token});
      if(!result?.ok)throw Error(result?.error||'Could not recover recheck.');
      clearTabSession(result.activationId);sessionStorage.setItem(RECHECK,result.token);sessionStorage.setItem(VIEW,'verify');sessionStorage.setItem(PANEL_OPEN_ONCE,'1');location.reload();
    }catch(e){msg(e.message,true);}
  };
  async function recheckNavigate(alreadyPersisted=false){
    const run=state.recheck,r=recheckRows()[run?.index];
    if(!recheckMode||!run?.running||!r||staleContext||gpBusy)return;
    if(run.year&&run.year!==ReceiptAudit.fiscalYear()){run.running=false;run.manualPaused=true;await persist();renderRecheck();return msg('Financial year changed. Stop and start a new recheck for the current year.',true);}
    if(!guardGP()){run.running=false;run.manualPaused=true;await persist();renderRecheck();return;}
    const url=new URL(BASE+ENTRY,location.origin);
    url.searchParams.set('asmtno',r.asmt);url.searchParams.set('bccode',EVApprovalSearch.collectorCode(state.settings?.collector)||'1');
    if(await checkStopRequest()||!recheckMode||!run.running)return;
    try{await chrome.storage.local.set({[MONITOR_LEASE]:null});}catch{}
    if(!alreadyPersisted)await persist();
    else {
      // Keep the revision check without another identical checkpoint write.
      const saved=(await chrome.storage.local.get(KEY))[KEY];
      if(!sameActivation(saved,state)||(Number(saved?.writeRevision)||0)!==workspaceRevision){invalidateWorkspace();return;}
    }
    if(await checkStopRequest()||!recheckMode||!run.running||staleContext||gpBusy)return;
    sessionStorage.setItem(PANEL_MODE,'open');
    sessionStorage.setItem(PANEL_OPEN_ONCE,'1');
    sessionStorage.setItem(VIEW,'verify');
    location.assign(url.href);
  }
  async function startRecheck(source=state.rows.length?'plan':'register'){
    const rows=source==='register'?state.registerSource?.rows:state.rows;
    if(!rows?.length||gpBusy||resetBusy||staleContext||preparing||submitted||recheckMode||HTAXTools.unfinished(state)||state.recheck?.repairing||state.pendingSave)return;
    if(!guardGP())return;
    if(source==='register'&&!confirm('Recheck '+rows.length+' imported register receipt rows in the currently selected GP? Read-only: no collections will be entered.'))return;
    const token=crypto.randomUUID();
    sessionStorage.removeItem(AUTO);sessionStorage.setItem(RECHECK,token);
    state.recheck={token,source,index:0,running:true,finished:false,startedAt:Date.now(),year:ReceiptAudit.fiscalYear(),results:[]};
    if(source==='register')state.recheck.rows=rows.map(r=>({...r}));
    recheckMode=true;setView('verify');clearReview();refresh();
    msg('Starting read-only assessment recheck. Nothing will be saved.');
    await recheckNavigate();
  }
  async function retryFailed(){
    const run=state.recheck, indices=EVExtras.failedIndexes(run);
    if(!run||!indices.length||recheckMode||HTAXTools.unfinished(state)||state.pendingSave||preparing||submitted||run.repairing||gpBusy||resetBusy||staleContext||!guardGP())return;
    if(!confirm('Retry '+indices.length+' Needs Review assessments? Read-only: no payments will be saved.'))return;
    run.token=crypto.randomUUID();run.retryIndices=indices;run.index=indices[0];run.running=true;run.finished=false;run.stopped=false;run.manualPaused=false;
    run.retryPending=true;
    sessionStorage.removeItem(AUTO);sessionStorage.setItem(RECHECK,run.token);recheckMode=true;setView('verify');refresh();
    await recheckNavigate();
  }
  $('retryFailed').onclick=()=>retryFailed().catch(e=>msg(e.message,true));
  async function stopRecheck(){
    if(!recheckMode)return;
    state.recheck.running=false;state.recheck.manualPaused=false;state.recheck.stopped=true;recheckMode=false;sessionStorage.removeItem(RECHECK);
    await persist();refresh();msg('Read-only recheck stopped. No transactions submitted.');
  }
  async function advanceRecheck(){
    const run=state.recheck;
    if(!recheckMode||!run)return;
    if(await checkStopRequest()||!recheckMode)return;
    const retryNext=run.retryIndices?.find(i=>i>run.index);
    if(run.retryIndices&&retryNext!==undefined){run.index=retryNext;run.retryPending=true;run.running=true;await persist();renderRecheck();await recheckNavigate(true);return;}
    if(run.retryIndices||run.index>=recheckRows().length-1){
      const wasRetry=!!run.retryIndices;
      delete run.retryIndices;delete run.retryPending;
      run.running=false;run.finished=!wasRetry||run.results.filter(Boolean).length===recheckRows().length;run.stopped=!run.finished;recheckMode=false;sessionStorage.removeItem(RECHECK);
      await persist();refresh();
      if(readyForApproval(run)&&!manualMode&&!staleContext){
        // Resume from the separate monitor may still own the command lock.
        const launch=async()=>{
          if(state.recheck!==run||!readyForApproval(run)||manualMode||staleContext)return;
          if(commandBusy)return setTimeout(()=>launch().catch(e=>msg(e.message,true)),60);
          await goApproval();
        };
        return launch();
      }
      if(run.source==='plan'&&recordedPlan())return msg('Check incomplete or flagged rows. Run a full recheck before approval.',true);
      msg(wasRetry?'Retry finished. Remaining unchecked or review records are shown in the report.':run.source==='register'?'Register recheck complete. Portal status checked; exact receipt mapping needs an independent register/plan comparison.':'Recheck complete. Upload the current Collection Register to verify exact receipt numbers.');return;
    }
    run.index++;run.running=true;await persist();renderRecheck();await recheckNavigate(true);
  }
  async function processRecheck(){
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
      [...el.options].map(o=>o.textContent.trim()).filter(o=>o&&!/^Period\s*from\b/i.test(o))
    ).filter(options=>options.some(o=>/\d{2}[\/.-]\d{2}[\/.-]\d{4}/.test(o)));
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
  $('repair').onclick=()=>prepareMissingEntry().catch(e=>msg(e.message,true));
  $('returnRecheck').onclick=()=>returnRecheck().catch(e=>msg(e.message,true));
  $('recheckSource').onchange=renderRecheck;
  $('recheckStart').onclick=()=>startRecheck($('recheckSource').value).catch(e=>msg(e.message,true));
  $('recheckPause').onclick=async()=>{try{const run=state.recheck;if(!run||!recheckMode)return;if(run.manualPaused){await resumeRecheck();}else if(run.running){await chrome.storage.local.set({[STOP_REQUEST]:{token:run.token,id:crypto.randomUUID(),action:'pause'}});msg('Pause requested. Waiting for a safe point.');}}catch(e){msg(e.message,true);}};
  $('recheckStop').onclick=()=>stopRecheck().catch(e=>msg(e.message,true));
  $('recheckContinue').onclick=()=>advanceRecheck().catch(e=>msg(e.message,true));
  function downloadText(text,filename){
    const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('recheckExport').onclick=()=>{
    const quote=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
    const all=[['Asmt No',state.recheck?.source==='register'?'Register Receipt No':'Planned Receipt No','Portal Status','Note'],...(state.recheck?.results||[]).filter(Boolean).map(r=>[r.asmt,r.receipt,r.status,r.note])];
    downloadText(all.map(row=>row.map(quote).join(',')).join('\r\n'),'HTAX_Recheck_Status.csv');
  };
  function renderRegisterImport(){
    const source=state.registerSource;
    $('registerImportInfo').classList.toggle('hide',!source);
    if(!source){$('registerImportInfo').textContent='';return;}
    const s=source.summary;
    const lines=[source.name,`Extracted ${s.count} receipt rows • ${s.assessments} assessments`];
    for(const b of s.ranges)lines.push('Book '+b.book+': '+b.count+' unique receipts'+(b.min!==null?' • '+b.min+'–'+b.max:''),b.rangeChecked?'Gaps within observed range: '+(b.gaps.length?b.gaps.slice(0,20).join(', ')+(b.gaps.length>20?'…':''):'None'):'Receipt range not checked');
    lines.push('Duplicate receipt IDs: '+s.duplicateReceiptIds,'Read-only register source; cannot submit collections.');
    if(state.rows.length)lines.push('Original entry plan preserved. See Collection Register cross-check for matching results.');
    else lines.push('No separate plan loaded. Recheck portal collection status; this file is not independent receipt proof.');
    $('registerImportInfo').textContent=lines.join('\n');
  }
  async function readUpload(f){
    if(f.size>12000000)throw new Error('Maximum file size 12 MB.');
    return /\.xls$/i.test(f.name)?ReceiptAudit.xlsGrid(await f.arrayBuffer()):/\.xlsx$/i.test(f.name)?await EntryImport.xlsxGrid(await f.arrayBuffer()):EntryImport.textGrid(await f.text());
  }
  async function importGrid(grid,name){
    if(grid.some(row=>row.some(x=>/^E-VEDHIKA DEMO ONLY$/i.test(String(x??'').trim()))))throw new Error('Demo file only. Open Tax Entry Demo from Home.');
    if(gpBusy||resetBusy||staleContext||preparing||submitted||state.pendingSave||state.recheck?.running||state.recheck?.repairing)throw new Error('Pause or finish the current operation before importing.');
    const type=$('importType').value||'auto',looks=ReceiptAudit.looksLikeRegister(grid);
    pauseBatch();
    if(type==='verifiedBatch'||(type==='auto'&&EVBatch.isLedger(grid))){
      if(looks)throw Error('An official register is read-only; use independent actual-payment evidence.');
      const {rows,meta}=EVBatch.parse(grid,localDay()), actual=EVExtras.detect(document);
      if(!actual||actual.code!==meta.gp||!EVExtras.compareGP({...state,rows},actual).ok)throw Error('Open the exact GP before loading a verified ledger.');
      if(!state.registerSource?.hasBook||Date.now()-state.registerSource.importedAt>30*60000)throw Error('Upload a fresh official Collection Register with Book No first.');
      if(state.rows.length&&!confirm('Replace the existing entry plan? Register and local history remain.'))return;
      state.rows=rows;state.index=0;state.settings={collector:meta.collector,book:meta.book,date:meta.date};
      state.verifiedBatch={...meta,id:crypto.randomUUID(),registerAt:state.registerSource.importedAt};
      delete state.opened;delete state.auditCheck;delete state.recheck;clearReview();auditResult=null;
      await persist();showPrefs();setView('entry');refresh();msg('Ledger loaded. Enter the issued receipt range and review & start batch. No payment submitted.');return;
    }
    if(EVBatch.isLedger(grid)&&type==='plan')throw Error('Select Verified actual payment batch for this ledger.');
    // Never reinterpret a recognized collection register as a payment-entry plan.
    if(type==='plan'&&looks)throw new Error('This is a Collection Register. Choose automatic detection or Collection Register.');
    if(!looks&&type!=='register'){if(type==='auto'&&!grid.some(r=>r.some(ReceiptAudit.asmtHeader)&&r.some(ReceiptAudit.receiptHeader))&&grid.some(r=>r.filter(x=>String(x??'').trim()).length>2))throw new Error('Unrecognized multi-column file. Select the correct file type; include Asmt No and Receipt No headings.');return load(EntryImport.parse(grid));}
    const findings=HTAXTools.validateRegister(grid).issues.filter(x=>x.level==='Error');
    if(findings.length)throw Error(findings[0].message+' • Open Smart Excel Validation.');
    const register=ReceiptAudit.parseRegister(grid);
    if(register.rows.length>5000)throw new Error('Register must contain at most 5000 receipt rows.');
    state.registerSource={name,importedAt:Date.now(),rows:register.rows,hasBook:register.hasBook,hasDate:register.hasDate,hasAmount:register.hasAmount,summary:ReceiptAudit.registerSummary(register)};
    delete state.auditCheck;auditResult=null;await persist();setView('verify');refresh();
    if(state.rows.length){if(state.settings?.book)await compareSavedRegister();else msg('Register loaded. Tax Entry settingsలో Book No ఇచ్చి Compare uploaded register నొక్కండి.');}
    else msg('Imported '+register.rows.length+' register receipts. Select Imported register as Recheck source. No separate entry plan is loaded.');
  }
  function renderAudit(){
    $('auditBookLabel').textContent='Expected Book No: '+(state.settings?.book||'Not set');
    const stored=state.auditCheck;
    auditResult=stored?.book===state.settings?.book?stored.result:null;
    const c=auditResult?.counts;
    $('auditMatched').textContent=c?c.matched:'—';$('auditReview').textContent=c?state.rows.length-c.matched:'—';
    $('auditRun').disabled=!state.rows.length||!state.registerSource||!!state.recheck?.running||preparing||submitted;
    $('auditExport').disabled=!auditResult;
    if(!c){$('auditResult').textContent=!state.registerSource?'Upload a register from Home.':!state.rows.length?'Load an independent entry plan for exact matching.':'Register available; compare it against the entry plan.';return;}
    const lines=[state.registerSource?.name||'Imported register',`Plan: ${state.rows.length} | Register rows: ${auditResult.registerCount}`,`Matched: ${c.matched} | Review: ${state.rows.length-c.matched}`,`Missing: ${c.missing} | Wrong asmt: ${c.wrongAssessment} | Another receipt: ${c.wrongReceipt}`,`Duplicates: ${c.duplicate} | Book mismatch: ${c.wrongBook} | Unassigned: ${c.unassigned}`];
    if(c.bookUnverified)lines.push('Book not verified: '+c.bookUnverified);
    if(auditResult.bookRange){const range=auditResult.bookRange;lines.push('Book '+stored.book+' '+range.min+'–'+range.max,'Gaps within used range: '+(range.gaps.length?range.gaps.slice(0,30).join(', ')+(range.gaps.length>30?'…':''):'None'));if(!range.issuedStart)lines.push('Enter first issued receipt to check leading gaps.');if(range.notYetRecorded!==null)lines.push('After latest receipt, not recorded: '+range.notYetRecorded);}
    else lines.push('Book-range check unavailable.');
    const others=auditResult.details.filter(r=>r.status!=='matched');
    if(others.length)lines.push('Review first '+Math.min(10,others.length)+':',...others.slice(0,10).map(r=>r.receipt+' / Asmt '+r.asmt+' — '+r.status));
    lines.push('Matching is against the uploaded register, not proof of approval/remittance.');
    $('auditResult').textContent=lines.join('\n');
  }
  async function compareSavedRegister(){
    if(!state.rows.length||!state.registerSource)return msg('Load both an independent entry plan and Collection Register from Home.',true);
    if(state.recheck?.running||preparing||submitted)return msg('Pause the current operation first.',true);
    const book=state.settings?.book?.trim();if(!/^\d+$/.test(book||''))throw new Error('Set the expected Book No in Tax Entry settings.');
    const source=state.registerSource,register={rows:source.rows,hasBook:source.hasBook??source.rows.every(r=>!!r.book)};
    const first=$('auditStart').value.trim(),last=$('auditEnd').value.trim();
    if(first&&!/^\d+$/.test(first)||last&&!/^\d+$/.test(last))throw new Error('Enter numeric first/last receipt numbers.');
    const result=ReceiptAudit.crossCheck(state.rows,register,book,first,last);
    state.auditCheck={checkedAt:source.importedAt||0,book,result};await persist();renderAudit();renderRecheck();msg('Exact comparison completed. Register and portal unchanged.');
  }
  $('auditRun').onclick=()=>compareSavedRegister().catch(e=>msg(e.message,true));
  $('auditExport').onclick=()=>{if(auditResult)downloadText(ReceiptAudit.csv(auditResult),'HTAX_Receipt_Cross_Check.csv');};
  if($('syncCollector'))$('syncCollector').onclick=()=>syncCollectors().catch(e=>msg(e.message,true));
  if($('portalCollector'))$('portalCollector').onchange=()=>choosePortalCollector().catch(e=>msg(e.message,true));
  if($('portalBook'))$('portalBook').onchange=()=>{buttons();applyPortalBook().catch(e=>msg(e.message,true));};
  if($('applyPortalSelection'))$('applyPortalSelection').onclick=()=>applyPortalBook().catch(e=>msg(e.message,true));
  for(const id of ['collectorPref','bookPref','datePref'])$(id).oninput=()=>{if(prepared){clearReview();buttons();}renderPrefIssues();};
  $('collectorPref').onchange=$('bookPref').onchange=$('datePref').onchange=()=>storePrefs().catch(e=>msg(e.message,true));
  $('applyEntrySettings').onclick=async()=>{
    const issues=renderPrefIssues();if(issues.length){revealPrefs(issues);return;}
    if(preparing||collectorBusy||submitted||state.pendingSave||staleContext||batchRunning())return;
    try{await storePrefs();if(ready())await prepare();else msg('Settings saved. Open the assessment to prepare the form.');}catch(e){msg(e.message,true);}
  };
  $('today').onclick=()=>{$('datePref').value=localDay();storePrefs().catch(e=>msg(e.message,true));};
  $('prepare').onclick=()=>prepare();
  $('toggle').onclick=enterManualMode;
  $('manualMode').onclick=enterManualMode;
  $('prev').onclick=()=>move(-1).catch(e=>msg(e.message,true));$('next').onclick=()=>nextDirect().catch(e=>msg(e.message,true));$('open').onclick=()=>open().catch(e=>msg(e.message,true));
  $('fill').onclick=()=>{const field=findReceipt();if(field)fill(field);else msg('Receipt field ambiguous. Use Select receipt field manually.',true);};
  $('pick').onclick=()=>{picking=true;msg('Click the portal Receipt No textbox.');};
  document.addEventListener('click',e=>{if(!picking||e.composedPath().includes(host))return;picking=false;if(!editable(e.target))return msg('Select the editable receipt textbox.',true);if(!confirm('Confirm this is the Receipt No field.'))return;e.preventDefault();e.stopImmediatePropagation();fill(e.target);},true);
  $('saved').onclick=()=>finishAndAdvance(false).catch(e=>msg(e.message,true));
  $('hold').onclick=()=>finishAndAdvance(true).catch(e=>msg(e.message,true));
  
  function discardDraft(){
    if(typeof draft==='undefined')return;
    draft=null;readId++;$('previewBox').classList.add('hide');$('sampleRows').textContent='';$('sampleTitle').textContent='';$('file').value='';
  }
  function previewGrid(grid,name){
    if(grid.some(row=>row.some(x=>/^E-VEDHIKA DEMO ONLY$/i.test(String(x??'').trim()))))throw new Error('Demo file only. Open Tax Entry Demo from Home.');
    const looks=ReceiptAudit.looksLikeRegister(grid),type=$('importType').value||'auto';
    if(type==='verifiedBatch'||(type==='auto'&&EVBatch.isLedger(grid))){
      if(looks)throw Error('Collection Register is read-only. Use an independent actual-payment ledger.');
      const {rows,meta,total}=EVBatch.parse(grid,localDay());
      $('sampleTitle').textContent=name+' • Verified ledger • '+rows.length+' rows';
      $('sampleRows').textContent=['Assessment | Receipt | Actual ₹',...rows.map(r=>r.asmt+' | '+r.receipt+' | '+r.expectedAmount)].join('\n');
      $('sampleInfo').textContent='GP '+meta.gp+' · collector '+meta.collector+' · book '+meta.book+' · date '+meta.date+' · total ₹'+(total/100).toFixed(2)+'. No Save on import.';
      $('applyUpload').textContent='Load verified ledger';$('previewBox').classList.remove('hide');draft={grid,name,activation:state.activationId};msg('');return;
    }
    if(EVBatch.isLedger(grid)&&type==='plan')throw Error('Select Verified actual payment batch for this ledger.');
    if(type==='plan'&&looks)throw new Error('ఇది Collection Register. Auto లేదా Register ఎంచుకోండి.');
    const register=looks||type==='register';
    const norm=x=>String(x??'').toLowerCase().replace(/[^a-z0-9]/g,'');
    const a=ReceiptAudit.asmtHeader,r=ReceiptAudit.receiptHeader,b=ReceiptAudit.bookHeader;
    const head=grid.find(row=>row.some(a)&&row.some(r));
    if(!head&&register)throw new Error('Registerలో Asmt No, Receipt No headings ఉండాలి. మొదటి sheet చూడండి.');
    if(!head&&grid.some(row=>row.filter(x=>String(x??'').trim()).length>2))throw new Error('Asmt No, Receipt No headings కనిపించలేదు. మొదటి sheet చూడండి.');
    const rows=register?ReceiptAudit.parseRegister(grid).rows:EntryImport.parse(grid);
    if(rows.length>5000)throw new Error('ఒకసారి గరిష్ఠంగా 5000 rows మాత్రమే.');
    function col(i){if(i<0)return '—';let t='';for(i++;i;i=Math.floor((i-1)/26))t=String.fromCharCode(65+(i-1)%26)+t;return t;}
    const ai=head?head.findIndex(a):0,ri=head?head.findIndex(r):1,bi=head?head.findIndex(b):-1;
    $('sampleTitle').textContent=name+'\n'+(register?'Collection Register • Read-only':'Tax Entry Plan')+' • '+rows.length+' rows';
    $('sampleRows').textContent=['Asmt ('+col(ai)+')    Receipt ('+col(ri)+')'+(register?'    Book ('+col(bi)+')':''),...rows.slice(0,3).map(x=>x.asmt.padEnd(12)+(x.receipt||'—').padEnd(15)+(register?x.book||'—':''))].join('\n');
    const books=[...new Set(rows.map(x=>x.book).filter(Boolean))];
    $('sampleInfo').textContent=(state.gpName?'GP: '+state.gpName+' • ':'')+(register?('Book: '+(books.join(', ')||'లేదు')+'. '+(state.rows.length?'Entry Plan అలాగే ఉంటుంది.':'Exact matching కోసం Entry Plan కూడా కావాలి.')):((state.rows.length?'పాత '+state.rows.length+' rows, progress మారుతాయి. ':'')+'ఇది కేవలం list లోడ్ చేస్తుంది. Payment Save కాదు.'));
    if(!register){const expected=rows.filter(r=>r.expectedAmount).length;if(expected)$('sampleInfo').textContent+=' • '+expected+' actual payment amounts will be checked.';const gp=EVExtras.compareGP({...state,rows},EVExtras.detect(document));if(!gp.ok)throw Error(gp.message);}
    if(register){
      const findings=HTAXTools.validateRegister(grid).issues;
      const errors=findings.filter(x=>x.level==='Error');
      if(errors.length)throw Error((errors[0].row?'Row '+errors[0].row+': ':'')+errors[0].message+' • Open Smart Excel Validation.');
      const warnings=findings.filter(x=>x.level!=='Error');if(warnings.length)$('sampleInfo').textContent+=' • '+warnings.length+' register warnings/review findings. See HTAX Management.';
    }else{
      const checked=EntryImport.inspect(grid),reviews=HTAXTools.planReview(checked.rows,state,$('bookPref').value.trim());
      if(checked.warnings||reviews.length)$('sampleInfo').textContent+=' • '+checked.warnings+' missing-receipt warnings, '+reviews.length+' register conflicts/review findings. Check HTAX Management before entry.';
    }
    $('applyUpload').textContent=register?'Load Register → Verify':'Load Plan → Tax Entry';
    $('previewBox').classList.remove('hide');draft={grid,name,activation:state.activationId};msg('');
  }
  $('importType').onchange=()=>{const old=draft;discardDraft();if(old)try{previewGrid(old.grid,old.name);}catch(e){msg(e.message,true);}};
  $('paste').oninput=discardDraft;
  $('cancelPreview').onclick=()=>{discardDraft();msg('');};
  $('file').onchange=async()=>{
    const f=$('file').files[0];if(!f)return;if(screen!=='import'){$('importType').value='auto';setView('import');}discardDraft();const id=readId;
    try{const grid=await readUpload(f);if(id===readId&&!staleContext&&!gpBusy&&screen==='import'){previewGrid(grid,f.name);$('previewBox').scrollIntoView({block:'nearest'});}}
    catch(e){if(id===readId)msg(e.message,true);}
  };
  $('load').onclick=()=>{discardDraft();try{previewGrid(EntryImport.textGrid($('paste').value),'Pasted Excel data');}catch(e){msg(e.message,true);}};
  $('applyUpload').onclick=async()=>{
    const d=draft;if(!d||d.activation!==state.activationId||screen!=='import')return;
    $('applyUpload').disabled=true;
    try{await importGrid(d.grid,d.name);if(screen!=='import')$('paste').value='';}
    catch(e){msg(e.message,true);}finally{$('applyUpload').disabled=false;}
  };
  $('export').onclick=()=>{const lines=['Asmt No,Receipt No,Status',...state.rows.map(r=>[r.asmt,r.receipt,r.done?'Recorded':r.held?'Approval/Remittance Pending':'Remaining'].join(','))];const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='HTAX_Progress.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  (async()=>{
    try{
      const data=await chrome.storage.local.get([KEY,MONITOR_LEASE,'evCapturedGP','evBookCaptureV1']);
      officeBook=data.evBookCaptureV1;
      capturedGP=EVExtras.validGPHint(data.evCapturedGP);
      monitorLease=data[MONITOR_LEASE];
      if(data[KEY]&&Array.isArray(data[KEY].rows)){state=data[KEY];if(state.settings?.collector){const cOnly=collectorCodeOnly(state.settings.collector);state.settings.collector=cOnly||(/^na$/i.test(String(state.settings.collector).replace(/\s+/g,''))?'1':state.settings.collector);}}
      workspaceRevision=Number(state.writeRevision)||0;
      if(state.activationId&&sessionStorage.getItem(ACTIVATION)!==state.activationId){
        // On upgrade, keep only an exact token match for an existing pending submission or recheck.
        // Do not reuse an assessment-only auto-prepare marker from another GP or a reset.
        const legacy=sessionStorage.getItem(ACTIVATION)===null&&!state.resetId;
        const pendingToken=legacy&&state.pendingSave?.token===sessionStorage.getItem(PENDING)?state.pendingSave.token:null;
        const recheckToken=legacy&&state.recheck?.token===sessionStorage.getItem(RECHECK)?state.recheck.token:null;
        clearTabSession(state.activationId);
        if(pendingToken)sessionStorage.setItem(PENDING,pendingToken);
        if(recheckToken)sessionStorage.setItem(RECHECK,recheckToken);
      }
      recheckMode=!!state.recheck&&!state.recheck.finished&&!state.recheck.stopped&&!state.recheck.repairing&&(sessionStorage.getItem(RECHECK)===state.recheck.token||!!state.recheck.running);
      if(recheckMode&&state.recheck?.token)sessionStorage.setItem(RECHECK,state.recheck.token);
      const savedMode=sessionStorage.getItem(PANEL_MODE);
      const openOnce=sessionStorage.getItem(PANEL_OPEN_ONCE)==='1';
      sessionStorage.removeItem(PANEL_OPEN_ONCE);
      const autoMatch=page===ENTRY&&pageAsmt===current()?.asmt&&sessionStorage.getItem(AUTO)===pageAsmt;
      const age=Date.now()-Number(sessionStorage.getItem(remitKey)||0);
      const remitReturn=page===REMIT_RESULTS&&age>=0&&age<120000&&sessionStorage.getItem(VIEW)==='remittance'&&!recheckMode&&!state.pendingSave;
      if(page===REMIT_RESULTS)sessionStorage.removeItem(remitKey);
      const afterApproval=!!globalThis.evApprovalReturn&&[APPROVAL,APPROVAL_RESULTS].includes(page)&&sessionStorage.getItem(VIEW)==='approval'&&!state.pendingSave&&!recheckMode;
      const activeSession=!!(afterApproval||remitReturn||openOnce||autoMatch||recheckMode&&state.recheck?.running||state.pendingSave&&sessionStorage.getItem(PENDING)===state.pendingSave.token||state.recheck?.repairing);
      // Even after opening the panel manually, ordinary portal navigation starts compact.
      // Only an explicitly initiated assistant workflow carries the full panel to the next page.
      const recheckActiveSession = !!(recheckMode && state.recheck && !state.recheck.finished && !state.recheck.stopped);
      manualMode = (savedMode==='manual' && !recheckActiveSession) || (!activeSession && !recheckActiveSession);
      if(!manualMode)sessionStorage.setItem(PANEL_MODE,'open');
      applyPanelMode();
      restored=true;renderAutoSave();renderAutoApprove();renderAutoRemit();showPrefs();setView(sessionStorage.getItem(VIEW)|| (recheckMode?'verify':state.pendingSave||state.recheck?.repairing||sessionStorage.getItem(AUTO)?'entry':'home'));refresh();uiInitialized=true;syncMonitorVisibility();if(screen==='gp')await refreshGPMenu();
      if(manualMode){
        pauseBatch();sessionStorage.removeItem(AUTO);
        if(state.pendingSave)msg('A prior collection Save is awaiting verification. Check the portal result before retrying.',true);
        else if(HTAXTools.unfinished(state)&&!state.recheck?.repairing&&!recheckMode)msg('Saved read-only recheck found. Open Recheck & Verify to recover it.');
        // An inactive/ordinary portal page must never trigger an automatic form fill or navigation.
        if(recheckMode&&!state.recheck?.running)await handlePausedCommand();
        return;
      }
      if(recheckMode){pauseBatch();await processRecheck();return;}
      if(page===REMIT_RESULTS){
        renderRemit();
        if(autoRemitMode&&!manualMode&&!staleContext&&!approvalBlocked()){
          try{
            const {records,selected,sum,portal,duplicates}=EVRemitResults.read(document);
            if(!duplicates.length&&selected.length>0&&sum>0&&portal===sum){
              msg('Auto-Remittance: Totals match (₹'+(sum/100).toLocaleString('en-IN',{minimumFractionDigits:2})+'). Submitting…');
              await wait(400);
              const subBtns=[...document.querySelectorAll('button,input[type=submit],input[type=button]')].filter(e=>visible(e)&&/^(submit|save|remit|confirm)$/i.test(String(e.value||e.textContent).trim()));
              if(subBtns.length===1&&!staleContext){
                notifySmart('Remittance Submitted · '+(state.gpName||'GP'),selected.length+' / '+records.length+' receipts · Total ₹'+(sum/100).toLocaleString('en-IN',{minimumFractionDigits:2})+' submitted.');
                subBtns[0].click();
              }else{
                msg('Totals match. Click Submit on the portal.');
              }
            }
          }catch(e){msg(e.message,true);}
        }
        return;
      }
      if(page===REMITTANCE){
        loadRemittanceFields();
        if(autoRemitMode&&!manualMode&&!staleContext&&!approvalBlocked()){
          await prepareRemittance(true);
        }
        return;
      }
      if(page===APPROVAL_RESULTS){
        renderApprovalResults();
        if(autoApproveMode&&!manualMode&&!staleContext&&!approvalBlocked()){
          try{
            const rows=EVApprovalResults.read(document),pending=rows.filter(EVApprovalResults.pending);
            if(pending.length){
              const count=EVApprovalResults.approveAll(document);
              renderApprovalResults();
              msg('Auto-Approval: '+count+' Pending entries set to Approved. Submitting…');
              await wait(350);
              const subBtns=[...document.querySelectorAll('button,input[type=submit],input[type=button]')].filter(e=>visible(e)&&/^(submit|save|approve|update)$/i.test(String(e.value||e.textContent).trim()));
              if(subBtns.length===1&&!staleContext){
                sessionStorage.setItem('evAfterApproval',JSON.stringify({at:Date.now(),activation:state.activationId||''}));
                notifySmart('Tax Approval Submitted','Auto-approved '+count+' collections for '+(state.gpName||'active GP')+'.');
                subBtns[0].click();
              }else{
                msg(count+' entries set to Approved. Click Submit on the portal.');
              }
            }
          }catch(e){msg(e.message,true);}
        }
        return;
      }
      if(page===APPROVAL&&screen==='approval'){if(!afterApproval)await prepareApprovalSearch(true);else msg('Check the approval result before continuing to Remittance.');return;}
      if(!state.pendingSave&&!batchRunning()&&!EVExtras.detect(document)&&!EVExtras.lastSeenGP(sessionStorage))await probeGP(false);
      if(!state.pendingSave&&!state.recheck?.repairing&&!sessionStorage.getItem(AUTO)&&screen==='home'&&HTAXTools.nextPending(state)>=0&&!HTAXTools.unfinished(state))msg('Saved progress restored. Confirm the portal GP, then Resume saved Tax Entry.');
      if(screen==='home'&&HTAXTools.unfinished(state)&&!state.recheck?.repairing&&!state.pendingSave)msg('Saved read-only recheck found. Open Recheck & Verify to recover it.');
      const pending=state.pendingSave;
      if(success()&&pending&&pending.asmt===current()?.asmt&&state.opened===pending.asmt&&sessionStorage.getItem(PENDING)===pending.token){
        await finishAndAdvance(false);return;
      }
      if(portalPending()){
        pauseBatch();buttons();sessionStorage.removeItem(AUTO);msg('Approval/unremitted collection pending on portal. Use Next or Recheck & Verify.');return;
      }
      if(state.pendingSave){pauseBatch();buttons();sessionStorage.removeItem(AUTO);msg('A prior submission is awaiting verification. Check portal result before retrying.',true);return;}
      if(same()){
        if(!state.settings?.collector||!state.settings?.book){try{await syncCollectors(true);}catch{}}
        if(sessionStorage.getItem(AUTO)===current()?.asmt){sessionStorage.removeItem(AUTO);await prepare();}
        else if(autoSaveMode&&current()&&!current().done&&!current().held){await prepare();}
        else {pauseBatch();buttons();msg('Assessment matched. Prepare the form; Save & Next is the manual submission action.');}
      }else {pauseBatch();buttons();if(success())msg('Portal success message detected. Recorded → Next advances the queue.');}
    }catch(e){
      // A failed storage restore must never expose enabled entry controls.
      pauseBatch();
      if(!uiInitialized){
        restored=false;staleContext=true;
        for(const el of root.querySelectorAll?.('button,input,textarea,select')||[])el.disabled=true;
        $('toggle').disabled=false;
        $('progress').textContent='Unable to restore saved queue';
        msg('Unable to restore the saved queue. Refresh this page before continuing. '+e.message,true);
      }else msg(e.message,true);
      uiInitialized=true;syncMonitorVisibility();
    }
  })();
})();
