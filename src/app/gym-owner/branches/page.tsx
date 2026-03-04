'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { branchesApi, employeesApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Plus, Building2, MapPin, Phone, RefreshCw, X, Users, BarChart2 } from 'lucide-react';

export default function BranchesPage() {
    const { user } = useAuthStore();
    const [branches, setBranches] = useState<any[]>([]);
    const [managers, setManagers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name_en: '', name_ar: '', address: '', phone: '', managerId: '' });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            const [bRes, eRes] = await Promise.all([
                branchesApi.getAll(params),
                employeesApi.getAll({ ...params, role: 'BRANCH_MANAGER' }),
            ]);
            setBranches(bRes.data?.data ?? bRes.data ?? []);
            setManagers(eRes.data?.data ?? eRes.data ?? []);
        } catch { setBranches([]); }
        finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await branchesApi.create({ ...form, tenantId: user?.tenantId, managerId: form.managerId ? +form.managerId : undefined });
            await load(); setShowModal(false);
            toast.success('تم إضافة الفرع بنجاح');
            setForm({ name_en: '', name_ar: '', address: '', phone: '', managerId: '' });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><Building2 size={22} color="var(--accent)" /> الفروع</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{branches.length} فرع</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                        <Plus size={14} /> فرع جديد
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                    {branches.map((branch: any) => (
                        <div key={branch.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px', transition: 'all 0.25s' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(16,185,129,0.4)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Building2 size={20} color="var(--accent)" />
                                </div>
                                <span className="badge badge-green" style={{ fontSize: '11px' }}>نشط</span>
                            </div>
                            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>{branch.name_ar || branch.name_en || branch.name}</h3>
                            {branch.name_en && branch.name_ar && <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>{branch.name_en}</div>}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                                {branch.address && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        <MapPin size={12} />{branch.address}
                                    </div>
                                )}
                                {branch.phone && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: 'var(--text-secondary)', direction: 'ltr', justifyContent: 'flex-end' }}>
                                        <Phone size={12} />{branch.phone}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
                                <div style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                                        <Users size={11} /> مشتركين
                                    </div>
                                    <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)' }}>{branch._count?.members ?? '—'}</div>
                                </div>
                                <div style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                                        <BarChart2 size={11} /> موظفين
                                    </div>
                                    <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)' }}>{branch._count?.employees ?? '—'}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {!branches.length && (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                            <Building2 size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                            <p>لا توجد فروع مضافة</p>
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Building2 size={16} color="var(--accent)" /> إضافة فرع جديد</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الاسم بالعربي *</label>
                                    <input className="input-dark" placeholder="الفرع الرئيسي" value={form.name_ar} onChange={e => setForm(p => ({ ...p, name_ar: e.target.value }))} required style={{ direction: 'rtl' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الاسم بالإنجليزية *</label>
                                    <input className="input-dark" placeholder="Main Branch" value={form.name_en} onChange={e => setForm(p => ({ ...p, name_en: e.target.value }))} required style={{ direction: 'ltr' }} />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>العنوان</label>
                                <input className="input-dark" placeholder="123 شارع التحرير، القاهرة" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>رقم الجوال</label>
                                <input className="input-dark" placeholder="01xxxxxxxxx" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                            </div>
                            {managers.length > 0 && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>مدير الفرع (اختياري)</label>
                                    <select className="input-dark" value={form.managerId} onChange={e => setForm(p => ({ ...p, managerId: e.target.value }))}>
                                        <option value="">بدون مدير</option>
                                        {managers.map((m: any) => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                                    </select>
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>{saving ? 'جاري الإضافة...' : 'إضافة الفرع'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
