import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useIDEStore } from './store';
import { CloudUpload, CloudDownload, Folder, FileCode2, Plus, X, AlignLeft, Loader2, ArrowLeft, Terminal, Zap, Shield } from 'lucide-react';
import Landing from './Landing';
import './landing.css';

// ─── Premium IDE View ────────────────────────────────────────────────────────
function IDEView({ onBack }: { onBack: () => void }) {
  const { 
    workspaces, files, openTabs, activeTabId, 
    openTab, closeTab, setActiveTab, updateFileContent, createFile, renameFile,
    syncToBackend, loadFromBackend, isSyncing 
  } = useIDEStore();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Lock scroll for IDE & animate mount
  useEffect(() => {
    document.body.classList.add('ide-active');
    requestAnimationFrame(() => setMounted(true));
    return () => document.body.classList.remove('ide-active');
  }, []);

  const activeFile = activeTabId ? files[activeTabId] : null;

  const startEditing = (fileId: string, currentTitle: string) => {
    setEditingFileId(fileId);
    setEditTitle(currentTitle);
  };

  const finishEditing = () => {
    if (editingFileId && editTitle.trim()) {
      renameFile(editingFileId, editTitle.trim());
    }
    setEditingFileId(null);
  };

  const handleCreateFile = () => {
    createFile('default', `NewFile${Math.floor(Math.random() * 100)}.java`, 'java');
  };

  const handleSync = async () => {
    await syncToBackend();
    setSyncFeedback('Synced!');
    setTimeout(() => setSyncFeedback(null), 2000);
  };

  const handleLoad = async () => {
    await loadFromBackend();
    setSyncFeedback('Loaded!');
    setTimeout(() => setSyncFeedback(null), 2000);
  };

  return (
    <div className={`ide-root ${mounted ? 'ide-mounted' : ''}`}>
      {/* ─── Sidebar ──────────────────────────────────────────────── */}
      <aside className={`ide-sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {/* Logo / Back */}
        <div className="sidebar-header">
          <button onClick={onBack} className="sidebar-back-btn" title="Back to Home">
            <ArrowLeft size={14} />
          </button>
          <div className="sidebar-logo">
            <span className="sidebar-logo-icon">⌘</span>
            <span className="sidebar-logo-text">CodeForge</span>
          </div>
        </div>

        {/* Explorer */}
        <div className="sidebar-section-label">
          <Folder size={12} />
          <span>EXPLORER</span>
          <button onClick={handleCreateFile} className="sidebar-add-btn" title="New File">
            <Plus size={14} />
          </button>
        </div>

        <div className="sidebar-files">
          {(workspaces?.['default']?.fileIds || []).map(fileId => (
            <div 
              key={fileId}
              onClick={() => openTab(fileId)}
              onDoubleClick={() => startEditing(fileId, files?.[fileId]?.title || '')}
              className={`sidebar-file ${activeTabId === fileId ? 'sidebar-file-active' : ''}`}
            >
              <FileCode2 size={14} className="sidebar-file-icon" />
              {editingFileId === fileId ? (
                <input 
                  autoFocus
                  className="sidebar-rename-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={finishEditing}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') finishEditing();
                    if (e.key === 'Escape') setEditingFileId(null);
                  }}
                />
              ) : (
                <span className="sidebar-file-name">{files?.[fileId]?.title || 'Unknown'}</span>
              )}
            </div>
          ))}
        </div>

        {/* Sidebar Footer Stats */}
        <div className="sidebar-footer">
          <div className="sidebar-stat">
            <Terminal size={12} />
            <span>Java · DSA</span>
          </div>
          <div className="sidebar-stat">
            <Zap size={12} />
            <span>Monaco</span>
          </div>
          <div className="sidebar-stat">
            <Shield size={12} />
            <span>Offline</span>
          </div>
        </div>
      </aside>

      {/* ─── Main Editor Panel ────────────────────────────────────── */}
      <main className="ide-main">
        {/* Tab Bar */}
        <div className="ide-tabbar">
          <div className="tabbar-left">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="tabbar-toggle" title="Toggle Sidebar">
              <AlignLeft size={16} />
            </button>
            <div className="tabbar-tabs">
              {(openTabs || []).map(tabId => (
                <div 
                  key={tabId}
                  onClick={() => setActiveTab(tabId)}
                  className={`tab-item ${activeTabId === tabId ? 'tab-active' : ''}`}
                >
                  <FileCode2 size={13} className="tab-icon" />
                  <span className="tab-name">{files?.[tabId]?.title || 'Unknown'}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); closeTab(tabId); }}
                    className="tab-close"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="tabbar-right">
            {syncFeedback && (
              <span className="sync-feedback">{syncFeedback}</span>
            )}
            {isSyncing && <Loader2 size={14} className="sync-spinner" />}
            <button onClick={handleLoad} disabled={isSyncing} className="tabbar-btn tabbar-btn-secondary">
              <CloudDownload size={13} /> <span>Load</span>
            </button>
            <button onClick={handleSync} disabled={isSyncing} className="tabbar-btn tabbar-btn-primary">
              <CloudUpload size={13} /> <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="ide-editor-area">
          {activeFile ? (
            <Editor
              height="100%"
              language={activeFile.language_id}
              theme="vs-dark"
              value={activeFile.content}
              onChange={(val) => updateFileContent(activeFile.id, val || '')}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                padding: { top: 16, bottom: 16 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
                formatOnPaste: true,
                renderLineHighlight: 'gutter',
                lineHeight: 22,
                letterSpacing: 0.3,
              }}
            />
          ) : (
            <div className="ide-empty-state">
              <div className="empty-icon-wrapper">
                <FileCode2 size={56} className="empty-icon" />
              </div>
              <h3 className="empty-title">No File Open</h3>
              <p className="empty-subtitle">Select a file from the explorer or create a new one</p>
              <button onClick={handleCreateFile} className="empty-cta">
                <Plus size={16} /> New File
              </button>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="ide-statusbar">
          <div className="statusbar-left">
            <span className="statusbar-item statusbar-branch">⌘ CodeForge</span>
            <span className="statusbar-item">{activeFile ? activeFile.language_id.toUpperCase() : '—'}</span>
          </div>
          <div className="statusbar-right">
            <span className="statusbar-item">{activeFile ? `${activeFile.content.split('\n').length} lines` : ''}</span>
            <span className="statusbar-dot" />
            <span className="statusbar-item">UTF-8</span>
            <span className="statusbar-dot" />
            <span className="statusbar-item statusbar-status">
              {isSyncing ? '● Syncing' : '● Ready'}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// APP ROOT — Routes between Landing and IDE
// ═══════════════════════════════════════════════════════════════════════════════
function App() {
  const [showIDE, setShowIDE] = useState(false);

  if (showIDE) {
    return <IDEView onBack={() => setShowIDE(false)} />;
  }

  return <Landing onEnter={() => setShowIDE(true)} />;
}

export default App;
