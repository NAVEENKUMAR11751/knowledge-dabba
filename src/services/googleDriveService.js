import { STORAGE_KEYS } from '../utils/storage';

const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

// Placeholder: Replace these with your actual Client ID and API Key from Google Cloud Console
//Ideally these should be in a .env file: VITE_GOOGLE_CLIENT_ID, VITE_GOOGLE_API_KEY
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '202491538094-tt6hh5f0nvjingiklqeg850t8n8ldqaq.apps.googleusercontent.com';
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || 'AIzaSyBXtWNEyyvGLMAoSHpNnssc66MjzvMSoCA';

let gapiInited = false;
let gisInited = false;
let tokenClient;

export const googleDriveService = {
    isInitialized: false,

    // Initialize the Google API client
    init: async () => {
        return new Promise((resolve, reject) => {
            const script1 = document.createElement('script');
            script1.src = "https://apis.google.com/js/api.js";
            script1.async = true;
            script1.defer = true;
            script1.onload = () => {
                window.gapi.load('client', async () => {
                    await window.gapi.client.init({
                        apiKey: API_KEY,
                        discoveryDocs: DISCOVERY_DOCS,
                    });

                    // Restore token from storage if available
                    const storedToken = localStorage.getItem(STORAGE_KEYS.DRIVE_TOKEN);
                    if (storedToken) {
                        try {
                            const token = JSON.parse(storedToken);
                            // Optional: Check expiry if you stored 'expires_in' or timestamp
                            window.gapi.client.setToken(token);
                            console.log("[Drive] Restored session from storage");
                        } catch (e) {
                            console.error("[Drive] Failed to restore token", e);
                            localStorage.removeItem(STORAGE_KEYS.DRIVE_TOKEN);
                        }
                    }

                    gapiInited = true;
                    if (gisInited) resolve(true);
                });
            };
            script1.onerror = reject;
            document.body.appendChild(script1);

            const script2 = document.createElement('script');
            script2.src = "https://accounts.google.com/gsi/client";
            script2.async = true;
            script2.defer = true;
            script2.onload = () => {
                tokenClient = window.google.accounts.oauth2.initTokenClient({
                    client_id: CLIENT_ID,
                    scope: SCOPES,
                    callback: '', // defined at request time
                });
                gisInited = true;
                if (gapiInited) resolve(true);
            };
            script2.onerror = reject;
            document.body.appendChild(script2);
        });
    },

    signIn: () => {
        return new Promise((resolve, reject) => {
            if (!tokenClient) return reject("Google Identity Services not initialized");

            tokenClient.callback = async (resp) => {
                if (resp.error !== undefined) {
                    reject(resp);
                }
                // Save token to persistence
                localStorage.setItem(STORAGE_KEYS.DRIVE_TOKEN, JSON.stringify(resp));
                resolve(resp);
            };

            if (window.gapi.client.getToken() === null) {
                // Prompt the user to select a Google Account and ask for consent to share their data
                // when establishing a new session.
                tokenClient.requestAccessToken({ prompt: 'consent' });
            } else {
                // Skip display of account chooser and consent dialog for an existing session.
                tokenClient.requestAccessToken({ prompt: '' });
            }
        });
    },

    signOut: () => {
        const token = window.gapi.client.getToken();
        if (token !== null) {
            window.google.accounts.oauth2.revoke(token.access_token);
            window.gapi.client.setToken('');
            localStorage.removeItem(STORAGE_KEYS.DRIVE_TOKEN);
        }
    },

    // Get or Create "MyStudyOS" folder
    getAppFolderId: async () => {
        try {
            const response = await window.gapi.client.drive.files.list({
                q: "mimeType = 'application/vnd.google-apps.folder' and name = 'MyStudyOS' and trashed = false",
                fields: 'files(id, name)',
            });
            const files = response.result.files;
            if (files && files.length > 0) {
                return files[0].id;
            } else {
                // Create folder
                const folderMetadata = {
                    'name': 'MyStudyOS',
                    'mimeType': 'application/vnd.google-apps.folder'
                };
                const folder = await window.gapi.client.drive.files.create({
                    resource: folderMetadata,
                    fields: 'id'
                });
                return folder.result.id;
            }
        } catch (err) {
            console.error("Error getting app folder", err);
            throw err;
        }
    },

    // Find a file by name in the App Folder
    findFile: async (filename, folderId) => {
        try {
            const response = await window.gapi.client.drive.files.list({
                q: `name = '${filename}' and '${folderId}' in parents and trashed = false`,
                fields: 'files(id, name)',
            });
            const files = response.result.files;
            return files.length > 0 ? files[0] : null;
        } catch (err) {
            console.error(`Error finding file ${filename}`, err);
            return null;
        }
    },

    // Save JSON data (create or update)
    saveJsonData: async (filename, data, parentId = null) => {
        try {
            const targetFolderId = parentId || await googleDriveService.getAppFolderId();
            const existingFile = await googleDriveService.findFile(filename, targetFolderId);

            const fileContent = JSON.stringify(data);
            const file = new Blob([fileContent], { type: 'application/json' });
            const metadata = {
                name: filename,
                mimeType: 'application/json',
                parents: existingFile ? [] : [targetFolderId] // Only set parent if creating new
            };

            const accessToken = window.gapi.client.getToken().access_token;

            const form = new FormData();
            form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
            form.append('file', file);

            let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
            let method = 'POST';

            if (existingFile) {
                url = `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=multipart`;
                method = 'PATCH';
            }

            const response = await fetch(url, {
                method: method,
                headers: new Headers({ 'Authorization': 'Bearer ' + accessToken }),
                body: form
            });

            return await response.json();

        } catch (err) {
            console.error(`Error saving ${filename}`, err);
            throw err;
        }
    },

    // Load JSON data
    loadJsonData: async (filename, parentId = null) => {
        try {
            const targetFolderId = parentId || await googleDriveService.getAppFolderId();
            const existingFile = await googleDriveService.findFile(filename, targetFolderId);

            if (!existingFile) return null;

            const response = await window.gapi.client.drive.files.get({
                fileId: existingFile.id,
                alt: 'media'
            });

            return response.result;
        } catch (err) {
            console.error(`Error loading ${filename}`, err);
            return null;
        }
    },
    // --- File System Operations ---

    // Find or Create a folder by name inside a parent
    ensureFolder: async (name, parentId) => {
        try {
            const existing = await googleDriveService.findFile(name, parentId);
            if (existing) return existing.id;

            const fileMetadata = {
                'name': name,
                'mimeType': 'application/vnd.google-apps.folder',
                'parents': [parentId]
            };
            const response = await window.gapi.client.drive.files.create({
                resource: fileMetadata,
                fields: 'id'
            });
            return response.result.id;
        } catch (err) {
            console.error(`Error ensuring folder ${name}`, err);
            throw err;
        }
    },

    createFile: async (name, parentId, content, mimeType = 'text/plain') => {
        try {
            // Step 1: Create Metadata (Empty File) using GAPI
            const fileMetadata = {
                'name': name,
                'mimeType': mimeType,
                'parents': [parentId]
            };
            const createResponse = await window.gapi.client.drive.files.create({
                resource: fileMetadata,
                fields: 'id'
            });
            const fileId = createResponse.result.id;

            // Step 2: Upload Content using Fetch (more reliable for raw body)
            if (content !== undefined) {
                await googleDriveService.updateFile(fileId, content, mimeType);
            }

            return fileId;
        } catch (err) {
            console.error("Error creating file", err);
            throw err;
        }
    },

    updateFile: async (fileId, content, mimeType = 'text/plain') => {
        console.log(`[Drive] Updating file ${fileId} with ${content.length} chars`);
        try {
            // Use gapi.client.request for better auth handling
            const request = window.gapi.client.request({
                'path': '/upload/drive/v3/files/' + fileId,
                'method': 'PATCH',
                'params': { 'uploadType': 'media' },
                'headers': {
                    'Content-Type': mimeType
                },
                'body': content
            });

            const response = await request;
            console.log("[Drive] Update success", response);
            return response.result;
        } catch (err) {
            console.error("[Drive] Error updating file", err);
            throw err;
        }
    },


    // --- Advanced Hierarchy Operations ---

    // Ensure a full path of folders exists. Returns the ID of the final folder.
    // e.g. pathArray = ["Knowledge Dabba", "timetable", "daily"]
    ensurePath: async (pathArray) => {
        try {
            let parentId = 'root';
            // If the first item is "Knowledge Dabba", check if it exists in root, else create
            // Actually, we generally search in 'root' or 'appDataFolder' if restricted. 
            // Since we use drive.file scope, we search in the user's drive root (or accessible files).

            for (const folderName of pathArray) {
                // Find folderName inside parentId
                const existing = await googleDriveService.findFile(folderName, parentId);
                if (existing) {
                    parentId = existing.id;
                } else {
                    // Create it
                    const fileMetadata = {
                        'name': folderName,
                        'mimeType': 'application/vnd.google-apps.folder',
                        'parents': [parentId === 'root' ? undefined : parentId].filter(Boolean)
                    };
                    // For root level, if we want to ensure it's not just "anywhere" but in root? 
                    // drive.file scope makes "root" ambiguous (it's files we created).
                    // We just create it.

                    const response = await window.gapi.client.drive.files.create({
                        resource: fileMetadata,
                        fields: 'id'
                    });
                    parentId = response.result.id;
                }
            }
            return parentId;
        } catch (err) {
            console.error("Error ensuring path", pathArray, err);
            throw err;
        }
    },

    // List all files/folders in a folder
    listChildren: async (folderId) => {
        try {
            const response = await window.gapi.client.drive.files.list({
                q: `'${folderId}' in parents and trashed = false`,
                fields: 'files(id, name, mimeType, modifiedTime)',
                pageSize: 1000
            });
            return response.result.files;
        } catch (err) {
            console.error(`Error listing children of ${folderId}`, err);
            return [];
        }
    },

    // Download file content (JSON or Text)
    getFileContent: async (fileId) => {
        try {
            const response = await window.gapi.client.drive.files.get({
                fileId: fileId,
                alt: 'media'
            });
            return response.result; // This is the content object/text
        } catch (err) {
            console.error(`Error getting content for ${fileId}`, err);
            return null;
        }
    },

    deleteFile: async (fileId) => {
        try {
            await window.gapi.client.drive.files.delete({
                'fileId': fileId
            });
            return true;
        } catch (err) {
            console.error("Error deleting file", err);
            return false;
        }
    }
};
