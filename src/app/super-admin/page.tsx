'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
    Building2, Users, TrendingUp, Wallet, TrendingDown, Activity,
    ArrowUpRight, ArrowDownRight, RefreshCw,
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { tenantsApi, membersApi, paymentsApi } from '@/lib/api';

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
        return (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '12px 16px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '6px' }}>{label}</p>
                {payload.map((p: any, i: number) => (
                    <p key={i} style={{ color: p.color, fontSize: '14px', fontWeight: '600' }}>
                        {p.name}: {typeof p.value === 'number' && p.name !== 'جيمات' ? `₪${p.value.toLocaleString()}` : p.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function SuperAdminDashboard() {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ gyms: 0, members: 0, revenue: 0, growth: 0 });
    const [recentGyms, setRecentGyms] = useState<any[]>([]);
    const [planDist, setPlanDist] = useState([
        { name: 'Basic', value: 0, color: '#f59e0b' },
        { name: 'Pro', value: 0, color: '#10b981' },
        { name: 'Enterprise', value: 0, color: '#a78bfa' },
    ]);

    // ── Static chart data (no analytics endpoint yet) ──────────────────────────
    const revenueChart = [
        { month: 'أكتوبر', revenue: 28000, target: 25000 },
        { month: 'نوفمبر', revenue: 36000, target: 28000 },
        { month: 'ديسمبر', revenue: 42000, target: 32000 },
        { month: 'يناير', revenue: 48000, target: 36000 },
        { month: 'فبراير', revenue: 55000, target: 40000 },
    ];

    const load = async () => {
        setLoading(true);
        try {
            const [tenantsRes, statsRes] = await Promise.all([
                tenantsApi.getAll({ page: 1, limit: 100 }),
                tenantsApi.getDashboardStats().catch((err) => {
                    console.error('Failed to fetch dashboard stats:', err);
                    return { data: { gyms: 0, members: 0, revenue: 0, growth: 0 } };
                }),
            ]);

            const tenants: any[] = tenantsRes.data?.data ?? tenantsRes.data?.tenants ?? tenantsRes.data ?? [];
            const dashStats = statsRes.data ?? { gyms: 0, members: 0, revenue: 0, growth: 0, churnRate: 0, usageRate: 0 };

            // Derive plan distribution
            const planCount: Record<string, number> = { Basic: 0, Pro: 0, Enterprise: 0 };
            tenants.forEach((t: any) => {
                let p = t.plan?.name_en || t.plan?.name_ar || t.plan?.name || (typeof t.plan === 'string' ? t.plan : 'Basic');
                if (typeof p === 'object') p = p.en || p.name || 'Basic';

                const lowerP = p.toLowerCase();
                if (lowerP.includes('pro')) planCount.Pro++;
                else if (lowerP.includes('enter') || lowerP.includes('مؤسس')) planCount.Enterprise++;
                else planCount.Basic++;
            });
            const totalPlans = Object.values(planCount).reduce((a, b) => a + b, 0) || 1;
            setPlanDist([
                { name: 'Basic', value: Math.round((planCount.Basic / totalPlans) * 100), color: '#f59e0b' },
                { name: 'Pro', value: Math.round((planCount.Pro / totalPlans) * 100), color: '#10b981' },
                { name: 'Enterprise', value: Math.round((planCount.Enterprise / totalPlans) * 100), color: '#a78bfa' },
            ]);

            // Recent gyms (last 5)
            const sorted = [...tenants].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setRecentGyms(sorted.slice(0, 5));

            setStats({
                gyms: dashStats.gyms ?? tenants.length,
                members: dashStats.members ?? 0,
                revenue: dashStats.revenue ?? 0,
                growth: dashStats.growth ?? 0,
                churnRate: dashStats.churnRate ?? 0,
                usageRate: dashStats.usageRate ?? 0,
            });
        } catch { } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const STATS_CONFIG = [
        { label: 'إجمالي الجيمات', value: stats.gyms.toLocaleString(), change: '', up: true, icon: Building2, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
        { label: 'مشتركين نشطين', value: stats.members > 0 ? stats.members.toLocaleString() : '0', change: '', up: true, icon: Users, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
        { label: 'إيرادات الشهر', value: `₪${stats.revenue.toLocaleString()}`, change: '', up: true, icon: Wallet, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
        { label: 'معدل النمو', value: `${stats.growth}%`, change: '', up: stats.growth >= 0, icon: stats.growth >= 0 ? TrendingUp : TrendingDown, color: stats.growth >= 0 ? '#34d399' : '#f87171', bg: stats.growth >= 0 ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)' },
        { label: 'Churn Rate', value: `${stats.churnRate}%`, change: '', up: stats.churnRate < 10, icon: TrendingDown, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
        { label: 'معدل الاستخدام', value: `${stats.usageRate}%`, change: '', up: stats.usageRate > 40, icon: Activity, color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
    ];

    const PLAN_MAP: Record<string, string> = {
        basic: 'badge-yellow', Basic: 'badge-yellow',
        pro: 'badge-green', Pro: 'badge-green',
        enterprise: 'badge-blue', Enterprise: 'badge-blue',
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            {/* Header */}
            <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '6px' }}>
                        أهلاً، {user?.name}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>نظرة عامة على أداء المنصة</p>
                </div>
                <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontFamily: 'Cairo' }}>
                    <RefreshCw size={13} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    تحديث
                </button>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', marginBottom: '28px' }}>
                {STATS_CONFIG.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.07}s` }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon size={20} color={stat.color} />
                                </div>
                                {stat.change && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '600', color: stat.up ? '#34d399' : '#f87171' }}>
                                        {stat.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                        {stat.change}
                                    </div>
                                )}
                            </div>
                            <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>
                                {loading ? '...' : stat.value}
                            </div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{stat.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '18px', marginBottom: '28px' }}>
                {/* Revenue Line Chart */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingUp size={16} color="var(--accent)" /> الإيرادات الشهرية
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={revenueChart}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,74,0.6)" />
                            <XAxis dataKey="month" tick={{ fill: '#8b98b1', fontSize: 11, fontFamily: 'Cairo' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#8b98b1', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v / 1000}K`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey="revenue" name="الإيراد" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="target" name="الهدف" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie Chart - real plan distribution */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Activity size={16} color="var(--accent)" /> توزيع الباقات
                    </h3>
                    <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                            <Pie data={planDist} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value">
                                {planDist.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                            </Pie>
                            <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                        {planDist.map(p => (
                            <div key={p.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: p.color }} />
                                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{p.name}</span>
                                </div>
                                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{loading ? '...' : `${p.value}%`}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Gyms - REAL DATA */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Building2 size={15} color="var(--accent)" /> أحدث الجيمات المنضمة
                    </h3>
                    <a href="/super-admin/gyms" style={{ fontSize: '13px', color: 'var(--accent)', textDecoration: 'none', fontWeight: '600' }}>عرض الكل ←</a>
                </div>
                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={22} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr><th>الجيم</th><th>المالك</th><th>الباقة</th><th>الحالة</th><th>تاريخ الانضمام</th></tr>
                        </thead>
                        <tbody>
                            {recentGyms.map((gym: any, i) => {
                                const planKey = gym.plan?.name_en || gym.plan?.name_ar || gym.plan?.name || (typeof gym.plan === 'string' ? gym.plan : 'Pro');
                                const status = gym.status ?? 'ACTIVE';
                                const statusLabel: Record<string, string> = { ACTIVE: 'نشط', SUSPENDED: 'معلق', CANCELLED: 'ملغي', INACTIVE: 'غير نشط' };
                                const statusCls: Record<string, string> = { ACTIVE: 'badge-green', SUSPENDED: 'badge-yellow', CANCELLED: 'badge-red', INACTIVE: 'badge-yellow' };
                                return (
                                    <tr key={gym.id ?? i}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: 'linear-gradient(135deg, rgba(16,185,129,0.3), rgba(59,130,246,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: 'var(--accent-light)' }}>
                                                    {(gym.name ?? 'G').charAt(0)}
                                                </div>
                                                <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{gym.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>
                                            {gym.users?.[0] ? `${gym.users[0].firstName} ${gym.users[0].lastName}` : '—'}
                                        </td>
                                        <td><span className={`badge ${PLAN_MAP[planKey] ?? 'badge-yellow'}`}>{planKey}</span></td>
                                        <td><span className={`badge ${statusCls[status] ?? 'badge-yellow'}`}>● {statusLabel[status] ?? status}</span></td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                                            {gym.createdAt ? new Date(gym.createdAt).toLocaleDateString('ar-EG') : '—'}
                                        </td>
                                    </tr>
                                );
                            })}
                            {!recentGyms.length && (
                                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>لا توجد جيمات مسجلة</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
