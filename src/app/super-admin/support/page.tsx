'use client';

import { useState } from 'react';
import { MessageSquare, Send, X, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const TICKETS = [
    { id: 'TKT-001', gym: 'Fitness Pro Gym', subject: 'مشكلة في تسجيل الحضور بالـ QR', status: 'OPEN', priority: 'HIGH', created: '2026-02-25', lastUpdate: 'منذ ساعتين' },
    { id: 'TKT-002', gym: 'Iron House', subject: 'الفاتورة الشهرية لا تظهر', status: 'IN_PROGRESS', priority: 'MEDIUM', created: '2026-02-24', lastUpdate: 'منذ 5 ساعات' },
    { id: 'TKT-003', gym: 'PowerZone', subject: 'طلب تمديد فترة التجربة', status: 'OPEN', priority: 'LOW', created: '2026-02-23', lastUpdate: 'منذ يوم' },
    { id: 'TKT-004', gym: 'FlexGym', subject: 'خطأ عند إضافة موظف جديد', status: 'RESOLVED', priority: 'HIGH', created: '2026-02-20', lastUpdate: 'منذ 3 أيام' },
    { id: 'TKT-005', gym: 'EliteCore', subject: 'استفسار عن الترقية لـ Enterprise', status: 'RESOLVED', priority: 'MEDIUM', created: '2026-02-18', lastUpdate: 'منذ أسبوع' },
    { id: 'TKT-006', gym: 'GymMaster', subject: 'طلب تصدير بيانات المشتركين', status: 'IN_PROGRESS', priority: 'LOW', created: '2026-02-26', lastUpdate: 'منذ ساعة' },
];

const STATUS_MAP: Record<string, { label: string; cls: string; icon: any }> = {
    OPEN: { label: 'جديد', cls: 'badge-blue', icon: AlertCircle },
    IN_PROGRESS: { label: 'قيد المعالجة', cls: 'badge-yellow', icon: Clock },
    RESOLVED: { label: 'مغلق', cls: 'badge-green', icon: CheckCircle },
};

const PRIORITY_MAP: Record<string, { label: string; cls: string }> = {
    HIGH: { label: 'عالي', cls: 'badge-red' },
    MEDIUM: { label: 'متوسط', cls: 'badge-yellow' },
    LOW: { label: 'منخفض', cls: 'badge-blue' },
};

export default function SupportPage() {
    const [filter, setFilter] = useState('ALL');
    const [selected, setSelected] = useState<typeof TICKETS[0] | null>(null);
    const [reply, setReply] = useState('');

    const filtered = filter === 'ALL' ? TICKETS : TICKETS.filter(t => t.status === filter);
    const counts = { OPEN: TICKETS.filter(t => t.status === 'OPEN').length, IN_PROGRESS: TICKETS.filter(t => t.status === 'IN_PROGRESS').length, RESOLVED: TICKETS.filter(t => t.status === 'RESOLVED').length };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>🎧 الدعم الفني</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>إدارة تذاكر دعم الجيمات</p>
            </div>

            {/* Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
                {[
                    { label: 'تذاكر جديدة', value: counts.OPEN, color: '#3b82f6', icon: '🔵' },
                    { label: 'قيد المعالجة', value: counts.IN_PROGRESS, color: '#f59e0b', icon: '🟡' },
                    { label: 'مغلقة', value: counts.RESOLVED, color: '#10b981', icon: '🟢' },
                ].map((s, i) => (
                    <div key={i} className="stat-card" style={{ padding: '18px', cursor: 'pointer' }} onClick={() => setFilter(i === 0 ? 'OPEN' : i === 1 ? 'IN_PROGRESS' : 'RESOLVED')}>
                        <span style={{ fontSize: '20px' }}>{s.icon}</span>
                        <div style={{ fontSize: '28px', fontWeight: '800', color: s.color, marginTop: '8px' }}>{s.value}</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: '6px', marginBottom: '20px' }}>
                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(s => (
                    <button key={s} onClick={() => setFilter(s)} style={{
                        padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontFamily: 'Cairo', fontWeight: '600',
                        border: filter === s ? 'none' : '1px solid var(--border)',
                        background: filter === s ? 'var(--accent)' : 'transparent',
                        color: filter === s ? 'white' : 'var(--text-secondary)', transition: 'all 0.2s',
                    }}>
                        {{ ALL: 'الكل', OPEN: 'جديد', IN_PROGRESS: 'قيد المعالجة', RESOLVED: 'مغلق' }[s]}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: '16px' }}>
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                    <table className="data-table">
                        <thead><tr><th>رقم التذكرة</th><th>الجيم</th><th>الموضوع</th><th>الأولوية</th><th>الحالة</th><th>آخر تحديث</th></tr></thead>
                        <tbody>
                            {filtered.map(t => {
                                const StatusIcon = STATUS_MAP[t.status].icon;
                                return (
                                    <tr key={t.id} style={{ cursor: 'pointer', background: selected?.id === t.id ? 'rgba(16,185,129,0.05)' : 'transparent' }} onClick={() => setSelected(selected?.id === t.id ? null : t)}>
                                        <td style={{ fontFamily: 'monospace', color: 'var(--accent)', fontSize: '13px', fontWeight: '600' }}>{t.id}</td>
                                        <td style={{ fontWeight: '600' }}>{t.gym}</td>
                                        <td style={{ color: 'var(--text-secondary)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.subject}</td>
                                        <td><span className={`badge ${PRIORITY_MAP[t.priority].cls}`}>{PRIORITY_MAP[t.priority].label}</span></td>
                                        <td><span className={`badge ${STATUS_MAP[t.status].cls}`}>● {STATUS_MAP[t.status].label}</span></td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{t.lastUpdate}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {selected && (
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <div style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: '600', marginBottom: '4px' }}>{selected.id}</div>
                                <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)' }}>{selected.subject}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>من: {selected.gym}</div>
                            </div>
                            <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <div style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '14px' }}>
                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                مرحباً، لدينا مشكلة في {selected.subject.toLowerCase()}. نرجو المساعدة في أقرب وقت. شكراً.
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {['IN_PROGRESS', 'RESOLVED'].map(s => (
                                <button key={s} style={{
                                    padding: '6px 12px', borderRadius: '7px', border: '1px solid var(--border)',
                                    background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer',
                                    fontFamily: 'Cairo', fontSize: '11px', fontWeight: '600',
                                }}>
                                    تغيير إلى: {{ IN_PROGRESS: 'قيد المعالجة', RESOLVED: 'مغلق' }[s]}
                                </button>
                            ))}
                        </div>
                        <div>
                            <textarea
                                style={{ ...({} as any), width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-primary)', fontFamily: 'Cairo', fontSize: '13px', padding: '12px', resize: 'vertical', minHeight: '90px', outline: 'none' }}
                                placeholder="اكتب ردك هنا..."
                                value={reply}
                                onChange={e => setReply(e.target.value)}
                            />
                            <button
                                onClick={() => { toast.success('تم الإرسال! (mock)'); setReply(''); }}
                                disabled={!reply.trim()}
                                style={{
                                    marginTop: '10px', width: '100%', padding: '10px', borderRadius: '10px',
                                    background: reply.trim() ? 'linear-gradient(135deg, #10b981, #059669)' : 'var(--border)',
                                    border: 'none', color: 'white', cursor: reply.trim() ? 'pointer' : 'not-allowed',
                                    fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
                                }}
                            >
                                <Send size={14} /> إرسال الرد
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
