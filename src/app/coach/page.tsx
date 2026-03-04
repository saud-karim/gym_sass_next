'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { membersApi, coachingApi } from '@/lib/api';
import { Users, Dumbbell, Apple, RefreshCw, TrendingUp, CalendarDays } from 'lucide-react';

export default function CoachDashboard() {
    const { user } = useAuthStore();
    const [stats, setStats] = useState({ members: 0, workouts: 0, diets: 0 });
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const coachId = user?.id?.toString();
            const tenantId = user?.tenantId?.toString();
            const params: any = {};
            if (coachId) params.coachId = coachId;
            if (tenantId) params.tenantId = tenantId;

            const [membersRes, workoutsRes, dietsRes] = await Promise.all([
                membersApi.getAll(params),
                coachingApi.getWorkouts(params),
                coachingApi.getDietPlans(params),
            ]);

            const membersList = membersRes.data?.data ?? membersRes.data ?? [];
            setMembers(membersList.slice(0, 8));
            setStats({
                members: membersRes.data?.total ?? membersList.length,
                workouts: workoutsRes.data?.total ?? (workoutsRes.data?.data ?? workoutsRes.data ?? []).length,
                diets: dietsRes.data?.total ?? (dietsRes.data?.data ?? dietsRes.data ?? []).length,
            });
        } catch { } finally { setLoading(false); }
    }, [user?.id, user?.tenantId]);

    useEffect(() => { load(); }, [load]);

    const CARDS = [
        { label: 'متدربيني', value: stats.members, icon: Users, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', href: '' },
        { label: 'برامج تمرين', value: stats.workouts, icon: Dumbbell, color: '#10b981', bg: 'rgba(16,185,129,0.12)', href: '' },
        { label: 'خطط غذائية', value: stats.diets, icon: Apple, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', href: '' },
    ];

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)' }}>
                        أهلاً، {user?.name} 💪
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>لوحة تحكم الكوتش</p>
                </div>
                <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontFamily: 'Cairo' }}>
                    <RefreshCw size={12} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    تحديث
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
                {CARDS.map((c, i) => {
                    const Icon = c.icon;
                    return (
                        <div key={i} className="stat-card">
                            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                                <Icon size={19} color={c.color} />
                            </div>
                            <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>
                                {loading ? '...' : c.value}
                            </div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{c.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <TrendingUp size={14} color="var(--accent)" /> إجراءات سريعة
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                    {[
                        { label: 'صفحة التمرين والتغذية', href: '/coach/coaching', icon: Dumbbell, color: '#10b981' },
                        { label: 'سجل المتدربين', href: '/coach/members', icon: Users, color: '#f59e0b' },
                    ].map((a, i) => {
                        const Icon = a.icon;
                        return (
                            <a key={i} href={a.href} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', textAlign: 'center', textDecoration: 'none', display: 'block', transition: 'all 0.25s' }}
                                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = a.color; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${a.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                                    <Icon size={16} color={a.color} />
                                </div>
                                <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>{a.label}</div>
                            </a>
                        );
                    })}
                </div>
            </div>

            {/* Members list */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={14} color="var(--accent)" /> متدربيني
                    </h3>
                    <a href="/coach/members" style={{ fontSize: '12px', color: 'var(--accent)', textDecoration: 'none' }}>عرض الكل ←</a>
                </div>
                {loading ? (
                    <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={22} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>المتدرب</th><th>الجوال</th><th>الهدف</th><th>الوزن</th></tr></thead>
                        <tbody>
                            {members.length ? members.map((m: any) => (
                                <tr key={m.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#fbbf24' }}>
                                                {m.firstName?.[0]}{m.lastName?.[0]}
                                            </div>
                                            <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{m.firstName} {m.lastName}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>{m.phone}</td>
                                    <td><span className="badge badge-yellow" style={{ fontSize: '11px' }}>{m.goal || '—'}</span></td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{m.weight ? `${m.weight} كجم` : '—'}</td>
                                </tr>
                            )) : (
                                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>لا يوجد متدربين محددين</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
