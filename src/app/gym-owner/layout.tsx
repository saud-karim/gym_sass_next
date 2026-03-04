'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard, Users, UserCheck, Building2, CreditCard,
    Wallet, BarChart2, CalendarCheck, Dumbbell, Bell, LogOut,
    ChevronLeft, Tag,
} from 'lucide-react';
import { useState } from 'react';

const NAV = [
    { label: 'الرئيسية', href: '/gym-owner', icon: LayoutDashboard },
    { label: 'المشتركين', href: '/gym-owner/members', icon: Users },
    { label: 'الموظفين', href: '/gym-owner/employees', icon: UserCheck },
    { label: 'الفروع', href: '/gym-owner/branches', icon: Building2 },
    { label: 'الاشتراكات', href: '/gym-owner/subscriptions', icon: CreditCard },
    { label: 'الكوبونات', href: '/gym-owner/coupons', icon: Tag },
    { label: 'المدفوعات', href: '/gym-owner/payments', icon: Wallet },
    { label: 'المصروفات', href: '/gym-owner/expenses', icon: BarChart2 },
    { label: 'الحضور', href: '/gym-owner/attendance', icon: CalendarCheck },
    { label: 'الكوتشينج', href: '/gym-owner/coaching', icon: Dumbbell },
    { label: 'الإشعارات', href: '/gym-owner/notifications', icon: Bell },
];

function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside style={{
            width: collapsed ? '72px' : '240px', minHeight: '100vh',
            background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)',
            display: 'flex', flexDirection: 'column', transition: 'width 0.3s ease',
            position: 'fixed', right: 0, top: 0, bottom: 0, zIndex: 100, overflow: 'hidden',
        }}>
            {/* Logo */}
            <div style={{ padding: collapsed ? '20px 0' : '24px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px', justifyContent: collapsed ? 'center' : 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Dumbbell size={18} color="white" />
                    </div>
                    {!collapsed && (
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '130px' }}>{user?.name}</div>
                            <div style={{ fontSize: '10px', color: '#60a5fa' }}>مالك الجيم</div>
                        </div>
                    )}
                </div>
                {!collapsed && <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><ChevronLeft size={16} /></button>}
            </div>
            {collapsed && <button onClick={() => setCollapsed(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '8px', margin: '4px auto' }}><ChevronLeft size={16} style={{ transform: 'rotate(180deg)' }} /></button>}

            <nav style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
                {NAV.map(item => {
                    const active = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} href={item.href} className={`nav-item ${active ? 'active' : ''}`}
                            style={{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '11px' : '11px 16px' }}
                            title={collapsed ? item.label : undefined}
                        >
                            <Icon size={17} style={{ flexShrink: 0 }} />
                            {!collapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
                <button onClick={() => { logout(); router.push('/login'); }} className="nav-item"
                    style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '11px' : '11px 16px' }}
                    title={collapsed ? 'تسجيل الخروج' : undefined}
                >
                    <LogOut size={17} style={{ flexShrink: 0 }} />
                    {!collapsed && <span>تسجيل الخروج</span>}
                </button>
            </div>
        </aside>
    );
}

export default function GymOwnerLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, user, hasHydrated } = useAuthStore();
    const router = useRouter();

    useEffect(() => {
        if (!hasHydrated) return;
        if (!isAuthenticated) { router.replace('/login'); return; }
        if (!['GYM_OWNER'].includes(user?.role ?? '')) { router.replace('/login'); }
    }, [isAuthenticated, user, hasHydrated, router]);

    if (!hasHydrated || !isAuthenticated || user?.role !== 'GYM_OWNER') return null;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />
            <main style={{ flex: 1, marginRight: '240px', padding: '32px', minHeight: '100vh' }}>
                {children}
            </main>
        </div>
    );
}
