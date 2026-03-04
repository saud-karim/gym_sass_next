'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

const LOGS = [
    { id: 'LOG-001', action: 'GYM_CREATED', user: 'Super Admin', target: 'Iron House', ip: '192.168.1.1', date: '2026-02-27 21:30:15' },
    { id: 'LOG-002', action: 'GYM_SUSPENDED', user: 'Super Admin', target: 'PowerZone', ip: '192.168.1.1', date: '2026-02-27 19:12:04' },
    { id: 'LOG-003', action: 'PLAN_UPDATED', user: 'Super Admin', target: 'Pro Plan', ip: '192.168.1.1', date: '2026-02-27 17:45:22' },
    { id: 'LOG-004', action: 'NOTIFICATION_SENT', user: 'Super Admin', target: 'جميع الجيمات', ip: '192.168.1.1', date: '2026-02-26 14:20:00' },
    { id: 'LOG-005', action: 'FEATURE_TOGGLED', user: 'Super Admin', target: 'AI Diet - تفعيل', ip: '192.168.1.1', date: '2026-02-26 11:05:33' },
    { id: 'LOG-006', action: 'INVOICE_SENT', user: 'Super Admin', target: 'FlexGym', ip: '192.168.1.1', date: '2026-02-25 16:30:11' },
    { id: 'LOG-007', action: 'TICKET_RESOLVED', user: 'Super Admin', target: 'TKT-004', ip: '192.168.1.1', date: '2026-02-24 13:22:45' },
    { id: 'LOG-008', action: 'GYM_CREATED', user: 'Super Admin', target: 'GymMaster', ip: '192.168.1.1', date: '2026-02-23 10:00:00' },
    { id: 'LOG-009', action: 'PLAN_CREATED', user: 'Super Admin', target: 'Enterprise Plan', ip: '192.168.1.1', date: '2026-02-22 09:15:30' },
    { id: 'LOG-010', action: 'GYM_CANCELLED', user: 'Super Admin', target: 'Body Evolution', ip: '192.168.1.1', date: '2026-02-20 08:45:18' },
];

const ACTION_META: Record<string, { label: string; cls: string; emoji: string }> = {
    GYM_CREATED: { label: 'إنشاء جيم', cls: 'badge-green', emoji: '🏢' },
    GYM_SUSPENDED: { label: 'تعليق جيم', cls: 'badge-yellow', emoji: '⏸️' },
    GYM_CANCELLED: { label: 'إلغاء جيم', cls: 'badge-red', emoji: '❌' },
    PLAN_UPDATED: { label: 'تعديل باقة', cls: 'badge-blue', emoji: '📝' },
    PLAN_CREATED: { label: 'إنشاء باقة', cls: 'badge-green', emoji: '💳' },
    NOTIFICATION_SENT: { label: 'إشعار أُرسل', cls: 'badge-blue', emoji: '🔔' },
    FEATURE_TOGGLED: { label: 'تغيير Feature', cls: 'badge-yellow', emoji: '🚩' },
    INVOICE_SENT: { label: 'إرسال فاتورة', cls: 'badge-green', emoji: '📄' },
    TICKET_RESOLVED: { label: 'إغلاق تذكرة', cls: 'badge-green', emoji: '✅' },
};

export default function AuditLogsPage() {
    const [search, setSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('ALL');

    const filtered = LOGS.filter(l => {
        const ms = l.target.toLowerCase().includes(search.toLowerCase()) || l.id.toLowerCase().includes(search.toLowerCase());
        const af = actionFilter === 'ALL' || l.action === actionFilter;
        return ms && af;
    });

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>📋 سجل العمليات (Audit Logs)</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>تتبع كل العمليات المهمة في المنصة</p>
            </div>

            {/* Filters */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '14px 18px', marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                    <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input className="search-bar" style={{ width: '100%', paddingRight: '36px' }} placeholder="بحث باسم الهدف أو رقم السجل..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-secondary)', fontFamily: 'Cairo', fontSize: '12px', padding: '8px 12px', cursor: 'pointer', outline: 'none' }}
                    value={actionFilter}
                    onChange={e => setActionFilter(e.target.value)}
                >
                    <option value="ALL">كل العمليات</option>
                    {Object.entries(ACTION_META).map(([k, v]) => (
                        <option key={k} value={k}>{v.emoji} {v.label}</option>
                    ))}
                </select>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{filtered.length} سجل</div>
            </div>

            {/* Timeline */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                <table className="data-table">
                    <thead>
                        <tr><th>المعرّف</th><th>العملية</th><th>المستخدم</th><th>الهدف</th><th>عنوان IP</th><th>التاريخ والوقت</th></tr>
                    </thead>
                    <tbody>
                        {filtered.map(log => {
                            const meta = ACTION_META[log.action] || { label: log.action, cls: 'badge-blue', emoji: '⚙️' };
                            return (
                                <tr key={log.id}>
                                    <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '12px' }}>{log.id}</td>
                                    <td>
                                        <span className={`badge ${meta.cls}`}>
                                            {meta.emoji} {meta.label}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: '600', color: 'var(--accent-light)' }}>{log.user}</td>
                                    <td style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{log.target}</td>
                                    <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '12px' }}>{log.ip}</td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px', fontFamily: 'monospace' }}>{log.date}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <div style={{ fontSize: '32px', marginBottom: '12px', opacity: 0.4 }}>📋</div>
                        <p>لا توجد نتائج</p>
                    </div>
                )}
            </div>
        </div>
    );
}
