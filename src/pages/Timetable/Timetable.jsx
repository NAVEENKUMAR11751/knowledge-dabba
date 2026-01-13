import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ChevronLeft, ChevronRight, CheckCircle, Circle, Plus, Trash2, AlertCircle } from 'lucide-react';
import RoutineTable from './RoutineTable';
import WeeklyTable from './WeeklyTable';
import StickyNotesBoard from './StickyNotesBoard';
import PremiumTabs from '../../components/PremiumTabs';

const Timetable = () => {
    const { timetableData, addTask, updateTask, deleteTask } = useApp();
    const [view, setView] = useState('tasks'); // Default to tasks (Sticky Notes)

    const tabs = [
        { id: 'tasks', label: 'Sticky Notes' },
        { id: 'routine', label: 'Standard Routine' },
        { id: 'table', label: 'Weekly Plan' }
    ];

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Premium Tab Switcher */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <PremiumTabs
                    tabs={tabs}
                    activeTab={view}
                    onChange={setView}
                />
            </div>

            {view === 'routine' ? (
                <RoutineTable />
            ) : view === 'table' ? (
                <WeeklyTable />
            ) : (
                <StickyNotesBoard />
            )}

        </div>
    );
};

export default Timetable;
