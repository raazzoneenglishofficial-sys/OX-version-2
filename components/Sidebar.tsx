import React from 'react';
import { OXMode } from '../types';

interface SidebarProps {
  currentMode: OXMode;
  onModeSelect: (mode: OXMode) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

const modes = [
  { id: OXMode.GENERAL, label: 'General Assistant', icon: '⚡' },
  { id: OXMode.EXAM_SUCCESS, label: 'Exam Success', icon: '🎓' },
  { id: OXMode.STRATEGIC_GROWTH, label: 'Strategic Growth', icon: '📈' },
  { id: OXMode.DIGITAL_TWIN, label: 'Digital Twin', icon: '👤' },
  { id: OXMode.PLANNING, label: 'Planning Mode', icon: '📋' },
  { id: OXMode.REASONING, label: 'Reasoning Mode', icon: '🧠' },
  { id: OXMode.SIMULATION, label: 'Simulation Mode', icon: '🔬' },
  { id: OXMode.MEMORY, label: 'Memory Mode', icon: '💾' },
  { id: OXMode.OPTIMIZATION, label: 'Optimization Mode', icon: '🚀' },
];

const Sidebar: React.FC<SidebarProps> = ({ currentMode, onModeSelect, isOpen, toggleSidebar }) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={`
        fixed top-0 left-0 z-30 h-full w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 ease-in-out
        md:translate-x-0 md:static
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-mono tracking-tighter text-white">OX<span className="text-cyan-500">_AI</span></h1>
            <p className="text-xs text-slate-500 font-mono">OPERATING SYSTEM v1.0</p>
          </div>
          <button onClick={toggleSidebar} className="md:hidden text-slate-400">
            ✕
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-100px)]">
          <div className="text-xs font-mono text-slate-500 mb-4 px-2">SYSTEM MODES</div>
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => {
                onModeSelect(mode.id);
                if (window.innerWidth < 768) toggleSidebar();
              }}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                ${currentMode === mode.id 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <span className="text-lg">{mode.icon}</span>
              <span>{mode.label}</span>
              {currentMode === mode.id && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              )}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;