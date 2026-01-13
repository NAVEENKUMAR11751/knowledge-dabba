import React, { useState, useEffect } from 'react';
import FolderTree from './FolderTree';
import FileEditor from './FileEditor';

const SaveData = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const showSidebar = !isMobile || !selectedFile;
    const showEditor = !isMobile || selectedFile;

    return (
        <div className="card" style={{ height: 'calc(100vh - 120px)', padding: 0, display: 'flex', overflow: 'hidden' }}>
            {showSidebar && (
                <div style={{ width: isMobile ? '100%' : '280px', height: '100%', borderRight: isMobile ? 'none' : '1px solid var(--border-color)' }}>
                    <FolderTree onSelectFile={setSelectedFile} />
                </div>
            )}

            {showEditor && (
                <div style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <FileEditor
                        file={selectedFile}
                        onBack={isMobile ? () => setSelectedFile(null) : undefined}
                    />
                </div>
            )}
        </div>
    );
};

export default SaveData;
