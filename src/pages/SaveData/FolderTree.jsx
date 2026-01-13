import React, { useState } from 'react';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';
import { Folder, FileText, ChevronRight, ChevronDown, Plus, Trash2, Edit2, FolderPlus, FilePlus } from 'lucide-react';

const FolderItem = ({ item, level, onSelect, selectedId, expandedFolders, toggleExpand, onAddFolder, onAddFile, onDelete, onRename }) => {
    const isExpanded = expandedFolders.has(item.id);
    const isSelected = selectedId === item.id;
    const paddingLeft = `${level * 1.5}rem`;

    return (
        <div>
            <div
                className={`folder-item ${isSelected ? 'selected' : ''}`}
                style={{ paddingLeft, display: 'flex', alignItems: 'center', paddingRight: '0.5rem', cursor: 'pointer', paddingBottom: '0.25rem', paddingTop: '0.25rem' }}
                onClick={() => onSelect(item)}
            >
                <span
                    onClick={(e) => { e.stopPropagation(); toggleExpand(item.id); }}
                    style={{ marginRight: '0.25rem', display: 'flex', alignItems: 'center', width: '1rem' }}
                >
                    {item.type === 'folder' && (isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
                </span>

                {item.type === 'folder' ? <Folder size={16} color="#3b82f6" style={{ marginRight: '0.5rem' }} /> : <FileText size={16} color="#64748b" style={{ marginRight: '0.5rem' }} />}

                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>

                <div className="actions" style={{ display: 'none', gap: '0.25rem' }}>
                    {item.type === 'folder' && (
                        <>
                            <button onClick={(e) => { e.stopPropagation(); onAddFolder(item.id); }} title="New Folder"><FolderPlus size={14} /></button>
                            <button onClick={(e) => { e.stopPropagation(); onAddFile(item.id); }} title="New File"><FilePlus size={14} /></button>
                        </>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); onRename(item); }} title="Rename"><Edit2 size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} title="Delete" style={{ color: 'var(--danger-color)' }}><Trash2 size={14} /></button>
                </div>
            </div>

            {item.type === 'folder' && isExpanded && item.children && (
                <div>
                    {item.children.map(child => (
                        <FolderItem
                            key={child.id}
                            item={child}
                            level={level + 1}
                            onSelect={onSelect}
                            selectedId={selectedId}
                            expandedFolders={expandedFolders}
                            toggleExpand={toggleExpand}
                            onAddFolder={onAddFolder}
                            onAddFile={onAddFile}
                            onDelete={onDelete}
                            onRename={onRename}
                        />
                    ))}
                    {item.children.length === 0 && (
                        <div style={{ paddingLeft: `${(level + 1) * 1.5}rem`, fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', paddingTop: '0.25rem', paddingBottom: '0.25rem' }}>Empty</div>
                    )}
                </div>
            )}
        </div>
    );
};

// Helper to build tree from flat list
const buildTree = (items) => {
    const map = {};
    const tree = [];
    const roots = [];

    items.forEach(item => {
        map[item.id] = { ...item, children: [] };
    });

    items.forEach(item => {
        if (item.parentId && map[item.parentId]) {
            map[item.parentId].children.push(map[item.id]);
        } else {
            roots.push(map[item.id]);
        }
    });
    return roots;
};

const FolderTree = ({ onSelectFile }) => {
    const { knowledgeData, addFolder, addFile, deleteItem, renameItem } = useApp();
    const [expandedFolders, setExpandedFolders] = useState(new Set());
    const [selectedId, setSelectedId] = useState(null);

    const treeData = buildTree(knowledgeData);

    const toggleExpand = (id) => {
        const newSet = new Set(expandedFolders);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedFolders(newSet);
    };

    const handleSelect = (item) => {
        setSelectedId(item.id);
        if (item.type === 'file') {
            onSelectFile(item);
        } else {
            toggleExpand(item.id);
        }
    };

    const [modal, setModal] = useState({
        isOpen: false,
        type: '', // 'create-folder', 'create-file', 'rename', 'delete'
        title: '',
        inputValue: '',
        parentId: null,
        targetItem: null,
        confirmLabel: 'Create'
    });

    // ... (Existing treeData / toggleExpand / handleSelect) ...

    const handleAddFolder = (parentId) => {
        setModal({
            isOpen: true,
            type: 'create-folder',
            title: 'New Folder',
            inputValue: '',
            parentId,
            confirmLabel: 'Create Folder'
        });
    };

    const handleAddFile = (parentId) => {
        setModal({
            isOpen: true,
            type: 'create-file',
            title: 'New File',
            inputValue: '',
            parentId,
            confirmLabel: 'Create File'
        });
    };

    const handleRename = (item) => {
        setModal({
            isOpen: true,
            type: 'rename',
            title: 'Rename Item',
            inputValue: item.name,
            targetItem: item,
            confirmLabel: 'Save'
        });
    };

    const handleDelete = (id) => {
        const item = knowledgeData.find(i => i.id === id);
        setModal({
            isOpen: true,
            type: 'delete',
            title: 'Delete Item',
            inputValue: '',
            targetItem: item || { id, name: 'Item' },
            confirmLabel: 'Delete'
        });
    };

    const handleModalConfirm = () => {
        const { type, inputValue, parentId, targetItem } = modal;

        if (type === 'create-folder') {
            if (inputValue.trim()) {
                addFolder(inputValue, parentId);
                if (parentId) setExpandedFolders(prev => new Set(prev).add(parentId));
            }
        } else if (type === 'create-file') {
            if (inputValue.trim()) {
                addFile(inputValue, parentId);
                if (parentId) setExpandedFolders(prev => new Set(prev).add(parentId));
            }
        } else if (type === 'rename') {
            if (inputValue.trim() && targetItem) {
                renameItem(targetItem.id, inputValue);
            }
        } else if (type === 'delete') {
            if (targetItem) {
                deleteItem(targetItem.id);
            }
        }

        setModal({ ...modal, isOpen: false });
    };

    return (
        <div className="folder-tree" style={{ width: '100%', height: '100%', borderRight: 'none', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
                <button className="btn secondary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem' }} onClick={() => handleAddFolder(null)}>
                    <FolderPlus size={16} /> Folder
                </button>
                <button className="btn secondary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem' }} onClick={() => handleAddFile(null)}>
                    <FilePlus size={16} /> File
                </button>
            </div>
            <div style={{ padding: '0.5rem' }}>
                <style>{`
          .folder-item:hover { background-color: var(--item-hover-bg); border-radius: var(--radius-sm); }
          .folder-item.selected { background-color: var(--item-selected-bg); color: var(--primary); border-radius: var(--radius-sm); }
          .folder-item:hover .actions { display: flex !important; }
        `}</style>
                {treeData.map(item => (
                    <FolderItem
                        key={item.id}
                        item={item}
                        level={0}
                        onSelect={handleSelect}
                        selectedId={selectedId}
                        expandedFolders={expandedFolders}
                        toggleExpand={toggleExpand}
                        onAddFolder={handleAddFolder}
                        onAddFile={handleAddFile}
                        onDelete={handleDelete}
                        onRename={handleRename}
                    />
                ))}
            </div>

            {/* Modal Integration */}
            <Modal
                isOpen={modal.isOpen}
                onClose={() => setModal({ ...modal, isOpen: false })}
                title={modal.title}
                footer={
                    <>
                        <button
                            className="btn secondary"
                            onClick={() => setModal({ ...modal, isOpen: false })}
                        >
                            Cancel
                        </button>
                        <button
                            className={`btn ${modal.type === 'delete' ? 'danger' : 'primary'}`}
                            onClick={handleModalConfirm}
                        >
                            {modal.confirmLabel || 'Create'}
                        </button>
                    </>
                }
            >
                {modal.type === 'delete' ? (
                    <p>
                        Are you sure you want to delete <strong>{modal.targetItem?.name}</strong>?
                        <br />
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>This action cannot be undone.</span>
                    </p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Name</label>
                        <input
                            autoFocus
                            type="text"
                            value={modal.inputValue}
                            onChange={(e) => setModal({ ...modal, inputValue: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleModalConfirm()}
                            className="editable-input"
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)',
                                fontSize: '1rem',
                                outline: 'none',
                                background: 'var(--bg-card)'
                            }}
                            placeholder="Enter name..."
                        />
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default FolderTree;
