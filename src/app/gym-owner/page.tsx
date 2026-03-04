'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
    Users, CreditCard, TrendingUp, Wallet, Building2, UserCheck,
    ArrowUpRight, ArrowDownRight, RefreshCw, Dumbbell, CalendarDays,
} from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer,
} from 'recharts';
import { analyticsApi } from '@/lib/api';

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 14px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '4px' }}>{label}</p>
            {payload.map((p: any, i: number) => (
                <p key={i} style={{ color: p.color, fontWeight: '700', fontSize: '14px' }}>
                    {p.name === 'revenue' || p.name === 'amount' ? `₪${Number(p.value).toLocaleString()}` : p.value}
                </p>
            ))}
        </div>
    );
};

function getLast6Months() {
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push({
            label: MONTHS_AR[d.getMonth()],
            start: new Date(d.getFullYear(), d.getMonth(), 1).toISOString(),
            end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString(),
        });
    }
    return result;
}

export default function GymOwnerDashboard() {
    const { user } = useAuthStore();
    const [dashboard, setDashboard] = useState<any>(null);
    const [revenueChart, setRevenueChart] = useState<any[]>([]);
    const [memberAnalytics, setMemberAnalytics] = useState<any>(null);
    const [bestPackages, setBestPackages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        if (!user?.tenantId) { setLoading(false); return; }
        setLoading(true);
        const tid = user.tenantId.toString();
        try {
            const now = new Date();
            const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();
            const yearEnd = now.toISOString();

            const [dashRes, revenueRes, memberRes, packagesRes] = await Promise.all([
                analyticsApi.getDashboard(tid),
                analyticsApi.getRevenue(tid, yearStart, yearEnd),
                analyticsApi.getMembers(tid),
                analyticsApi.getBestPackages(tid),
            ]);

            setDashboard(dashRes.data);
            setMemberAnalytics(memberRes.data);
            setBestPackages(packagesRes.data ?? []);

            // Build monthly revenue chart from daily data
            const months = getLast6Months();
            const dailyMap: Record<string, number> = {};
            (revenueRes.data?.dailyRevenue ?? []).forEach((d: any) => {
                dailyMap[d.date] = (dailyMap[d.date] || 0) + d.amount;
            });
            const chart = months.map(m => {
                const mStart = m.start.split('T')[0];
                const mEnd = m.end.split('T')[0];
                const rev = Object.entries(dailyMap)
                    .filter(([date]) => date >= mStart && date <= mEnd)
                    .reduce((s, [, v]) => s + v, 0);
                return { month: m.label, amount: rev };
            });
            setRevenueChart(chart);
        } catch (e) {
            console.error(e);
        } finally { setLoading(false); }
    }, [user?.tenantId]);

    useEffect(() => { load(); }, [load]);

    const d = dashboard ?? {};
    const CARDS = [
        { label: 'إجمالي المشتركين', value: d.totalMembers ?? '—', change: '', up: true, icon: Users, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
        { label: 'اشتراكات نشطة', value: d.activeSubscriptions ?? '—', change: '', up: true, icon: CreditCard, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
        { label: 'إيرادات الشهر', value: d.monthlyRevenue != null ? `₪${Number(d.monthlyRevenue).toLocaleString()}` : '—', change: '', up: true, icon: Wallet, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
        { label: 'إيرادات السنة', value: d.yearlyRevenue != null ? `₪${Number(d.yearlyRevenue).toLocaleString()}` : '—', change: '', up: true, icon: TrendingUp, color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
        { label: 'الفروع', value: d.totalBranches ?? '—', change: '', up: true, icon: Building2, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
        { label: 'الموظفين', value: d.totalEmployees ?? '—', change: '', up: true, icon: UserCheck, color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
        { label: 'حضور اليوم', value: d.todayAttendance ?? '—', change: '', up: true, icon: CalendarDays, color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' },
        { label: 'معدل الاحتفاظ', value: memberAnalytics?.retentionRate != null ? `${memberAnalytics.retentionRate}%` : '—', change: '', up: true, icon: TrendingUp, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
    ];

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>أهلاً، {user?.name} 👋</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>لوحة تحكم الجيم</p>
                </div>
                <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontFamily: 'Cairo' }}>
                    <RefreshCw size={13} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    تحديث
                </button>
            </div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' }}>
                {CARDS.map((c, i) => {
                    const Icon = c.icon;
                    return (
                        <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.06}s` }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
                                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon size={19} color={c.color} />
                                </div>
                                {c.change && (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '12px', fontWeight: '600', color: c.up ? '#34d399' : '#f87171' }}>
                                        {c.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{c.change}
                                    </span>
                                )}
                            </div>
                            <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>
                                {loading ? '...' : c.value}
                            </div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{c.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '24px' }}>
                {/* Revenue Chart - Real */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingUp size={15} color="var(--accent)" /> الإيرادات الشهرية
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={revenueChart}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,74,0.6)" />
                            <XAxis dataKey="month" tick={{ fill: '#8b98b1', fontSize: 11, fontFamily: 'Cairo' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#8b98b1', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v / 1000}K`} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey="amount" name="amount" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Best Packages - Real */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Dumbbell size={15} color="#f59e0b" /> أكثر الباقات مبيعاً
                    </h3>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                            <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto', display: 'block' }} />
                        </div>
                    ) : bestPackages.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {bestPackages.slice(0, 5).map((pkg: any, i: number) => {
                                const name = pkg.subscriptionType?.name_ar || pkg.subscriptionType?.name_en || `باقة ${i + 1}`;
                                const count: number = pkg.count ?? 0;
                                const max = bestPackages[0]?.count ?? 1;
                                return (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '600' }}>{name}</span>
                                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{count} مشترك</span>
                                        </div>
                                        <div style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ height: '100%', width: `${(count / max) * 100}%`, background: `hsl(${160 - i * 25},70%,50%)`, borderRadius: '4px', transition: 'width 0.8s ease' }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)', fontSize: '13px' }}>لا توجد اشتراكات بعد</div>
                    )}
                </div>
            </div>

            {/* Member Analytics + Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                {/* Member analytics */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={15} color="#3b82f6" /> تحليلات الأعضاء
                    </h3>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>
                            <RefreshCw size={18} style={{ animation: 'spin 1s linear infinite', margin: '0 auto', display: 'block' }} />
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            {[
                                { label: 'LTV متوسط', value: memberAnalytics?.averageLTV != null ? `₪${Number(memberAnalytics.averageLTV).toFixed(0)}` : '—', color: '#10b981' },
                                { label: 'معدل الإلغاء', value: memberAnalytics?.churnRate != null ? `${memberAnalytics.churnRate}%` : '—', color: '#f87171' },
                                { label: 'معدل الاحتفاظ', value: memberAnalytics?.retentionRate != null ? `${memberAnalytics.retentionRate}%` : '—', color: '#3b82f6' },
                                { label: 'الاشتراكات المنتهية', value: d.expiredSubscriptions ?? '—', color: '#f59e0b' },
                            ].map((m, i) => (
                                <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '14px' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: m.color, marginBottom: '4px' }}>{m.value}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{m.label}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CalendarDays size={15} color="var(--accent)" /> إجراءات سريعة
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {[
                            { label: 'إضافة مشترك', href: '/gym-owner/members', icon: Users, color: '#10b981' },
                            { label: 'تسجيل دفعة', href: '/gym-owner/payments', icon: Wallet, color: '#3b82f6' },
                            { label: 'تسجيل حضور', href: '/gym-owner/attendance', icon: CalendarDays, color: '#a78bfa' },
                            { label: 'المصروفات', href: '/gym-owner/expenses', icon: TrendingUp, color: '#f59e0b' },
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
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
