import { createContext, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../utils/storage';
import { googleDriveService } from '../services/googleDriveService';

// Create Context
const AppContext = createContext();

// Simple ID generator
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

export const AppProvider = ({ children }) => {
    // --- Google Drive State ---
    const [isDriveConnected, setIsDriveConnected] = useState(false);
    const [userProfile, setUserProfile] = useState(null);

    // --- Auth State ---
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return localStorage.getItem('auth_token') === 'valid';
    });

    // --- Data State (Starts Empty - Zero Data Policy) ---
    const [knowledgeData, setKnowledgeData] = useState([]);
    const [timetableData, setTimetableData] = useState([]);
    const [routineData, setRoutineData] = useState([]);
    const [revisionData, setRevisionData] = useState([]);
    const [reportsData, setReportsData] = useState([]);
    const [weeklySchedule, setWeeklySchedule] = useState([]);
    const [weeklyTimeLabels, setWeeklyTimeLabels] = useState({});
    const [weeklyRows, setWeeklyRows] = useState(() => {
        // Default rows (6am to 11pm) for a fresh start
        return Array.from({ length: 18 }, (_, i) => ({ id: (i + 6).toString(), label: '' }));
    });

    // --- Hydration State ---
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    // --- Drive Structure State ---
    const [driveRoots, setDriveRoots] = useState({
        root: null,
        knowledge: null,
        timetable: null,
        revision: null,
        reports: null
    });

    // --- Theme State ---
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

    const toggleTheme = () => {
        setTheme(prev => {
            const newTheme = prev === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', newTheme);
            return newTheme;
        });
    };

    // --- Auth Actions ---
    const login = (username, password) => {
        // Strict Admin Credentials
        if (username === 'admin' && password === 'admin') {
            setIsAuthenticated(true);
            localStorage.setItem('auth_token', 'valid');
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('auth_token');
        setIsDriveConnected(false);
        setIsDataLoaded(false); // Reset loaded flag
        setKnowledgeData([]);
        setTimetableData([]);
        setRoutineData([]);
        setRevisionData([]);
        setReportsData([]);
        googleDriveService.signOut();
    };

    // Initialize Google Drive Client
    useEffect(() => {
        const initDrive = async () => {
            try {
                await googleDriveService.init();
                const gapi = window.gapi;
                if (gapi && gapi.client.getToken() !== null) {
                    setIsDriveConnected(true);
                    // Auto-sync if token exists
                    syncAllDataFromDrive();
                }
            } catch (error) {
                console.error("Failed to initialize Google Drive:", error);
            }
        };
        initDrive();
    }, []);

    const handleConnectDrive = async () => {
        try {
            await googleDriveService.signIn();
            setIsDriveConnected(true);
            await syncAllDataFromDrive(); // Initial sync
        } catch (error) {
            console.error("Sign in failed", error);
        }
    };

    const handleDisconnectDrive = () => {
        googleDriveService.signOut();
        setIsDriveConnected(false);
        setIsDataLoaded(false);
        setUserProfile(null);
    };

    // --- Knowledge Sync Logic ---
    const getDriveParentId = async (localParentId) => {
        // If no local parent, use the Knowledge Root, not the App Root
        if (!localParentId) {
            if (driveRoots.knowledge) return driveRoots.knowledge;
            // Fallback if not initialized yet
            return await googleDriveService.ensurePath(['Knowledge Dabba', 'knowledge']);
        }

        // Find the local folder item
        const parentItem = knowledgeData.find(i => i.id === localParentId);
        if (parentItem && parentItem.driveId) {
            return parentItem.driveId;
        }

        // Fallback
        return await googleDriveService.ensurePath(['Knowledge Dabba', 'knowledge']);
    };

    const syncKnowledgeItemToDrive = async (item) => {
        if (!isDriveConnected) return item;
        if (item.driveId) return item; // Already synced

        try {
            const parentDriveId = await getDriveParentId(item.parentId);

            let newDriveId;
            if (item.type === 'folder') {
                newDriveId = await googleDriveService.ensureFolder(item.name, parentDriveId);
            } else {
                newDriveId = await googleDriveService.createFile(item.name, parentDriveId, item.content || '');
            }
            return { ...item, driveId: newDriveId };
        } catch (error) {
            console.error("Error syncing item to drive:", item.name, error);
            return item;
        }
    };

    const syncAllKnowledge = async () => {
        if (!isDriveConnected) return;

        // We need to sync folders first to ensure parents exist
        // Naive approach: Process folders, then files. 
        // Better: Toplogical sort. 
        // Simple V1: Root items first.

        let updatedData = [...knowledgeData];
        let changed = false;

        // 1. Sync Folders (Root first) - Multiple passes to handle nesting
        for (let i = 0; i < 3; i++) { // 3 passes should cover most depth
            for (let idx = 0; idx < updatedData.length; idx++) {
                const item = updatedData[idx];
                if (item.type === 'folder' && !item.driveId) {
                    // Check if parent (if any) is ready
                    if (!item.parentId || updatedData.find(p => p.id === item.parentId)?.driveId) {
                        const syncedItem = await syncKnowledgeItemToDrive(item);
                        if (syncedItem.driveId) {
                            updatedData[idx] = syncedItem;
                            changed = true;
                        }
                    }
                }
            }
        }

        // 2. Sync Files
        for (let idx = 0; idx < updatedData.length; idx++) {
            const item = updatedData[idx];
            if (item.type === 'file' && !item.driveId) {
                const syncedItem = await syncKnowledgeItemToDrive(item);
                if (syncedItem.driveId) {
                    updatedData[idx] = syncedItem;
                    changed = true;
                }
            }
        }

        if (changed) {
            setKnowledgeData(updatedData);
        }
    };

    // --- Sync Helper ---
    const syncAllDataFromDrive = async () => {
        try {
            // 1. Initialize Structure
            const rootId = await googleDriveService.ensurePath(['Knowledge Dabba']);
            const knowledgeId = await googleDriveService.ensurePath(['Knowledge Dabba', 'knowledge']);
            const timetableId = await googleDriveService.ensurePath(['Knowledge Dabba', 'timetable']);
            const revisionId = await googleDriveService.ensurePath(['Knowledge Dabba', 'revision']);
            const reportsId = await googleDriveService.ensurePath(['Knowledge Dabba', 'reports']);

            setDriveRoots({
                root: rootId,
                knowledge: knowledgeId,
                timetable: timetableId,
                revision: revisionId,
                reports: reportsId
            });

            // 2. Hydrate Knowledge
            console.log("Hydrating Knowledge data...");
            await hydrateKnowledge(knowledgeId);

            // 3. Hydrate Timetable (Simple JSON load)
            console.log("Hydrating Timetable data...");
            const loadedTimetable = await googleDriveService.loadJsonData(STORAGE_KEYS.TIMETABLE, timetableId);
            if (loadedTimetable) {
                setTimetableData(loadedTimetable);
                console.log("Timetable data loaded:", loadedTimetable);
            } else {
                console.log("No Timetable data found on Drive.");
            }

            // 4. Hydrate Routine (Simple JSON load)
            console.log("Hydrating Routine data...");
            const loadedRoutine = await googleDriveService.loadJsonData('mystudyos_routine', timetableId);
            if (loadedRoutine) {
                setRoutineData(loadedRoutine);
                console.log("Routine data loaded:", loadedRoutine);
            } else {
                console.log("No Routine data found on Drive.");
            }

            // 4.5. Hydrate Revision (FIXED)
            console.log("Hydrating Revision data...");
            const loadedRevision = await googleDriveService.loadJsonData(STORAGE_KEYS.REVISION, revisionId);
            if (loadedRevision) {
                setRevisionData(loadedRevision);
                console.log("Revision data loaded:", loadedRevision);
            } else {
                console.log("No Revision data found on Drive.");
            }

            // 5. Hydrate Weekly Schedule
            console.log("Hydrating Weekly Schedule data...");
            const loadedWeekly = await googleDriveService.loadJsonData('mystudyos_weekly_schedule', timetableId);
            if (loadedWeekly) setWeeklySchedule(loadedWeekly);

            const loadedTimeLabels = await googleDriveService.loadJsonData('weekly_time_labels', timetableId);
            if (loadedTimeLabels) setWeeklyTimeLabels(loadedTimeLabels);

            const loadedRows = await googleDriveService.loadJsonData('weekly_rows_struct', timetableId);
            if (loadedRows) setWeeklyRows(loadedRows);
            if (loadedWeekly) {
                setWeeklySchedule(loadedWeekly);
            } else {
                console.log("No Weekly Schedule data found on Drive.");
            }

            // Mark hydration as complete to enable auto-save
            setIsDataLoaded(true);
            console.log("Hydration Complete. Auto-save enabled.");

        } catch (error) {
            console.error("Error syncing from drive:", error);
        }
    };

    // --- Recursive Hydration Helper ---
    const buildKnowledgeTree = async (folderId, parentId = null) => {
        const children = await googleDriveService.listChildren(folderId);
        if (!children) return [];

        const nodes = [];
        for (const file of children) {
            const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
            const node = {
                id: file.id, // Use Drive ID as internal ID to simplify mapping
                name: file.name,
                type: isFolder ? 'folder' : 'file',
                parentId: parentId,
                driveId: file.id,
                children: [], // Only for folders
                content: '' // Only for files (fetch on demand later)
            };

            if (isFolder) {
                // Recursive call for subfolders
                node.children = await buildKnowledgeTree(file.id, file.id);
            }

            nodes.push(node);
        }
        return nodes;
    };

    // Flatten tree for flat-state management (if needed) or keep tree
    // Current App uses flat list with parentId
    const flattenTree = (nodes) => {
        let flat = [];
        for (const node of nodes) {
            const { children, ...item } = node;
            flat.push(item);
            if (children && children.length > 0) {
                flat = flat.concat(flattenTree(children));
            }
        }
        return flat;
    };

    const hydrateKnowledge = async (knowledgeFolderId) => {
        console.log("Hydrating Knowledge from Folder:", knowledgeFolderId);
        try {
            // 1. Recursive fetch from Drive
            const tree = await buildKnowledgeTree(knowledgeFolderId, null); // Determine if root parentId should be null or knowledgeFolderId

            // 2. Flatten for our current 'knowledgeData' structure
            // Our structure: [{id, name, type, parentId, content...}]
            // Note: The 'parentId' in our recursive build is set to the folder's driveId.
            // For top level items, parentId is null (as passed above).

            const flatData = flattenTree(tree);
            console.log("Hydrated Data:", flatData);

            setKnowledgeData(flatData);
        } catch (e) {
            console.error("Failed to hydrate knowledge", e);
        }
    };

    // --- Persistence Effects ---
    useEffect(() => {
        // [MODIFIED] We no longer save Knowledge as a single JSON blob to Drive
        // Instead, we rely on granular updates or a sync function
    }, [knowledgeData]);

    useEffect(() => {
        // saveData(STORAGE_KEYS.TIMETABLE, timetableData); // Local storage handled by StorageUtils
        if (isDriveConnected && driveRoots.timetable && isDataLoaded) googleDriveService.saveJsonData(STORAGE_KEYS.TIMETABLE, timetableData, driveRoots.timetable);
    }, [timetableData, isDriveConnected, driveRoots.timetable, isDataLoaded]);

    useEffect(() => {
        // saveData(STORAGE_KEYS.REVISION, revisionData); // Local storage handled by StorageUtils
        if (isDriveConnected && driveRoots.revision && isDataLoaded) googleDriveService.saveJsonData(STORAGE_KEYS.REVISION, revisionData, driveRoots.revision);
    }, [revisionData, isDriveConnected, driveRoots.revision, isDataLoaded]);

    useEffect(() => {
        // saveData('mystudyos_routine', routineData); // Local storage handled by StorageUtils
        if (isDriveConnected && driveRoots.timetable && isDataLoaded) googleDriveService.saveJsonData('mystudyos_routine', routineData, driveRoots.timetable);
    }, [routineData, isDriveConnected, driveRoots.timetable, isDataLoaded]);

    useEffect(() => {
        if (isDriveConnected && driveRoots.timetable && isDataLoaded) googleDriveService.saveJsonData('weekly_time_labels', weeklyTimeLabels, driveRoots.timetable);
    }, [weeklyTimeLabels, isDriveConnected, driveRoots.timetable, isDataLoaded]);

    useEffect(() => {
        if (isDriveConnected && driveRoots.timetable && isDataLoaded) googleDriveService.saveJsonData('weekly_rows_struct', weeklyRows, driveRoots.timetable);
    }, [weeklyRows, isDriveConnected, driveRoots.timetable, isDataLoaded]);

    // --- Actions: Routine ---
    const updateRoutineItem = (id, field, value) => {
        setRoutineData(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const addRoutineItem = () => {
        const newId = generateId();
        setRoutineData(prev => [...prev, { id: newId, time: '00:00 - 00:00', type: 'Study', activity: 'New Activity' }]);
    };

    const deleteRoutineItem = (id) => {
        setRoutineData(prev => prev.filter(item => item.id !== id));
    };

    // --- Actions: Knowledge ---
    const addFolder = async (name, parentId = null) => {
        const newFolder = { id: generateId(), name, type: 'folder', parentId, children: [] };

        // Optimistic UI Update
        setKnowledgeData(prev => [...prev, newFolder]);

        if (isDriveConnected) {
            // We need to re-fetch the parent ID logic or just trigger a sync
            // For immediate feedback, let's try to sync just this item
            // But we need the 'knowledgeData' state to be updated first or pass context.
            // Simplest: Trigger full sync (debounced) or just handle it here:

            try {
                const parentDriveId = await getDriveParentId(parentId);
                const driveId = await googleDriveService.ensureFolder(name, parentDriveId);

                // Update with driveId
                setKnowledgeData(prev => prev.map(i => i.id === newFolder.id ? { ...i, driveId } : i));
            } catch (e) {
                console.error("Failed to crate folder in drive", e);
            }
        }
    };

    const addFile = async (name, parentId = null) => {
        // Basic file structure
        const newFile = { id: generateId(), name, type: 'file', parentId, content: '' };
        setKnowledgeData(prev => [...prev, newFile]);

        if (isDriveConnected) {
            try {
                const parentDriveId = await getDriveParentId(parentId);
                const driveId = await googleDriveService.createFile(name, parentDriveId, '');

                setKnowledgeData(prev => prev.map(i => i.id === newFile.id ? { ...i, driveId } : i));
            } catch (e) {
                console.error("Failed to create file in drive", e);
            }
        }
    };

    const updateFileContent = async (id, content) => {
        setKnowledgeData(prev => prev.map(item => item.id === id ? { ...item, content } : item));

        if (isDriveConnected) {
            // Find item
            const item = knowledgeData.find(i => i.id === id);
            if (item && item.driveId) {
                // Debounce this ideally, but for now direct call
                googleDriveService.updateFile(item.driveId, content).catch(e => console.error(e));
            }
        }
    };

    const deleteItem = async (id) => {
        // If folder, need to delete children too (if flat structure)
        const itemToDelete = knowledgeData.find(i => i.id === id);

        setKnowledgeData(prev => prev.filter(item => item.id !== id && item.parentId !== id));

        if (isDriveConnected && itemToDelete && itemToDelete.driveId) {
            googleDriveService.deleteFile(itemToDelete.driveId).catch(e => console.error(e));
        }
    };

    const renameItem = (id, newName) => {
        setKnowledgeData(prev => prev.map(item => item.id === id ? { ...item, name: newName } : item));
    };

    // --- Actions: Timetable ---
    const addTask = (task) => {
        setTimetableData(prev => [...prev, { ...task, id: generateId(), completed: false }]);
    };

    const updateTask = (id, updates) => {
        setTimetableData(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const toggleTask = (id) => {
        setTimetableData(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTask = (id) => {
        setTimetableData(prev => prev.filter(t => t.id !== id));
    };

    // --- Actions: Revision ---
    const addRevisionTopic = (subject, topic) => {
        const newTopic = {
            id: generateId(),
            subject,
            topic,
            startDate: new Date().toISOString().split('T')[0],
            history: { d1: false, d2: false, d4: false, d7: false, d15: false },
            confidence: 0,
        };
        setRevisionData(prev => [...prev, newTopic]);
    };

    const updateRevisionStatus = (id, stage, status) => {
        setRevisionData(prev => prev.map(topic =>
            topic.id === id
                ? { ...topic, history: { ...topic.history, [stage]: status } }
                : topic
        ));
    };

    const updateConfidence = (id, rating) => {
        setRevisionData(prev => prev.map(topic =>
            topic.id === id ? { ...topic, confidence: rating } : topic
        ));
    };

    const updateRevisionTopic = (id, field, value) => {
        setRevisionData(prev => prev.map(topic =>
            topic.id === id ? { ...topic, [field]: value } : topic
        ));
    };

    const deleteRevisionTopic = (id) => {
        setRevisionData(prev => prev.filter(topic => topic.id !== id));
    };

    // --- Actions: Weekly Schedule (Dynamic Table) ---

    // Sync Weekly Schedule
    useEffect(() => {
        if (isDriveConnected && driveRoots.timetable && isDataLoaded) googleDriveService.saveJsonData('mystudyos_weekly_schedule', weeklySchedule, driveRoots.timetable);
    }, [weeklySchedule, isDriveConnected, driveRoots.timetable, isDataLoaded]);

    const updateWeeklySchedule = (day, hour, activity, type = 'Study') => {
        setWeeklySchedule(prev => {
            // Remove existing entry for this slot
            const filtered = prev.filter(item => !(item.day === day && item.hour === hour));
            if (!activity.trim()) return filtered; // If empty, just delete
            return [...filtered, { day, hour, activity, type }];
        });
    };

    const updateTimeLabel = (hour, label) => {
        setWeeklyTimeLabels(prev => ({ ...prev, [hour]: label }));
    };

    const addWeeklyRow = () => {
        setWeeklyRows(prev => [...prev, { id: generateId(), label: '' }]);
    };

    const deleteWeeklyRow = (rowId) => {
        setWeeklyRows(prev => prev.filter(r => r.id !== rowId));
        // Optional: Clean up schedule items for this row?
        // For now, keeping them is safer (they just won't show)
    };

    return (
        <AppContext.Provider value={{
            knowledgeData, addFolder, addFile, updateFileContent, deleteItem, renameItem,
            timetableData, addTask, toggleTask, deleteTask,
            revisionData, addRevisionTopic, updateRevisionStatus, updateConfidence, updateRevisionTopic, deleteRevisionTopic,
            routineData, updateRoutineItem, addRoutineItem, deleteRoutineItem,
            weeklySchedule, updateWeeklySchedule, weeklyTimeLabels, updateTimeLabel,
            weeklyRows, addWeeklyRow, deleteWeeklyRow,
            updateTask,
            theme, toggleTheme,
            isDriveConnected, handleConnectDrive, handleDisconnectDrive, userProfile,
            isAuthenticated, login, logout
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
