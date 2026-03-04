'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import {
    LayoutDashboard, Building2, CreditCard, Wallet, HeadphonesIcon,
    Flag, Bell, ScrollText, LogOut, Dumbbell, Settings, ChevronLeft,
} from 'lucide-react';
import { useState } from 'react';

const NAV_ITEMS = [
    { label: 'الرئيسية', href: '/super-admin', icon: LayoutDashboard },
    { label: 'الجيمات', href: '/super-admin/gyms', icon: Building2 },
    { label: 'الباقات', href: '/super-admin/plans', icon: CreditCard },
    { label: 'المدفوعات', href: '/super-admin/payments', icon: Wallet },
    { label: 'الدعم الفني', href: '/super-admin/support', icon: HeadphonesIcon },
    { label: 'Feature Flags', href: '/super-admin/features', icon: Flag },
    { label: 'الإشعارات', href: '/super-admin/notifications', icon: Bell },
    { label: 'سجل العمليات', href: '/super-admin/audit-logs', icon: ScrollText },
];

export default function SuperAdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [collapsed, setCollapsed] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    return (
        <aside style={{
            width: collapsed ? '72px' : '240px',
            minHeight: '100vh',
            background: 'var(--bg-secondary)',
            borderLeft: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'width 0.3s ease',
            position: 'fixed',
            right: 0,
            top: 0,
            bottom: 0,
            zIndex: 100,
            overflow: 'hidden',
        }}>
            {/* Logo */}
            <div style={{
                padding: collapsed ? '20px 0' : '24px 20px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                justifyContent: collapsed ? 'center' : 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Dumbbell size={18} color="white" />
                    </div>
                    {!collapsed && (
                        <div>
                            <div style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>
                                <span className="gradient-text">Gym</span>SaaS
                            </div>
                            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px' }}>Super Admin</div>
                        </div>
                    )}
                </div>
                {!collapsed && (
                    <button
                        onClick={() => setCollapsed(true)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px' }}
                    >
                        <ChevronLeft size={16} />
                    </button>
                )}
            </div>

            {/* Collapse button when collapsed */}
            {collapsed && (
                <button
                    onClick={() => setCollapsed(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '8px', margin: '4px auto' }}
                >
                    <ChevronLeft size={16} style={{ transform: 'rotate(180deg)' }} />
                </button>
            )}

            {/* Nav */}
            <nav style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {!collapsed && (
                    <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text-secondary)', letterSpacing: '0.1em', padding: '0 8px', marginBottom: '8px' }}>
                        القائمة الرئيسية
                    </div>
                )}
                {NAV_ITEMS.map(item => {
                    const active = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`nav-item ${active ? 'active' : ''}`}
                            style={{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '11px' : '11px 16px' }}
                            title={collapsed ? item.label : undefined}
                        >
                            <Icon size={18} style={{ flexShrink: 0 }} />
                            {!collapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
                {!collapsed && user && (
                    <div style={{
                        background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
                        borderRadius: '12px', padding: '12px', marginBottom: '10px',
                        display: 'flex', alignItems: 'center', gap: '10px',
                    }}>
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '13px', fontWeight: '700', color: 'white',
                        }}>
                            {user.avatar}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
                            <div style={{ fontSize: '11px', color: 'var(--accent)', marginTop: '1px' }}>مدير النظام</div>
                        </div>
                    </div>
                )}

                <button
                    onClick={handleLogout}
                    className="nav-item"
                    style={{
                        width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                        color: '#f87171', justifyContent: collapsed ? 'center' : 'flex-start',
                        padding: collapsed ? '11px' : '11px 16px',
                    }}
                    title={collapsed ? 'تسجيل الخروج' : undefined}
                >
                    <LogOut size={18} style={{ flexShrink: 0 }} />
                    {!collapsed && <span>تسجيل الخروج</span>}
                </button>
            </div>
        </aside>
    );
}
