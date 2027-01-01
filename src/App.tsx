import { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  Github,
  Search,
} from 'lucide-react';
import {
  DEFAULT_GITHUB_OWNER,
  DEFAULT_GITHUB_REPO,
  EV_LOGO_SVG,
  EXTENSION_FILES,
  EXTENSION_VERSION,
  GITHUB_RELEASE_ASSET_NAME,
  ExtensionFileEntry,
  applyPatch,
  buildUpdateConfigJson,
  buildUpdaterBat,
  buildVersionJson,
  sanitizeGitHubSlug,
} from './extensionManifest';

interface ResolvedFile extends ExtensionFileEntry {
  textContent?: string;
  blob?: Blob;
  byteLength: number;
  patchError?: string;
}

type FilterMode = 'all' | 'patched' | 'unchanged';
type ActiveSection = 'files' | 'github' | 'changes' | 'verify';

const GH_STORAGE_KEY = 'ev_patch_studio_github_cfg_v1';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function App() {
  const [files, setFiles] = useState<ResolvedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>('assistant');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<ActiveSection>('files');
  const [zipBusy, setZipBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [ghOwner, setGhOwner] = useState<string>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GH_STORAGE_KEY) || '{}');
      return typeof saved.owner === 'string' && saved.owner.trim() ? saved.owner : DEFAULT_GITHUB_OWNER;
    } catch {
      return DEFAULT_GITHUB_OWNER;
    }
  });
  const [ghRepo, setGhRepo] = useState<string>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GH_STORAGE_KEY) || '{}');
      return typeof saved.repo === 'string' &&
        saved.repo.trim() &&
        saved.repo !== 'e-vedhika-htax-assistant' &&
        saved.repo !== 'E-Vedhika_HTAX_Assistant'
        ? saved.repo
        : DEFAULT_GITHUB_REPO;
    } catch {
      return DEFAULT_GITHUB_REPO;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GH_STORAGE_KEY, JSON.stringify({ owner: ghOwner, repo: ghRepo }));
    } catch {
      // ignore storage errors
    }
  }, [ghOwner, ghRepo]);

  function getGeneratedText(cleanName: string, ownerVal = ghOwner, repoVal = ghRepo): string | null {
    if (cleanName === 'ev-logo-v2.svg') return EV_LOGO_SVG;
    if (cleanName === 'update-config.json') return buildUpdateConfigJson(ownerVal, repoVal);
    if (cleanName === 'version.json') return buildVersionJson(ownerVal, repoVal);
    if (cleanName === 'Update-E-Vedhika.bat') return buildUpdaterBat();
    return null;
  }

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      setLoading(true);
      setLoadError(null);
      try {
        const resolved = await Promise.all(
          EXTENSION_FILES.map(async (entry): Promise<ResolvedFile> => {
            if (!entry.assetUrl) {
              const generated = getGeneratedText(entry.cleanName) || '';
              const mime = entry.kind === 'svg' ? 'image/svg+xml' : 'text/plain;charset=utf-8';
              const bytes = new TextEncoder().encode(generated);
              return {
                ...entry,
                textContent: generated,
                blob: new Blob([generated], { type: mime }),
                byteLength: bytes.byteLength,
              };
            }

            const res = await fetch(entry.assetUrl);
            if (!res.ok) {
              throw new Error(`Failed to load ${entry.cleanName} (${res.status})`);
            }

            if (entry.kind === 'png') {
              const buf = await res.arrayBuffer();
              return {
                ...entry,
                blob: new Blob([buf], { type: 'image/png' }),
                byteLength: buf.byteLength,
              };
            }

            const raw = await res.text();
            let patchedText = raw;
            let patchError: string | undefined;
            if (entry.patched) {
              try {
                patchedText = applyPatch(entry.cleanName, raw);
              } catch (err) {
                patchError = err instanceof Error ? err.message : String(err);
              }
            }
            const byteLength = new TextEncoder().encode(patchedText).byteLength;
            return {
              ...entry,
              textContent: patchedText,
              blob: new Blob([patchedText], { type: 'text/plain;charset=utf-8' }),
              byteLength,
              patchError,
            };
          })
        );

        if (!cancelled) {
          setFiles(resolved);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to prepare extension files.');
          setLoading(false);
        }
      }
    }

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayFiles = useMemo(() => {
    return files.map((f) => {
      if (f.assetUrl) return f;
      const dynamicText = getGeneratedText(f.cleanName, ghOwner, ghRepo);
      if (dynamicText === null || dynamicText === f.textContent) return f;
      const mime = f.kind === 'svg' ? 'image/svg+xml' : 'text/plain;charset=utf-8';
      return {
        ...f,
        textContent: dynamicText,
        blob: new Blob([dynamicText], { type: mime }),
        byteLength: new TextEncoder().encode(dynamicText).byteLength,
      };
    });
  }, [files, ghOwner, ghRepo]);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return displayFiles.filter((f) => {
      if (filterMode === 'patched' && !f.patched) return false;
      if (filterMode === 'unchanged' && f.patched) return false;
      if (q && !f.cleanName.toLowerCase().includes(q) && !(f.summary || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [displayFiles, filterMode, searchQuery]);

  const selectedFile = useMemo(
    () => displayFiles.find((f) => f.id === selectedId) || displayFiles[0] || null,
    [displayFiles, selectedId]
  );

  const patchedFiles = useMemo(() => displayFiles.filter((f) => f.patched), [displayFiles]);
  const totalBytes = useMemo(() => displayFiles.reduce((sum, f) => sum + f.byteLength, 0), [displayFiles]);
  const patchErrors = useMemo(() => displayFiles.filter((f) => f.patchError), [displayFiles]);

  const cleanGhOwner = sanitizeGitHubSlug(ghOwner) || DEFAULT_GITHUB_OWNER;
  const cleanGhRepo = sanitizeGitHubSlug(ghRepo) || DEFAULT_GITHUB_REPO;
  const ghConfigured = !!cleanGhOwner && cleanGhOwner !== 'YOUR_GITHUB_USERNAME';
  const previewReleaseUrl = `https://github.com/${cleanGhOwner}/${cleanGhRepo}/releases/latest`;
  const newReleaseUrl = `https://github.com/${cleanGhOwner}/${cleanGhRepo}/releases/new?tag=v${EXTENSION_VERSION}&title=E-Vedhika+HTAX+Assistant+v${EXTENSION_VERSION}`;

  async function handleDownloadZip(customName?: string) {
    if (zipBusy || loading || !displayFiles.length) return;
    setZipBusy(true);
    try {
      const zip = new JSZip();
      for (const file of displayFiles) {
        if (file.textContent !== undefined) {
          zip.file(file.cleanName, file.textContent);
        } else if (file.blob) {
          zip.file(file.cleanName, file.blob);
        }
      }
      const archiveBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(archiveBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = customName || `E-Vedhika_HTAX_Assistant_v${EXTENSION_VERSION}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setZipBusy(false);
    }
  }

  function handleDownloadGenerated(fileName: string, content: string) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function handleDownloadSingle(file: ResolvedFile) {
    if (!file.blob) return;
    const url = URL.createObjectURL(file.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.cleanName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function handleCopyCode(file: ResolvedFile) {
    if (file.textContent === undefined) return;
    await navigator.clipboard.writeText(file.textContent);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId((prev) => (prev === file.id ? null : prev)), 1800);
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#files"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('files');
            }}
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/icon-128_a1fec578.png"
              alt="E-Vedhika EV icon"
              className="h-8 w-8 rounded-full object-contain shrink-0"
            />
            <span>E-Vedhika HTAX</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveSection('files')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === 'files' ? 'text-[#0f4c81] underline underline-offset-8' : 'hover:text-slate-900'
              }`}
            >
              Extension Files
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('github')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === 'github' ? 'text-[#0f4c81] underline underline-offset-8' : 'hover:text-slate-900'
              }`}
            >
              GitHub Updater
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('changes')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === 'changes' ? 'text-[#0f4c81] underline underline-offset-8' : 'hover:text-slate-900'
              }`}
            >
              Patch Changelog
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('verify')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === 'verify' ? 'text-[#0f4c81] underline underline-offset-8' : 'hover:text-slate-900'
              }`}
            >
              Verify Steps
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleDownloadZip()}
              disabled={loading || zipBusy || !!loadError}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0c3c66] disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderArchive className="h-4 w-4" />
              {zipBusy ? 'Building ZIP...' : `Download v${EXTENSION_VERSION} ZIP`}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-6 py-6 space-y-6">
        <section className="flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Chrome Extension Manifest V3</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">v{EXTENSION_VERSION}</span>
              <span aria-hidden="true">·</span>
              <span>epanchayat.telangana.gov.in</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              E-Vedhika HTAX Assistant Patch Package (GitHub Updater)
            </h1>
            <p className="max-w-3xl text-sm text-slate-600">
              100ల మంది యూజర్లకు <span className="font-mono text-slate-800">GitHub Releases</span> ద్వారా ఫ్రీగా అప్‌డేట్స్ పంపేలా{' '}
              <span className="font-mono text-slate-800">Check Update</span> అలర్ట్ + 1-క్లిక్{' '}
              <span className="font-mono text-slate-800">Update-E-Vedhika.bat</span> + కొత్త <span className="font-mono text-slate-800">EV</span> ఐకాన్‌తో అప్‌డేట్ చేయబడింది.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setActiveSection('files')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap ${
                activeSection === 'files'
                  ? 'bg-[#0f4c81] text-white border-[#0f4c81]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Files
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('github')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap ${
                activeSection === 'github'
                  ? 'bg-[#0f4c81] text-white border-[#0f4c81]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              GitHub Updater
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('changes')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap ${
                activeSection === 'changes'
                  ? 'bg-[#0f4c81] text-white border-[#0f4c81]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Changelog
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('verify')}
              className={`px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap ${
                activeSection === 'verify'
                  ? 'bg-[#0f4c81] text-white border-[#0f4c81]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Verify Steps
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Total Files Ready</div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
              {loading ? '—' : displayFiles.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Patched in v{EXTENSION_VERSION}</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0f4c81]">
              {loading ? '—' : patchedFiles.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Uncompressed Size</div>
            <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
              {loading ? '—' : formatBytes(totalBytes)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">Patch Integrity</div>
            <div
              className={`mt-1 font-mono text-2xl font-bold ${
                patchErrors.length ? 'text-red-600' : 'text-emerald-700'
              }`}
            >
              {loading ? 'Checking' : patchErrors.length ? `${patchErrors.length} Error` : 'Verified'}
            </div>
          </div>
        </section>

        {loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {loadError}
          </div>
        )}

        {activeSection === 'files' && (
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_minmax(0,1fr)] items-start">
            <aside className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="p-3 border-b border-slate-200 space-y-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search files..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c81] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['all', 'patched', 'unchanged'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setFilterMode(mode)}
                      className={`rounded-md px-2 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                        filterMode === mode
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-100">
                {loading ? (
                  <div className="p-4 text-sm text-slate-500">Loading extension files...</div>
                ) : filteredFiles.length === 0 ? (
                  <div className="p-4 text-sm text-slate-500">No files match your filter.</div>
                ) : (
                  filteredFiles.map((file) => {
                    const active = selectedFile?.id === file.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedId(file.id)}
                        className={`w-full px-3.5 py-2.5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-mono text-xs font-medium">{file.cleanName}</div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                            <span>{formatBytes(file.byteLength)}</span>
                            {file.patched && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-[#0f4c81]">Patched</span>
                              </>
                            )}
                          </div>
                        </div>
                        <FileCode2 className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              {selectedFile ? (
                <>
                  <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="uppercase">{selectedFile.kind}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{formatBytes(selectedFile.byteLength)}</span>
                        <span aria-hidden="true">·</span>
                        <span className={selectedFile.patched ? 'font-semibold text-[#0f4c81]' : ''}>
                          {selectedFile.patched ? `Patched in v${EXTENSION_VERSION}` : 'Original file'}
                        </span>
                      </div>
                      <h2 className="mt-0.5 truncate font-mono text-lg font-semibold text-slate-900">
                        {selectedFile.cleanName}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {selectedFile.textContent !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(selectedFile)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                        >
                          {copiedId === selectedFile.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy Code
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDownloadSingle(selectedFile)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download File
                      </button>
                    </div>
                  </div>

                  {selectedFile.summary && (
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 space-y-1.5">
                      <p>{selectedFile.summary}</p>
                      {selectedFile.functionsChanged && (
                        <p className="font-mono text-xs text-slate-500">
                          Functions: {selectedFile.functionsChanged.join(' · ')}
                        </p>
                      )}
                      {selectedFile.patchError && (
                        <p className="text-xs font-medium text-red-600">
                          Patch error: {selectedFile.patchError}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="p-4">
                    {selectedFile.kind === 'png' || selectedFile.kind === 'svg' ? (
                      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-10 gap-3">
                        <img
                          src={
                            selectedFile.assetUrl ||
                            `data:image/svg+xml;utf8,${encodeURIComponent(EV_LOGO_SVG)}`
                          }
                          alt={selectedFile.cleanName}
                          className="h-24 w-24 object-contain"
                        />
                        <span className="font-mono text-xs text-slate-500">
                          {selectedFile.cleanName}
                        </span>
                      </div>
                    ) : (
                      <pre className="max-h-[480px] overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                        <code>{selectedFile.textContent}</code>
                      </pre>
                    )}
                  </div>
                </>
              ) : (
                <div className="p-8 text-sm text-slate-500">Select a file from the left sidebar.</div>
              )}
            </div>
          </section>
        )}

        {activeSection === 'github' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
                  <Github className="h-5 w-5 text-[#0f4c81]" />
                  GitHub Releases Free Updater Setup (₹0)
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  మీ GitHub Username &amp; Repo పేరు ఇక్కడ ఇస్తే <span className="font-mono text-xs">update-config.json</span> ఆటోమేటిక్‌గా ZIP లోకి సెట్ అవుతుంది. ఆ తర్వాత కొత్త Release వేస్తే చాలు — అందరికీ అప్‌డేట్ అలర్ట్ మరియు 1-క్లిక్ <span className="font-mono text-xs">Update-E-Vedhika.bat</span> పనిచేస్తుంది.
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                  ghConfigured ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {ghConfigured ? 'Repo Configured' : 'Enter Username'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-slate-700">GitHub Username (Owner)</span>
                <input
                  type="text"
                  value={ghOwner}
                  onChange={(e) => setGhOwner(e.target.value)}
                  placeholder="ఉదా: rakeshkumar123"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0f4c81] focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="font-medium text-slate-700">GitHub Repository Name</span>
                <input
                  type="text"
                  value={ghRepo}
                  onChange={(e) => setGhRepo(e.target.value)}
                  placeholder="e-vedhika-htax-assistant"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0f4c81] focus:outline-none"
                />
              </label>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-mono text-slate-700 space-y-1 break-all">
              <div>
                <span className="text-slate-500">Release URL: </span>
                {previewReleaseUrl}
              </div>
              <div>
                <span className="text-slate-500">Release Tag: </span>
                v{EXTENSION_VERSION}
                <span className="text-slate-500"> · Required ZIP Asset Name: </span>
                {GITHUB_RELEASE_ASSET_NAME}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleDownloadZip(GITHUB_RELEASE_ASSET_NAME)}
                disabled={loading || zipBusy || !!loadError}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3c66] disabled:bg-slate-300 cursor-pointer"
              >
                <FolderArchive className="h-4 w-4" />
                Download {GITHUB_RELEASE_ASSET_NAME}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadGenerated('version.json', buildVersionJson(ghOwner, ghRepo))}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download version.json
              </button>
              <button
                type="button"
                onClick={() => handleDownloadGenerated('Update-E-Vedhika.bat', buildUpdaterBat())}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download Update-E-Vedhika.bat
              </button>
              <a
                href={newReleaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                <Github className="h-4 w-4" />
                Open GitHub New Release ↗
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 pt-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-[#0f4c81]">Step 01</div>
                <h3 className="text-sm font-semibold text-slate-900">GitHub Public Repo చేయండి</h3>
                <p className="text-sm text-slate-600">
                  GitHub లో కొత్త <strong>Public</strong> రిపోజిటరీ (ఉదా: <span className="font-mono text-xs">{cleanGhRepo}</span>) క్రియేట్ చేసి, దాని పేరును పైన ఎంటర్ చేయండి.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-[#0f4c81]">Step 02</div>
                <h3 className="text-sm font-semibold text-slate-900">Release లో ZIP అప్‌లోడ్</h3>
                <p className="text-sm text-slate-600">
                  రిపోజిటరీలో <strong>Releases → Draft a new release</strong> నొక్కి Tag <span className="font-mono text-xs">v{EXTENSION_VERSION}</span> పెట్టి, పైన డౌన్‌లోడ్ చేసిన <span className="font-mono text-xs">{GITHUB_RELEASE_ASSET_NAME}</span> ని Attach చేసి Publish చేయండి.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-[#0f4c81]">Step 03</div>
                <h3 className="text-sm font-semibold text-slate-900">100+ యూజర్లకు అప్‌డేట్</h3>
                <p className="text-sm text-slate-600">
                  ఫ్యూచర్‌లో కొత్త Release వేయగానే అందరి ఎక్స్‌టెన్షన్‌లో <strong>New Update Available</strong> కనిపిస్తుంది. వాళ్లు ఫోల్డర్‌లోని <span className="font-mono text-xs">Update-E-Vedhika.bat</span> డబుల్-క్లిక్ చేసి Chrome లో Reload (↻) కొడితే చాలు.
                </p>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'changes' && (
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                v{EXTENSION_VERSION} Modified Files & Functions
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                ప్రతి మార్పు ఏ ఫైల్‌లో, ఏ ఫంక్షన్‌లో ఉందో పూర్తి వివరాలు.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3">File</th>
                    <th className="px-5 py-3">Functions / Sections</th>
                    <th className="px-5 py-3">Fix Description</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patchedFiles.map((file) => (
                    <tr key={file.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {file.cleanName}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-600">
                        {(file.functionsChanged || []).join(', ')}
                      </td>
                      <td className="px-5 py-3 text-slate-700">{file.summary}</td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(file.id);
                            setActiveSection('files');
                          }}
                          className="text-xs font-semibold text-[#0f4c81] hover:underline cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeSection === 'verify' && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                chrome://extensions లో Reload చేసి Verify చేసే 3 స్టెప్స్
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                పైన ఉన్న &ldquo;Download v{EXTENSION_VERSION} ZIP&rdquo; బటన్ ద్వారా ZIP డౌన్‌లోడ్ చేసి పాత ఫోల్డర్‌లో Extract/Replace చేయండి.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-[#0f4c81]">Step 01</div>
                <h3 className="text-sm font-semibold text-slate-900">Extension Reload</h3>
                <p className="text-sm text-slate-600">
                  <span className="font-mono text-xs">chrome://extensions/</span> ఓపెన్ చేసి, E-Vedhika కార్డ్ పై Reload (↻) నొక్కండి. వెర్షన్{' '}
                  <span className="font-mono text-xs">{EXTENSION_VERSION}</span> మరియు కొత్త EV ఐకాన్ కనిపించాలి.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-[#0f4c81]">Step 02</div>
                <h3 className="text-sm font-semibold text-slate-900">Tax Entry BC Number</h3>
                <p className="text-sm text-slate-600">
                  Book Details లో <span className="font-mono text-xs">NA NA</span> ఉన్నా కనిపించదు; Tax Entry పేజీ ఓపెన్ అవగానే అక్కడి నుండి అసలైన <span className="font-mono text-xs">BC 1</span> నెంబర్ ఆటోమేటిక్‌గా సేవ్ అవుతుంది.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="font-mono text-xs font-semibold text-[#0f4c81]">Step 03</div>
                <h3 className="text-sm font-semibold text-slate-900">Recheck → Approval → Remittance</h3>
                <p className="text-sm text-slate-600">
                  Recheck లో మిస్సింగ్ ఎంట్రీ వస్తే బ్యాక్‌గ్రౌండ్ ట్యాబ్‌లో పూర్తిచేసి, Recheck 100% అయ్యాక నేరుగా Tax Approval మరియు Bill Collector Remittance కు వెళ్తుంది.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
