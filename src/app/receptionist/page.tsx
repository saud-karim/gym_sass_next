'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { membersApi, attendanceApi, paymentsApi } from '@/lib/api';
import { Users, CalendarCheck, Wallet, UserPlus, RefreshCw, CreditCard } from 'lucide-react';

export default function ReceptionistDashboard() {
    const { user } = useAuthStore();
    const [counts, setCounts] = useState({ members: 0, payments: 0, todayAttendance: 0 });
    const [recentMembers, setRecentMembers] = useState<any[]>([]);
    const [recentPayments, setRecentPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            if (user?.branchId) params.branchId = user.branchId;

            const [mRes, pRes, attRes] = await Promise.all([
                membersApi.getAll({ ...params, limit: 5 }),
                paymentsApi.getAll({ ...params, limit: 5 }),
                user?.branchId ? attendanceApi.getToday(user.branchId) : Promise.resolve({ data: [] }),
            ]);

            const membersList = mRes.data?.data ?? mRes.data ?? [];
            const paymentsList = pRes.data?.data ?? pRes.data ?? [];
            const attList: any[] = Array.isArray(attRes.data) ? attRes.data : attRes.data?.data ?? [];

            setCounts({
                members: mRes.data?.total ?? membersList.length,
                payments: pRes.data?.total ?? paymentsList.length,
                todayAttendance: attList.length,
            });
            setRecentMembers(membersList.slice(0, 5));
            setRecentPayments(paymentsList.slice(0, 5));
        } catch { } finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const CARDS = [
        { label: 'المشتركون', value: counts.members, icon: Users, color: '#10b981', bg: 'rgba(16,185,129,0.12)', href: 'members' },
        { label: 'المدفوعات', value: counts.payments, icon: Wallet, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', href: 'payments' },
        { label: 'حضور اليوم', value: counts.todayAttendance, icon: CalendarCheck, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', href: 'attendance' },
    ];

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)' }}>أهلاً، {user?.name} 😊</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>لوحة تحكم الاستقبال</p>
                </div>
                <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontFamily: 'Cairo' }}>
                    <RefreshCw size={12} style={loading ? { animation: 'spin 1s linear infinite' } : {}} /> تحديث
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '20px' }}>
                {CARDS.map((c, i) => {
                    const Icon = c.icon;
                    return (
                        <a key={i} href={`/receptionist/${c.href}`} style={{ textDecoration: 'none' }}>
                            <div className="stat-card" style={{ cursor: 'pointer' }}
                                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                                    <Icon size={19} color={c.color} />
                                </div>
                                <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>
                                    {loading ? '...' : c.value}
                                </div>
                                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{c.label}</div>
                            </div>
                        </a>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CalendarCheck size={14} color="var(--accent)" /> إجراءات سريعة
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    {[
                        { label: 'مشترك جديد', href: '/receptionist/members', icon: UserPlus, color: '#10b981' },
                        { label: 'تسجيل دفعة', href: '/receptionist/payments', icon: CreditCard, color: '#3b82f6' },
                        { label: 'تسجيل حضور', href: '/receptionist/attendance', icon: CalendarCheck, color: '#a78bfa' },
                    ].map((a, i) => {
                        const Icon = a.icon;
                        return (
                            <a key={i} href={a.href} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', textAlign: 'center', textDecoration: 'none', display: 'block', transition: 'all 0.2s' }}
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

            {/* Recent data side by side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                {/* Recent members */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Users size={13} color="var(--accent)" /> أحدث المشتركين
                        </h3>
                        <a href="/receptionist/members" style={{ fontSize: '11px', color: 'var(--accent)', textDecoration: 'none' }}>عرض الكل ←</a>
                    </div>
                    <table className="data-table">
                        <thead><tr><th>الاسم</th><th>الجوال</th><th>الهدف</th></tr></thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>...</td></tr>
                            ) : recentMembers.length ? recentMembers.map((m: any) => (
                                <tr key={m.id}>
                                    <td style={{ fontWeight: '600' }}>{m.firstName} {m.lastName}</td>
                                    <td style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right', fontSize: '12px' }}>{m.phone}</td>
                                    <td><span className="badge badge-green" style={{ fontSize: '10px' }}>{m.goal || '—'}</span></td>
                                </tr>
                            )) : (
                                <tr><td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)', fontSize: '12px' }}>لا يوجد مشتركين</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Recent payments */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Wallet size={13} color="var(--accent)" /> أحدث المدفوعات
                        </h3>
                        <a href="/receptionist/payments" style={{ fontSize: '11px', color: 'var(--accent)', textDecoration: 'none' }}>عرض الكل ←</a>
                    </div>
                    <table className="data-table">
                        <thead><tr><th>المبلغ</th><th>الطريقة</th><th>الوقت</th></tr></thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>...</td></tr>
                            ) : recentPayments.length ? recentPayments.map((p: any) => (
                                <tr key={p.id}>
                                    <td style={{ fontWeight: '700', color: '#34d399' }}>₪{Number(p.finalAmount).toLocaleString()}</td>
                                    <td><span className="badge badge-blue" style={{ fontSize: '10px' }}>{p.paymentMethod}</span></td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
                                        {p.paidAt ? new Date(p.paidAt).toLocaleDateString('ar-EG') : '—'}
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)', fontSize: '12px' }}>لا توجد مدفوعات</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
