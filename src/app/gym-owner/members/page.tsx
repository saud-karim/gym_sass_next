'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { membersApi, subscriptionsApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { customConfirm } from '@/lib/confirmDialog';
import { Plus, Search, Eye, Edit2, Trash2, X, RefreshCw } from 'lucide-react';

const GOAL_MAP: Record<string, string> = {
    WEIGHT_LOSS: 'تخسيس', MUSCLE_GAIN: 'بناء عضل',
    ENDURANCE: 'تحمل', GENERAL_FITNESS: 'لياقة عامة',
};
const GENDER_MAP: Record<string, string> = { MALE: 'ذكر', FEMALE: 'أنثى' };

export default function MembersPage() {
    const { user } = useAuthStore();
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [subTypes, setSubTypes] = useState<any[]>([]);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '', phone: '',
        password: 'Member123!', gender: 'MALE', goal: 'GENERAL_FITNESS',
        height: '', weight: '', subscriptionTypeId: '',
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            if (user?.role === 'BRANCH_MANAGER' && user?.branchId) params.branchId = user.branchId;
            const [mRes, stRes] = await Promise.all([
                membersApi.getAll(params),
                subscriptionsApi.getTypes(user?.tenantId ? { tenantId: user.tenantId } : {}),
            ]);
            setMembers(mRes.data?.data ?? mRes.data ?? []);
            setSubTypes(stRes.data?.data ?? stRes.data ?? []);
        } catch { setMembers([]); }
        finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const filtered = members.filter(m =>
        `${m.firstName} ${m.lastName} ${m.phone} ${m.email}`.toLowerCase().includes(search.toLowerCase())
    );

    const handleSearch = async (q: string) => {
        setSearch(q);
        if (q.length >= 2 && user?.tenantId) {
            try {
                const res = await membersApi.search(q);
                setMembers(res.data?.data ?? res.data ?? []);
            } catch { }
        } else if (!q) { load(); }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            const body: any = {
                ...form,
                tenantId: user?.tenantId,
                branchId: user?.branchId,
                height: form.height ? +form.height : undefined,
                weight: form.weight ? +form.weight : undefined,
            };
            await membersApi.create(body);
            toast.success('تم إضافة المشترك بنجاح');
            setShowModal(false);
            setForm({ firstName: '', lastName: '', email: '', phone: '', password: 'Member123!', gender: 'MALE', goal: 'GENERAL_FITNESS', height: '', weight: '', subscriptionTypeId: '' });
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'خطأ في الإضافة');
        } finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!(await customConfirm('هل تريد حذف هذا المشترك؟'))) return;
        try { await membersApi.delete(id); await load(); toast.success('تم الحذف'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'لا يمكن الحذف'); }
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>👥 المشتركين</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{members.length} مشترك مسجل</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{
                        display: 'flex', alignItems: 'center', gap: '7px',
                        background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none',
                        borderRadius: '10px', color: 'white', cursor: 'pointer',
                        fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px',
                    }}>
                        <Plus size={14} /> مشترك جديد
                    </button>
                </div>
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '16px', maxWidth: '380px' }}>
                <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input className="search-bar" style={{ width: '100%', paddingRight: '36px' }}
                    placeholder="ابحث بالاسم أو الجوال أو الإيميل..."
                    value={search} onChange={e => handleSearch(e.target.value)} />
            </div>

            {/* Table */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={28} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                        <p>جاري التحميل...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr><th>المشترك</th><th>الجوال</th><th>الجنس</th><th>الهدف</th><th>الوزن</th><th>الطول</th><th>الإجراءات</th></tr>
                        </thead>
                        <tbody>
                            {filtered.map((m: any) => (
                                <tr key={m.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg,rgba(16,185,129,0.25),rgba(59,130,246,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: 'var(--accent-light)', flexShrink: 0 }}>
                                                {m.firstName?.[0]}{m.lastName?.[0]}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{m.firstName} {m.lastName}</div>
                                                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{m.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>{m.phone}</td>
                                    <td>{GENDER_MAP[m.gender] ?? m.gender}</td>
                                    <td><span className="badge badge-green" style={{ fontSize: '11px' }}>{GOAL_MAP[m.goal] ?? m.goal}</span></td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{m.weight ? `${m.weight} كجم` : '—'}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{m.height ? `${m.height} سم` : '—'}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '5px' }}>
                                            <button title="عرض" style={{ background: 'rgba(59,130,246,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#60a5fa' }}><Eye size={13} /></button>
                                            <button title="تعديل" style={{ background: 'rgba(16,185,129,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#34d399' }}><Edit2 size={13} /></button>
                                            <button title="حذف" onClick={() => handleDelete(m.id)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#f87171' }}><Trash2 size={13} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!filtered.length && !loading && (
                                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>لا يوجد مشتركين</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box" style={{ maxWidth: '560px', maxHeight: '85vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)' }}>➕ إضافة مشترك جديد</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                {[
                                    { key: 'firstName', label: 'الاسم الأول', ph: 'أحمد' },
                                    { key: 'lastName', label: 'الاسم الأخير', ph: 'محمد' },
                                    { key: 'email', label: 'الإيميل', ph: 'ahmed@gym.com', type: 'email' },
                                    { key: 'phone', label: 'الجوال', ph: '01xxxxxxxxx' },
                                    { key: 'height', label: 'الطول (سم)', ph: '175' },
                                    { key: 'weight', label: 'الوزن (كجم)', ph: '80' },
                                ].map(f => (
                                    <div key={f.key}>
                                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>{f.label}</label>
                                        <input className="input-dark" type={f.type || 'text'} placeholder={f.ph}
                                            value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                            required={['firstName', 'lastName', 'email', 'phone'].includes(f.key)} />
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الجنس</label>
                                    <select className="input-dark" value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}>
                                        <option value="MALE">ذكر</option><option value="FEMALE">أنثى</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الهدف</label>
                                    <select className="input-dark" value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))}>
                                        <option value="WEIGHT_LOSS">تخسيس</option>
                                        <option value="MUSCLE_GAIN">بناء عضل</option>
                                        <option value="ENDURANCE">تحمل</option>
                                        <option value="GENERAL_FITNESS">لياقة عامة</option>
                                    </select>
                                </div>
                            </div>
                            {subTypes.length > 0 && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>نوع الاشتراك (اختياري)</label>
                                    <select className="input-dark" value={form.subscriptionTypeId} onChange={e => setForm(p => ({ ...p, subscriptionTypeId: e.target.value }))}>
                                        <option value="">بدون اشتراك</option>
                                        {subTypes.map((s: any) => (<option key={s.id} value={s.id}>{s.name} - ₪{s.price}</option>))}
                                    </select>
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>
                                    {saving ? 'جاري الإضافة...' : 'إضافة المشترك'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
