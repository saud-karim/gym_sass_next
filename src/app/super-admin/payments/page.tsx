'use client';

import { useState } from 'react';
import { Download, Search, TrendingUp } from 'lucide-react';

const PAYMENTS = [
    { id: 'INV-001', gym: 'Iron House', plan: 'Enterprise', amount: 9800, status: 'PAID', date: '2026-02-01', method: 'Stripe' },
    { id: 'INV-002', gym: 'Fitness Pro Gym', plan: 'Pro', amount: 4500, status: 'PAID', date: '2026-02-03', method: 'Stripe' },
    { id: 'INV-003', gym: 'EliteCore', plan: 'Enterprise', amount: 9800, status: 'PAID', date: '2026-02-05', method: 'Paymob' },
    { id: 'INV-004', gym: 'FlexGym', plan: 'Pro', amount: 4500, status: 'PENDING', date: '2026-02-10', method: 'Stripe' },
    { id: 'INV-005', gym: 'PowerZone', plan: 'Basic', amount: 1200, status: 'FAILED', date: '2026-02-12', method: 'Paymob' },
    { id: 'INV-006', gym: 'GymMaster', plan: 'Pro', amount: 4500, status: 'PAID', date: '2026-02-14', method: 'Stripe' },
    { id: 'INV-007', gym: 'Iron House', plan: 'Enterprise', amount: 9800, status: 'PAID', date: '2026-01-01', method: 'Stripe' },
    { id: 'INV-008', gym: 'FlexGym', plan: 'Pro', amount: 4500, status: 'PAID', date: '2026-01-03', method: 'Stripe' },
];

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    PAID: { label: 'مدفوع', cls: 'badge-green' },
    PENDING: { label: 'معلق', cls: 'badge-yellow' },
    FAILED: { label: 'فشل', cls: 'badge-red' },
};

export default function PaymentsPage() {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const filtered = PAYMENTS.filter(p => {
        const ms = p.gym.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
        const st = statusFilter === 'ALL' || p.status === statusFilter;
        return ms && st;
    });

    const totalPaid = PAYMENTS.filter(p => p.status === 'PAID').reduce((a, p) => a + p.amount, 0);
    const totalPending = PAYMENTS.filter(p => p.status === 'PENDING').reduce((a, p) => a + p.amount, 0);

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>💰 المدفوعات</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>سجل مدفوعات اشتراكات الجيمات</p>
                </div>
                <button style={{
                    display: 'flex', alignItems: 'center', gap: '7px',
                    background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px',
                    color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px',
                }}>
                    <Download size={14} /> تصدير Excel
                </button>
            </div>

            {/* Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {[
                    { label: 'إجمالي المحصّل', value: `₪${totalPaid.toLocaleString()}`, color: '#10b981', icon: '✅' },
                    { label: 'في الانتظار', value: `₪${totalPending.toLocaleString()}`, color: '#f59e0b', icon: '⏳' },
                    { label: 'نمو الشهر', value: '+14.2%', color: '#3b82f6', icon: '📈' },
                ].map((s, i) => (
                    <div key={i} className="stat-card" style={{ padding: '20px' }}>
                        <div style={{ fontSize: '22px', marginBottom: '8px' }}>{s.icon}</div>
                        <div style={{ fontSize: '26px', fontWeight: '800', color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '14px 18px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                    <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input className="search-bar" style={{ width: '100%', paddingRight: '36px' }} placeholder="بحث بالجيم أو رقم الفاتورة..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    {['ALL', 'PAID', 'PENDING', 'FAILED'].map(s => (
                        <button key={s} onClick={() => setStatusFilter(s)} style={{
                            padding: '6px 12px', borderRadius: '7px', cursor: 'pointer',
                            fontSize: '12px', fontFamily: 'Cairo', fontWeight: '600',
                            border: statusFilter === s ? 'none' : '1px solid var(--border)',
                            background: statusFilter === s ? 'var(--accent)' : 'transparent',
                            color: statusFilter === s ? 'white' : 'var(--text-secondary)',
                            transition: 'all 0.2s',
                        }}>
                            {{ ALL: 'الكل', PAID: 'مدفوع', PENDING: 'معلق', FAILED: 'فشل' }[s]}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                <table className="data-table">
                    <thead>
                        <tr><th>رقم الفاتورة</th><th>الجيم</th><th>الباقة</th><th>المبلغ</th><th>طريقة الدفع</th><th>الحالة</th><th>التاريخ</th></tr>
                    </thead>
                    <tbody>
                        {filtered.map(p => (
                            <tr key={p.id}>
                                <td style={{ fontFamily: 'monospace', color: 'var(--accent)', fontSize: '13px', fontWeight: '600' }}>{p.id}</td>
                                <td style={{ fontWeight: '600' }}>{p.gym}</td>
                                <td><span className={`badge ${p.plan === 'Enterprise' ? 'badge-blue' : p.plan === 'Pro' ? 'badge-green' : 'badge-yellow'}`}>{p.plan}</span></td>
                                <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>₪{p.amount.toLocaleString()}</td>
                                <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{p.method}</td>
                                <td><span className={`badge ${STATUS_MAP[p.status].cls}`}>● {STATUS_MAP[p.status].label}</span></td>
                                <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{p.date}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
