import React from 'react';
import {
  Home,
  FolderOpen,
  FilePlus2,
  BookOpenCheck,
  Settings,
  Plus,
  Sparkles,
  GraduationCap,
} from 'lucide-react';

export type NavTab = 'home' | 'workspace' | 'library' | 'blueprint' | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onCreateNew: () => void;
  savedCount: number;
  aiMode: 'gemini' | 'demo';
  teacherName: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onCreateNew,
  savedCount,
  aiMode,
  teacherName,
}) => {
  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'home', label: 'ទំព័រដើម', icon: <Home className="w-4 h-4" /> },
    { id: 'workspace', label: 'បង្កើតសន្លឹកកិច្ចការ', icon: <FilePlus2 className="w-4 h-4" /> },
    {
      id: 'library',
      label: 'បណ្ណាល័យសន្លឹកកិច្ចការ',
      icon: <FolderOpen className="w-4 h-4" />,
      badge: savedCount > 0 ? savedCount : undefined,
    },
    { id: 'blueprint', label: 'មគ្គុទ្ទេសក៍ Bloom', icon: <BookOpenCheck className="w-4 h-4" /> },
    { id: 'settings', label: 'ការកំណត់សាលា', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="no-print w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between min-h-screen sticky top-0 h-screen">
      <div>
        {/* Brand Logo */}
        <div className="px-5 pt-5 pb-4 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white leading-tight">
              MOEYS STUDIO
            </div>
            <div className="text-[11px] font-medium text-[#7C3AED] dark:text-purple-400">
              ឧបករណ៍បង្កើតសន្លឹកកិច្ចការ
            </div>
          </div>
        </div>

        {/* Wayground-style + Create CTA */}
        <div className="px-4 pb-4">
          <button
            onClick={onCreateNew}
            className="w-full flex items-center justify-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold py-2.5 px-4 rounded-xl shadow-sm transition cursor-pointer text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>បង្កើតថ្មី</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-purple-50 dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-300 border-l-4 border-[#7C3AED]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-[#7C3AED] dark:text-purple-300 font-semibold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom AI Status + Teacher Profile */}
      <div className="p-4 space-y-3 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className="w-full text-left rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-3 hover:border-[#7C3AED] transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
              ស្ថានភាព AI
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                aiMode === 'gemini'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              {aiMode === 'gemini' ? 'Gemini Active' : 'Demo Mode'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {aiMode === 'gemini'
              ? 'កំពុងភ្ជាប់ Gemini AI ពិតប្រាកដ (ចុចដើម្បីប្ដូរការកំណត់)'
              : 'កំពុងប្រើ Demo Mode — ចុចទីនេះដើម្បីដាក់ Gemini API Key'}
          </p>
        </button>

        <div className="flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900 text-[#7C3AED] dark:text-purple-200 font-bold text-xs flex items-center justify-center shrink-0">
            {teacherName.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {teacherName}
            </div>
            <div className="text-[11px] text-slate-400">គ្រូបង្រៀន · MoEYS</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
