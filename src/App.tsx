import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useIDEStore } from './store';
import { CloudUpload, CloudDownload, Folder, FileCode2, Plus, X, AlignLeft, Loader2 } from 'lucide-react';

function App() {
  const { 
    workspaces, files, openTabs, activeTabId, 
    openTab, closeTab, setActiveTab, updateFileContent, createFile, renameFile,
    syncToBackend, loadFromBackend, isSyncing 
  } = useIDEStore();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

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

  return (
    <div className="flex h-screen w-full bg-background text-textMain overflow-hidden font-sans">
      {/* Sidebar */}
      <div className={`glass flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0 opacity-0'} overflow-hidden`}>
        <div className="h-12 flex items-center justify-between px-4 border-b border-border mt-2">
          <span className="font-semibold text-sm tracking-wide flex items-center gap-2">
            <Folder size={16} className="text-primary" /> EXPLORER
          </span>
          <button onClick={handleCreateFile} className="hover:text-white text-textMuted transition-colors">
            <Plus size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {(workspaces?.['default']?.fileIds || []).map(fileId => (
            <div 
              key={fileId}
              onClick={() => openTab(fileId)}
              onDoubleClick={() => startEditing(fileId, files?.[fileId]?.title || '')}
              className={`flex items-center gap-2 px-3 py-1.5 mb-1 rounded cursor-pointer text-sm transition-colors ${activeTabId === fileId ? 'bg-primary/20 text-white' : 'hover:bg-white/5 text-textMuted'}`}
            >
              <FileCode2 size={14} className={activeTabId === fileId ? 'text-primary' : ''} />
              {editingFileId === fileId ? (
                <input 
                  autoFocus
                  className="bg-transparent border-b border-primary outline-none text-white w-full"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={finishEditing}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') finishEditing();
                    if (e.key === 'Escape') setEditingFileId(null);
                  }}
                />
              ) : (
                <span className="truncate select-none">{files?.[fileId]?.title || 'Unknown'}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header & Tabs */}
        <div className="h-12 bg-panel flex items-center justify-between border-b border-border pl-2 pr-4 pt-2">
          <div className="flex items-center h-full">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 mr-2 hover:bg-white/5 rounded text-textMuted hover:text-white transition-colors">
              <AlignLeft size={18} />
            </button>
            <div className="flex items-center h-full gap-1">
              {(openTabs || []).map(tabId => (
                <div 
                  key={tabId}
                  onClick={() => setActiveTab(tabId)}
                  className={`group flex items-center gap-2 px-4 py-2 border-t-2 rounded-t-lg cursor-pointer text-sm transition-all min-w-[120px] max-w-[200px] h-full ${activeTabId === tabId ? 'border-primary bg-background text-white' : 'border-transparent bg-background/50 text-textMuted hover:bg-background/80'}`}
                >
                  <FileCode2 size={14} className={activeTabId === tabId ? 'text-primary' : 'opacity-50'} />
                  <span className="truncate flex-1">{files?.[tabId]?.title || 'Unknown'}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); closeTab(tabId); }}
                    className={`opacity-0 group-hover:opacity-100 hover:text-red-400 p-0.5 rounded transition-all`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSyncing && <Loader2 size={16} className="animate-spin text-primary mr-2" />}
            <button 
              onClick={loadFromBackend}
              disabled={isSyncing}
              className="flex items-center gap-2 px-3 py-1.5 bg-background hover:bg-white/5 text-textMuted rounded-md text-sm font-medium transition-colors border border-border"
            >
              <CloudDownload size={14} /> Load
            </button>
            <button 
              onClick={syncToBackend}
              disabled={isSyncing}
              className="flex items-center gap-2 px-4 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary rounded-md text-sm font-medium transition-colors border border-primary/20"
            >
              <CloudUpload size={14} /> Sync to Cloud
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 relative">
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
                fontFamily: "'Fira Code', 'Inter', monospace",
                padding: { top: 16 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
                formatOnPaste: true,
              }}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-textMuted bg-background">
              <FileCode2 size={48} className="mb-4 opacity-20" />
              <p>Select a file to start coding</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
