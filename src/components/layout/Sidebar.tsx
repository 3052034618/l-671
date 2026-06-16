import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Pill, FileText, Users, Package, ShieldCheck, ClipboardCheck,
  ChevronLeft, ChevronRight, Store
} from 'lucide-react';
import { cn } from '@/lib/utils';

const menuItems = [
  { path: '/dashboard', label: '首页大屏', icon: LayoutDashboard },
  { path: '/drugs', label: '药品进销存', icon: Pill },
  { path: '/prescriptions', label: '处方流转', icon: FileText },
  { path: '/members', label: '会员服务', icon: Users },
  { path: '/replenishment', label: '库存补货', icon: Package },
  { path: '/insurance', label: '医保对账', icon: ShieldCheck },
  { path: '/inspection', label: '巡店管理', icon: ClipboardCheck },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside className={cn(
      'h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col transition-all duration-300 sticky top-0',
      collapsed ? 'w-16' : 'w-60'
    )}>
      <div className="h-16 flex items-center px-4 border-b border-white/10">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="whitespace-nowrap animate-fade-in-up">
              <div className="text-sm font-semibold">康泰医药</div>
              <div className="text-xs text-white/60">智能运营平台</div>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                isActive
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              )}
            >
              <Icon className={cn('w-5 h-5 shrink-0', isActive ? 'text-white' : 'text-white/60 group-hover:text-white')} />
              {!collapsed && <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-2 border-t border-white/10">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 py-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span className="text-xs">收起菜单</span>}
        </button>
      </div>
    </aside>
  );
}
