'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { branchesApi, membersApi, attendanceApi, paymentsApi } from '@/lib/api';
import {
    Users, CalendarCheck, TrendingUp, UserCheck, RefreshCw,
    Wallet, UserPlus, CalendarDays, BarChart2,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function BranchManagerDashboard() {
    const { user } = useAuthStore();
    const [analytics, setAnalytics] = useState<any>(null);
    const [todayAttendance, setTodayAttendance] = useState<any[]>([]);
    const [recentMembers, setRecentMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const reqs: Promise<any>[] = [];
            const params: any = {};
            if (user?.branchId) {
                reqs.push(branchesApi.getAnalytics(user.branchId));
                reqs.push(attendanceApi.getToday(user.branchId));
            }
            if (user?.tenantId) params.tenantId = user.tenantId;
            if (user?.branchId) params.branchId = user.branchId;
            reqs.push(membersApi.getAll({ ...params, limit: 5, orderBy: 'createdAt', order: 'desc' }));

            const results = await Promise.all(reqs);
            const offset = user?.branchId ? 2 : 0;
            setAnalytics(results[0]?.data ?? null);
            const todayRes = results[1]?.data;
            setTodayAttendance(Array.isArray(todayRes) ? todayRes : todayRes?.data ?? []);
            setRecentMembers(results[offset]?.data?.data ?? results[offset]?.data ?? []);
        } catch { } finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const a = analytics ?? {};
    const todayCount = todayAttendance.length;

    const CARDS = [
        { label: 'مشتركي الفرع', value: a.totalMembers ?? '—', icon: Users, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
        { label: 'حضور اليوم', value: todayCount || '—', icon: CalendarCheck, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
        { label: 'إيراد الشهر', value: a.monthlyRevenue ? `₪${Number(a.monthlyRevenue).toLocaleString()}` : '—', icon: TrendingUp, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
        { label: 'موظفين الفرع', value: a.totalEmployees ?? '—', icon: UserCheck, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
    ];

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)' }}>أهلاً، {user?.name} 👋</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>لوحة تحكم مدير الفرع</p>
                </div>
                <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontFamily: 'Cairo' }}>
                    <RefreshCw size={12} style={loading ? { animation: 'spin 1s linear infinite' } : {}} /> تحديث
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '20px' }}>
                {CARDS.map((c, i) => {
                    const Icon = c.icon;
                    return (
                        <div key={i} className="stat-card">
                            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                                <Icon size={19} color={c.color} />
                            </div>
                            <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>
                                {loading ? '...' : c.value}
                            </div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{c.label}</div>
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '20px' }}>
                {/* Today's attendance list */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CalendarDays size={14} color="var(--accent)" /> حضور اليوم
                        </h3>
                        <span style={{ background: 'var(--accent)', color: 'white', borderRadius: '12px', padding: '2px 10px', fontSize: '11px', fontWeight: '700' }}>{todayCount}</span>
                    </div>
                    <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                        {loading ? (
                            <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                <RefreshCw size={18} style={{ animation: 'spin 1s linear infinite', margin: '0 auto', display: 'block' }} />
                            </div>
                        ) : todayAttendance.length ? todayAttendance.slice(0, 8).map((att: any, i) => (
                            <div key={i} style={{ padding: '10px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: '#34d399' }}>
                                    {att.member?.firstName?.[0]}{att.member?.lastName?.[0]}
                                </div>
                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{att.member?.firstName} {att.member?.lastName}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                        {att.checkInTime ? new Date(att.checkInTime).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '—'}
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>لا يوجد حضور اليوم</div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart2 size={14} color="var(--accent)" /> إجراءات سريعة
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {[
                            { label: 'تسجيل حضور', href: '/branch-manager/attendance', icon: CalendarCheck, color: '#10b981' },
                            { label: 'إضافة مشترك', href: '/branch-manager/members', icon: UserPlus, color: '#3b82f6' },
                            { label: 'المشتركون', href: '/branch-manager/members', icon: Users, color: '#a78bfa' },
                            { label: 'سجل الحضور', href: '/branch-manager/attendance', icon: CalendarDays, color: '#f59e0b' },
                        ].map((a, i) => {
                            const Icon = a.icon;
                            return (
                                <a key={i} href={a.href} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '12px', padding: '14px', textAlign: 'center', textDecoration: 'none', display: 'block', transition: 'all 0.25s' }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = a.color; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: `${a.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                                        <Icon size={15} color={a.color} />
                                    </div>
                                    <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)' }}>{a.label}</div>
                                </a>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Recent Members */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={14} color="var(--accent)" /> أحدث المشتركين
                    </h3>
                    <a href="/branch-manager/members" style={{ fontSize: '12px', color: 'var(--accent)', textDecoration: 'none' }}>عرض الكل ←</a>
                </div>
                {loading ? (
                    <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>الاسم</th><th>الجوال</th><th>الفئة</th><th>تاريخ الانضمام</th></tr></thead>
                        <tbody>
                            {recentMembers.length ? recentMembers.map((m: any) => (
                                <tr key={m.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                                            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: 'var(--accent)' }}>
                                                {m.firstName?.[0]}{m.lastName?.[0]}
                                            </div>
                                            <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{m.firstName} {m.lastName}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>{m.phone || '—'}</td>
                                    <td><span className="badge badge-green" style={{ fontSize: '10px' }}>{m.goal || '—'}</span></td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{m.createdAt ? new Date(m.createdAt).toLocaleDateString('ar-EG') : '—'}</td>
                                </tr>
                            )) : (
                                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>لا يوجد مشتركين</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
