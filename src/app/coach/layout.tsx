'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Dumbbell, Apple, LogOut, ChevronLeft } from 'lucide-react';
import { useState } from 'react';

const NAV = [
    { label: 'الرئيسية', href: '/coach', icon: LayoutDashboard },
    { label: 'متدربيني', href: '/coach/members', icon: Users },
    { label: 'برامج التمرين', href: '/coach/workouts', icon: Dumbbell },
    { label: 'الحميات الغذائية', href: '/coach/diets', icon: Apple },
];

function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside style={{
            width: collapsed ? '68px' : '210px', minHeight: '100vh',
            background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)',
            display: 'flex', flexDirection: 'column', transition: 'width 0.3s',
            position: 'fixed', right: 0, top: 0, bottom: 0, zIndex: 100, overflow: 'hidden',
        }}>
            <div style={{ padding: collapsed ? '18px 0' : '20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '9px', justifyContent: collapsed ? 'center' : 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0, background: 'linear-gradient(135deg,#f59e0b,#d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Dumbbell size={15} color="white" />
                    </div>
                    {!collapsed && (
                        <div>
                            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                            <div style={{ fontSize: '10px', color: '#fbbf24' }}>كوتش</div>
                        </div>
                    )}
                </div>
                {!collapsed && <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><ChevronLeft size={14} /></button>}
            </div>
            {collapsed && <button onClick={() => setCollapsed(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '7px', margin: '3px auto' }}><ChevronLeft size={14} style={{ transform: 'rotate(180deg)' }} /></button>}
            <nav style={{ padding: '12px 9px', flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {NAV.map(item => {
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} href={item.href} className={`nav-item ${pathname === item.href ? 'active' : ''}`}
                            style={{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '9px' : '9px 12px' }}
                            title={collapsed ? item.label : undefined}>
                            <Icon size={16} style={{ flexShrink: 0 }} />{!collapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>
            <div style={{ padding: '9px', borderTop: '1px solid var(--border)' }}>
                <button onClick={() => { logout(); router.push('/login'); }} className="nav-item"
                    style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '9px' : '9px 12px' }}>
                    <LogOut size={15} style={{ flexShrink: 0 }} />{!collapsed && <span>خروج</span>}
                </button>
            </div>
        </aside>
    );
}

export default function CoachLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, user, hasHydrated } = useAuthStore();
    const router = useRouter();
    useEffect(() => {
        if (!hasHydrated) return;
        if (!isAuthenticated) { router.replace('/login'); return; }
        if (user?.role !== 'COACH') router.replace('/login');
    }, [isAuthenticated, user, hasHydrated, router]);
    if (!hasHydrated || !isAuthenticated || user?.role !== 'COACH') return null;
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />
            <main style={{ flex: 1, marginRight: '210px', padding: '28px', minHeight: '100vh' }}>{children}</main>
        </div>
    );
}
