'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { membersApi } from '@/lib/api';
import { Users, Search, RefreshCw, Dumbbell, Apple, X } from 'lucide-react';

export default function CoachMembersPage() {
    const { user } = useAuthStore();
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState<any>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.id) params.coachId = user.id;
            if (user?.tenantId) params.tenantId = user.tenantId;
            const res = await membersApi.getAll(params);
            setMembers(res.data?.data ?? res.data ?? []);
        } catch { setMembers([]); } finally { setLoading(false); }
    }, [user?.id, user?.tenantId]);

    useEffect(() => { load(); }, [load]);

    const filtered = members.filter(m => {
        const name = `${m.firstName} ${m.lastName}`.toLowerCase();
        return name.includes(search.toLowerCase()) || (m.phone ?? '').includes(search);
    });

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Users size={20} color="var(--accent)" /> متدربيني
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
                        {loading ? '...' : `${members.length} متدرب`}
                    </p>
                </div>
                <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontFamily: 'Cairo' }}>
                    <RefreshCw size={13} style={loading ? { animation: 'spin 1s linear infinite' } : {}} /> تحديث
                </button>
            </div>

            {/* Search */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '14px 16px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Search size={14} color="var(--text-secondary)" />
                <input
                    className="search-bar"
                    style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none' }}
                    placeholder="بحث بالاسم أو رقم الجوال..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Members Table */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>المتدرب</th>
                                <th>الجوال</th>
                                <th>الهدف</th>
                                <th>الوزن</th>
                                <th>الطول</th>
                                <th>تفاصيل</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((m: any) => (
                                <tr key={m.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: '#fbbf24' }}>
                                                {m.firstName?.[0]}{m.lastName?.[0]}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '14px' }}>{m.firstName} {m.lastName}</div>
                                                {m.email && <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{m.email}</div>}
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>{m.phone || '—'}</td>
                                    <td>
                                        {m.goal ? <span className="badge badge-yellow" style={{ fontSize: '11px' }}>{m.goal}</span> : '—'}
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{m.weight ? `${m.weight} كجم` : '—'}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{m.height ? `${m.height} سم` : '—'}</td>
                                    <td>
                                        <button onClick={() => setSelected(m)} style={{ background: 'rgba(16,185,129,0.1)', border: 'none', borderRadius: '8px', cursor: 'pointer', padding: '6px 12px', color: 'var(--accent)', fontSize: '12px', fontFamily: 'Cairo', fontWeight: '600' }}>
                                            عرض
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {!filtered.length && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                                        <Users size={36} style={{ margin: '0 auto 10px', opacity: 0.3, display: 'block' }} />
                                        {search ? 'لا توجد نتائج للبحث' : 'لا يوجد متدربون محددون'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Member details modal */}
            {selected && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
                    <div className="modal-box" style={{ maxWidth: '480px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Users size={16} color="var(--accent)" /> بيانات المتدرب
                            </h2>
                            <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Avatar + name */}
                        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: '800', color: '#fbbf24', margin: '0 auto 10px' }}>
                                {selected.firstName?.[0]}{selected.lastName?.[0]}
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>{selected.firstName} {selected.lastName}</div>
                            {selected.goal && <span className="badge badge-yellow" style={{ marginTop: '6px', display: 'inline-block' }}>{selected.goal}</span>}
                        </div>

                        {/* Info grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                            {[
                                { label: 'الجوال', value: selected.phone },
                                { label: 'البريد', value: selected.email },
                                { label: 'الوزن', value: selected.weight ? `${selected.weight} كجم` : null },
                                { label: 'الطول', value: selected.height ? `${selected.height} سم` : null },
                                { label: 'تاريخ الميلاد', value: selected.birthDate ? new Date(selected.birthDate).toLocaleDateString('ar-EG') : null },
                                { label: 'انضم في', value: selected.createdAt ? new Date(selected.createdAt).toLocaleDateString('ar-EG') : null },
                            ].filter(i => i.value).map((info, i) => (
                                <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '12px' }}>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{info.label}</div>
                                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{info.value}</div>
                                </div>
                            ))}
                        </div>

                        {/* Quick links */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <a href="/coach/workouts" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(16,185,129,0.1)', borderRadius: '10px', padding: '12px', textDecoration: 'none', color: 'var(--accent)', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600' }}>
                                <Dumbbell size={15} /> برامج التمرين
                            </a>
                            <a href="/coach/diets" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(59,130,246,0.1)', borderRadius: '10px', padding: '12px', textDecoration: 'none', color: '#60a5fa', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600' }}>
                                <Apple size={15} /> الخطط الغذائية
                            </a>
                        </div>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
