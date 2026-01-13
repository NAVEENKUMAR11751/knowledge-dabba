import React from 'react';
import { useApp } from '../context/AppContext';
import { Cloud, CloudOff, Loader } from 'lucide-react';

const GoogleAuthButton = () => {
    const { isDriveConnected, handleConnectDrive, handleDisconnectDrive } = useApp();

    if (isDriveConnected) {
        return (
            <button
                onClick={handleDisconnectDrive}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm border border-green-500/30"
                title="Connected to Google Drive"
            >
                <Cloud size={16} />
                <span className="hidden sm:inline">Synced</span>
            </button>
        );
    }

    return (
        <button
            onClick={handleConnectDrive}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 text-gray-400 rounded-lg hover:bg-gray-700 transition-colors text-sm border border-gray-700"
            title="Connect Google Drive"
        >
            <CloudOff size={16} />
            <span className="hidden sm:inline">Connect Drive</span>
        </button>
    );
};

export default GoogleAuthButton;
