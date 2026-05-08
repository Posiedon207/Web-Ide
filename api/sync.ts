import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
let cachedClient: MongoClient | null = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable');
  }
  const client = await MongoClient.connect(uri);
  cachedClient = client;
  return client;
}

export default async function handler(req: any, res: any) {
  try {
    const client = await connectToDatabase();
    const db = client.db('web-ide');
    const workspacesCollection = db.collection('workspaces');
    const filesCollection = db.collection('files');

    if (req.method === 'GET') {
      const workspacesArr = await workspacesCollection.find({}).toArray();
      const filesArr = await filesCollection.find({}).toArray();

      const state = { workspaces: {} as Record<string, any>, files: {} as Record<string, any> };
      
      workspacesArr.forEach(ws => {
        state.workspaces[ws._id.toString()] = { id: ws._id.toString(), name: ws.name, fileIds: [] };
      });
      
      filesArr.forEach(f => {
        state.files[f._id.toString()] = {
          id: f._id.toString(),
          title: f.title,
          content: f.content,
          language_id: f.language_id,
          updatedAt: f.updatedAt
        };
        if (state.workspaces[f.workspace_id]) {
          state.workspaces[f.workspace_id].fileIds.push(f._id.toString());
        }
      });
      
      return res.status(200).json(state);
    } 
    
    if (req.method === 'POST') {
      const { workspaces, files } = req.body;
      
      // Simple sync: Clear and insert
      await workspacesCollection.deleteMany({});
      await filesCollection.deleteMany({});
      
      const wsDocs = Object.values(workspaces).map((ws: any) => ({
        _id: ws.id,
        name: ws.name
      }));
      
      const fileDocs = Object.values(files).map((f: any) => {
        let wsId = 'default';
        for (const w in workspaces) {
          if (workspaces[w].fileIds.includes(f.id)) {
            wsId = workspaces[w].id;
            break;
          }
        }
        return {
          _id: f.id,
          workspace_id: wsId,
          title: f.title,
          content: f.content,
          language_id: f.language_id,
          updatedAt: f.updatedAt
        };
      });

      if (wsDocs.length > 0) await workspacesCollection.insertMany(wsDocs);
      if (fileDocs.length > 0) await filesCollection.insertMany(fileDocs);
      
      return res.status(200).json({ success: true, message: 'Sync successful' });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}
