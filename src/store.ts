import { create } from 'zustand';
import { persist, type StateStorage, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';

// Custom storage for Zustand to use IndexedDB
const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await get(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await set(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name);
  },
};

export interface FileData {
  id: string;
  title: string;
  content: string;
  language_id: string;
  updatedAt: number;
}

export interface WorkspaceData {
  id: string;
  name: string;
  fileIds: string[]; // references to files
}

interface IDEState {
  workspaces: Record<string, WorkspaceData>;
  files: Record<string, FileData>;
  openTabs: string[];
  activeTabId: string | null;
  isSyncing: boolean;

  createFile: (workspaceId: string, title: string, language: string) => string;
  updateFileContent: (fileId: string, content: string) => void;
  renameFile: (fileId: string, title: string) => void;
  deleteFile: (workspaceId: string, fileId: string) => void;
  
  openTab: (fileId: string) => void;
  closeTab: (fileId: string) => void;
  setActiveTab: (fileId: string) => void;

  syncToBackend: () => Promise<void>;
  loadFromBackend: () => Promise<void>;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useIDEStore = create<IDEState>()(
  persist(
    (set, get) => ({
      workspaces: {
        'default': { id: 'default', name: 'My Workspace', fileIds: ['demo'] }
      },
      files: {
        'demo': {
          id: 'demo',
          title: 'Main.java',
          content: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World!");\n    }\n}',
          language_id: 'java',
          updatedAt: Date.now()
        }
      },
      openTabs: ['demo'],
      activeTabId: 'demo',
      isSyncing: false,

      createFile: (workspaceId, title, language) => {
        const newFileId = generateId();
        
        // Generate class name for Java dynamically
        let className = title.split('.')[0] || 'Main';
        className = className.replace(/[^a-zA-Z0-9_$]/g, '');
        if (!/^[a-zA-Z_$]/.test(className)) {
          className = 'Main';
        }

        let defaultContent = '';
        if (language === 'java') {
          defaultContent = `public class ${className} {\n    public static void main(String[] args) {\n        // Your code logic goes here\n        System.out.println("Hello, World!");\n    }\n}`;
        } else if (language === 'cpp') {
          defaultContent = `#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}`;
        } else if (language === 'python') {
          defaultContent = `# Your code logic goes here\nprint("Hello, World!")`;
        } else if (language === 'javascript' || language === 'typescript') {
          defaultContent = `// Your code logic goes here\nconsole.log("Hello, World!");`;
        }

        const newFile: FileData = {
          id: newFileId,
          title,
          content: defaultContent,
          language_id: language,
          updatedAt: Date.now()
        };

        set((state) => {
          const workspace = state.workspaces[workspaceId];
          if (!workspace) return state;

          return {
            files: { ...state.files, [newFileId]: newFile },
            workspaces: {
              ...state.workspaces,
              [workspaceId]: { ...workspace, fileIds: [...workspace.fileIds, newFileId] }
            },
            openTabs: [...state.openTabs, newFileId],
            activeTabId: newFileId
          };
        });

        return newFileId;
      },

      updateFileContent: (fileId, content) => {
        set((state) => {
          const file = state.files[fileId];
          if (!file) return state;
          return {
            files: {
              ...state.files,
              [fileId]: { ...file, content, updatedAt: Date.now() }
            }
          };
        });
      },

      renameFile: (fileId, title) => {
        set((state) => {
          const file = state.files[fileId];
          if (!file) return state;
          return {
            files: {
              ...state.files,
              [fileId]: { ...file, title, updatedAt: Date.now() }
            }
          };
        });
      },

      deleteFile: (workspaceId, fileId) => {
        set((state) => {
          const workspace = state.workspaces[workspaceId];
          if (!workspace) return state;

          const newFiles = { ...state.files };
          delete newFiles[fileId];

          const newOpenTabs = state.openTabs.filter(id => id !== fileId);
          let newActiveTab = state.activeTabId;
          if (newActiveTab === fileId) {
            newActiveTab = newOpenTabs.length > 0 ? newOpenTabs[newOpenTabs.length - 1] : null;
          }

          return {
            files: newFiles,
            workspaces: {
              ...state.workspaces,
              [workspaceId]: {
                ...workspace,
                fileIds: workspace.fileIds.filter(id => id !== fileId)
              }
            },
            openTabs: newOpenTabs,
            activeTabId: newActiveTab
          };
        });
      },

      openTab: (fileId) => {
        set((state) => {
          if (!state.files[fileId]) return state;
          const alreadyOpen = state.openTabs.includes(fileId);
          return {
            openTabs: alreadyOpen ? state.openTabs : [...state.openTabs, fileId],
            activeTabId: fileId
          };
        });
      },

      closeTab: (fileId) => {
        set((state) => {
          const newOpenTabs = state.openTabs.filter(id => id !== fileId);
          let newActiveTab = state.activeTabId;
          if (newActiveTab === fileId) {
            newActiveTab = newOpenTabs.length > 0 ? newOpenTabs[newOpenTabs.length - 1] : null;
          }
          return {
            openTabs: newOpenTabs,
            activeTabId: newActiveTab
          };
        });
      },

      setActiveTab: (fileId) => {
        set({ activeTabId: fileId });
      },

      syncToBackend: async () => {
        set({ isSyncing: true });
        try {
          const state = get();
          await fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ workspaces: state.workspaces, files: state.files })
          });
        } catch (error) {
          console.error('Failed to sync to backend', error);
        } finally {
          set({ isSyncing: false });
        }
      },

      loadFromBackend: async () => {
        set({ isSyncing: true });
        try {
          const response = await fetch('/api/sync');
          const data = await response.json();
          if (data && data.workspaces && data.files) {
            set((state) => {
              // Only load if we got valid data back to prevent clearing out local db accidentally
              if (Object.keys(data.workspaces).length > 0) {
                return {
                  workspaces: data.workspaces,
                  files: data.files,
                  openTabs: [],
                  activeTabId: null
                };
              }
              return state;
            });
          }
        } catch (error) {
          console.error('Failed to load from backend', error);
        } finally {
          set({ isSyncing: false });
        }
      }
    }),
    {
      name: 'java-ide-storage',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);
