'use client';

import { useState, useEffect, useCallback } from 'react';
import { Building2, Plus, Search, Ban, Trash2, X, RefreshCw, Users, GitBranch, Eye, CheckCircle } from 'lucide-react';
import { tenantsApi, plansApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { customConfirm } from '@/lib/confirmDialog';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    ACTIVE: { label: 'نشط', cls: 'badge-green' },
    SUSPENDED: { label: 'معلق', cls: 'badge-yellow' },
    CANCELLED: { label: 'ملغي', cls: 'badge-red' },
    INACTIVE: { label: 'غير نشط', cls: 'badge-yellow' },
};

const PLAN_MAP: Record<string, string> = {
    basic: 'badge-yellow', Basic: 'badge-yellow',
    pro: 'badge-green', Pro: 'badge-green',
    enterprise: 'badge-blue', Enterprise: 'badge-blue',
};

interface GymFormData {
    name: string; email: string; phone: string;
    ownerFirstName: string; ownerLastName: string; ownerPassword: string;
    planId: string; subscriptionEnd: string;
}

export default function GymsPage() {
    const [gyms, setGyms] = useState<any[]>([]);
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showModal, setShowModal] = useState(false);
    const defaultSub = new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0];
    const [form, setForm] = useState<GymFormData>({ name: '', email: '', phone: '', ownerFirstName: '', ownerLastName: '', ownerPassword: '', planId: '', subscriptionEnd: defaultSub });
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [tenantsRes, plansRes] = await Promise.all([
                tenantsApi.getAll({ page: 1, limit: 100 }),
                plansApi.getAll(),
            ]);
            setGyms(tenantsRes.data?.data ?? tenantsRes.data?.tenants ?? tenantsRes.data ?? []);
            const pl = plansRes.data?.data ?? plansRes.data ?? [];
            setPlans(pl);
            if (pl.length > 0) setForm(prev => ({ ...prev, planId: pl[0].id.toString() }));
        } catch { setGyms([]); } finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    const filtered = gyms.filter(g => {
        const name = (g.name ?? '').toLowerCase();
        const owner = `${g.owner?.firstName ?? ''} ${g.owner?.lastName ?? ''}`.toLowerCase();
        const matchSearch = name.includes(search.toLowerCase()) || owner.includes(search.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || (g.status ?? 'ACTIVE') === statusFilter;
        return matchSearch && matchStatus;
    });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await tenantsApi.create({
                name: form.name,
                email: form.email,
                phone: form.phone,
                ownerFirstName: form.ownerFirstName,
                ownerLastName: form.ownerLastName,
                ownerPassword: form.ownerPassword,
                planId: +form.planId,
                subscriptionEnd: form.subscriptionEnd,
            });
            await load();
            setShowModal(false);
            const defaultSub = new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0];
            setForm({ name: '', email: '', phone: '', ownerFirstName: '', ownerLastName: '', ownerPassword: '', planId: plans[0]?.id?.toString() ?? '', subscriptionEnd: defaultSub });
            toast.success('تم إنشاء الجيم بنجاح');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'خطأ في إنشاء الجيم');
        } finally { setSaving(false); }
    };

    const handleSuspend = async (id: string) => {
        if (!(await customConfirm('تعليق هذا الجيم؟'))) return;
        try { await tenantsApi.suspend(id); await load(); toast.success('تم تعليق الجيم'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    const handleActivate = async (id: string) => {
        if (!(await customConfirm('هل أنت متأكد من تنشيط هذا الجيم؟'))) return;
        try { await tenantsApi.activate(id); await load(); toast.success('تم تنشيط الجيم بنجاح'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    const handleDelete = async (id: string) => {
        if (!(await customConfirm('حذف هذا الجيم نهائياً؟ لا يمكن التراجع.'))) return;
        try { await tenantsApi.delete(id); await load(); toast.success('تم الحذف بنجاح'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Building2 size={22} color="var(--accent)" /> إدارة الجيمات
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
                        {loading ? '...' : `${gyms.length} جيم مسجل في المنصة`}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: '12px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '14px', fontWeight: '600', padding: '11px 20px', boxShadow: '0 4px 14px rgba(16,185,129,0.3)' }}>
                        <Plus size={16} /> إضافة جيم جديد
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '16px 20px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                    <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input className="search-bar" style={{ width: '100%', paddingRight: '36px' }} placeholder="بحث باسم الجيم أو المالك..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {['ALL', 'ACTIVE', 'SUSPENDED', 'CANCELLED'].map(s => (
                        <button key={s} onClick={() => setStatusFilter(s)} style={{ padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontFamily: 'Cairo', fontWeight: '600', border: statusFilter === s ? 'none' : '1px solid var(--border)', background: statusFilter === s ? 'var(--accent)' : 'transparent', color: statusFilter === s ? 'white' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                            {{ ALL: 'الكل', ACTIVE: 'نشط', SUSPENDED: 'معلق', CANCELLED: 'ملغي' }[s]}
                        </button>
                    ))}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginRight: 'auto' }}>{filtered.length} نتيجة</div>
            </div>

            {/* Table */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>الجيم</th><th>المالك</th><th>الباقة</th><th>الحالة</th>
                                <th>الأعضاء</th><th>الفروع</th><th>تاريخ الانضمام</th><th>الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((gym: any) => {
                                const status = STATUS_MAP[gym.status ?? 'ACTIVE'] ?? { label: gym.status, cls: 'badge-yellow' };
                                const planKey = gym.plan?.name_en || gym.plan?.name_ar || gym.plan?.name || (typeof gym.plan === 'string' ? gym.plan : 'Pro');
                                return (
                                    <tr key={gym.id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(59,130,246,0.15))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '800', color: 'var(--accent-light)' }}>
                                                    {(gym.name ?? 'G').charAt(0)}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '14px' }}>{gym.name}</div>
                                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{gym.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>
                                            {gym.owner ? `${gym.owner.firstName} ${gym.owner.lastName}` : '—'}
                                        </td>
                                        <td><span className={`badge ${PLAN_MAP[planKey] ?? 'badge-yellow'}`}>{planKey}</span></td>
                                        <td><span className={`badge ${status.cls}`}>● {status.label}</span></td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}>
                                                <Users size={12} color="var(--text-secondary)" />{(gym._count?.members ?? gym.membersCount ?? 0).toLocaleString()}
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <GitBranch size={12} color="var(--text-secondary)" />{gym._count?.branches ?? gym.branchesCount ?? 0}
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                                            {gym.createdAt ? new Date(gym.createdAt).toLocaleDateString('ar-EG') : '—'}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                {gym.status === 'SUSPENDED' ? (
                                                    <button title="تنشيط" onClick={() => handleActivate(gym.id)} style={{ background: 'rgba(16,185,129,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#10b981' }}><CheckCircle size={14} /></button>
                                                ) : (
                                                    <button title="تعليق" onClick={() => handleSuspend(gym.id)} style={{ background: 'rgba(245,158,11,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#fbbf24' }}><Ban size={14} /></button>
                                                )}
                                                <button title="حذف" onClick={() => handleDelete(gym.id)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#f87171' }}><Trash2 size={14} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {!filtered.length && (
                                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
                                    <Building2 size={36} style={{ margin: '0 auto 10px', opacity: 0.3, display: 'block' }} />لا توجد نتائج
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Building2 size={17} color="var(--accent)" /> إضافة جيم جديد
                            </h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
                            {[
                                { key: 'name', label: 'اسم الجيم *', placeholder: 'Fitness Pro Gym' },
                                { key: 'email', label: 'البريد الإلكتروني *', placeholder: 'owner@gym.com', type: 'email' },
                                { key: 'phone', label: 'رقم الجوال *', placeholder: '+201234567890', type: 'tel' },
                            ].map(f => (
                                <div key={f.key}>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>{f.label}</label>
                                    <input className="input-dark" type={f.type || 'text'} placeholder={f.placeholder} value={(form as any)[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} required />
                                </div>
                            ))}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الاسم الأول للمالك *</label>
                                    <input className="input-dark" placeholder="محمد" value={form.ownerFirstName} onChange={e => setForm(p => ({ ...p, ownerFirstName: e.target.value }))} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الاسم الأخير للمالك *</label>
                                    <input className="input-dark" placeholder="أحمد" value={form.ownerLastName} onChange={e => setForm(p => ({ ...p, ownerLastName: e.target.value }))} required />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>كلمة مرور المالك *</label>
                                <input className="input-dark" type="password" placeholder="••••••••" value={form.ownerPassword} onChange={e => setForm(p => ({ ...p, ownerPassword: e.target.value }))} required minLength={6} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الباقة *</label>
                                    <select className="input-dark" value={form.planId} onChange={e => setForm(p => ({ ...p, planId: e.target.value }))} required>
                                        <option value="">اختر...</option>
                                        {plans.map((pl: any) => <option key={pl.id} value={pl.id}>{pl.name_en || pl.name_ar || pl.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>انتهاء الاشتراك *</label>
                                    <input className="input-dark" type="date" value={form.subscriptionEnd} onChange={e => setForm(p => ({ ...p, subscriptionEnd: e.target.value }))} required />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>{saving ? 'جاري الإنشاء...' : 'إنشاء الجيم'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
