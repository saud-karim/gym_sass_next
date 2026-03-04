'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard, Users, CalendarCheck, BarChart2, Dumbbell, LogOut, ChevronLeft,
} from 'lucide-react';
import { useState } from 'react';

const NAV = [
    { label: 'الرئيسية', href: '/branch-manager', icon: LayoutDashboard },
    { label: 'المشتركين', href: '/branch-manager/members', icon: Users },
    { label: 'الحضور', href: '/branch-manager/attendance', icon: CalendarCheck },
    { label: 'التقارير', href: '/branch-manager/reports', icon: BarChart2 },
];

function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside style={{
            width: collapsed ? '72px' : '220px', minHeight: '100vh',
            background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)',
            display: 'flex', flexDirection: 'column', transition: 'width 0.3s ease',
            position: 'fixed', right: 0, top: 0, bottom: 0, zIndex: 100, overflow: 'hidden',
        }}>
            <div style={{ padding: collapsed ? '20px 0' : '22px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: collapsed ? 'center' : 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '9px', flexShrink: 0, background: 'linear-gradient(135deg,#a78bfa,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Dumbbell size={16} color="white" />
                    </div>
                    {!collapsed && (
                        <div>
                            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                            <div style={{ fontSize: '10px', color: '#a78bfa' }}>مدير الفرع</div>
                        </div>
                    )}
                </div>
                {!collapsed && <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><ChevronLeft size={15} /></button>}
            </div>
            {collapsed && <button onClick={() => setCollapsed(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '8px', margin: '4px auto' }}><ChevronLeft size={15} style={{ transform: 'rotate(180deg)' }} /></button>}
            <nav style={{ padding: '14px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {NAV.map(item => {
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} href={item.href} className={`nav-item ${pathname === item.href ? 'active' : ''}`}
                            style={{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '10px' : '10px 14px' }}
                            title={collapsed ? item.label : undefined}>
                            <Icon size={16} style={{ flexShrink: 0 }} />{!collapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>
            <div style={{ padding: '10px', borderTop: '1px solid var(--border)' }}>
                <button onClick={() => { logout(); router.push('/login'); }} className="nav-item"
                    style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '10px' : '10px 14px' }}>
                    <LogOut size={16} style={{ flexShrink: 0 }} />{!collapsed && <span>خروج</span>}
                </button>
            </div>
        </aside>
    );
}

export default function BranchManagerLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, user, hasHydrated } = useAuthStore();
    const router = useRouter();
    useEffect(() => {
        if (!hasHydrated) return;
        if (!isAuthenticated) { router.replace('/login'); return; }
        if (user?.role !== 'BRANCH_MANAGER') router.replace('/login');
    }, [isAuthenticated, user, hasHydrated, router]);
    if (!hasHydrated || !isAuthenticated || user?.role !== 'BRANCH_MANAGER') return null;
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />
            <main style={{ flex: 1, marginRight: '220px', padding: '28px', minHeight: '100vh' }}>{children}</main>
        </div>
    );
}
