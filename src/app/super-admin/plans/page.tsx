'use client';

import { useState, useEffect, useCallback } from 'react';
import { Check, Edit2, Plus, X, Trash2 } from 'lucide-react';
import { plansApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { customConfirm } from '@/lib/confirmDialog';

const DEFAULT_COLORS = ['#60a5fa', '#10b981', '#a78bfa', '#f59e0b', '#ec4899', '#14b8a6'];

const parseI18n = (val: any, lang: 'en' | 'ar') => {
    if (!val) return '';
    const otherLang = lang === 'en' ? 'ar' : 'en';
    if (typeof val === 'string') {
        try {
            const obj = JSON.parse(val);
            if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
                return obj[lang] || obj[otherLang] || val;
            }
            return val;
        } catch {
            return val;
        }
    }
    if (typeof val === 'object') {
        return val[lang] || val[otherLang] || '';
    }
    return String(val);
};

export default function PlansPage() {
    const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState<{
        id?: string;
        name_en: string;
        name_ar: string;
        price: string;
        billingCycle: string;
        maxBranches: string;
        maxMembers: string;
        features: string;
    }>({
        name_en: '', name_ar: '', price: '', billingCycle: 'MONTHLY', maxBranches: '', maxMembers: '', features: ''
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await plansApi.getAll({ headers: { 'x-raw-data': 'true' } });
            console.log('--- PLANS DATA RETURNED FROM API ---', res.data?.data ?? res.data);
            setPlans(res.data?.data ?? res.data ?? []);
        } catch { setPlans([]); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { id, ...dataToSave } = form;
            const data = {
                ...dataToSave,
                price: Number(form.price),
                maxBranches: Number(form.maxBranches),
                maxMembers: Number(form.maxMembers),
                features: JSON.stringify(form.features.split('\n').filter(f => f.trim() !== ''))
            };

            if (form.id) {
                await plansApi.update(form.id, data);
                toast.success('تم التعديل بنجاح');
            } else {
                await plansApi.create(data);
                toast.success('تم إنشاء الباقة بنجاح');
            }
            setShowModal(false);
            load();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'حدث خطأ');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!(await customConfirm('هل أنت متأكد من الحذف؟ لا يمكن التراجع.'))) return;
        try {
            await plansApi.delete(id);
            toast.success('تم الحذف بنجاح');
            load();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'لا يمكن الحذف لوجود جيمات مفعّلة على هذه الباقة');
        }
    };

    const openEdit = (plan: any) => {
        setForm({
            id: plan.id,
            name_en: parseI18n(plan.name_en, 'en'),
            name_ar: parseI18n(plan.name_ar, 'ar'),
            price: plan.price.toString(),
            billingCycle: plan.billingCycle,
            maxBranches: plan.maxBranches.toString(),
            maxMembers: plan.maxMembers.toString(),
            features: (Array.isArray(plan.features) ? plan.features : (typeof plan.features === 'string' ? JSON.parse(plan.features || '[]') : []))
                .map((f: any) => parseI18n(f, 'ar'))
                .join('\n')
        });
        setShowModal(true);
    };

    const openCreate = () => {
        setForm({ name_en: '', name_ar: '', price: '', billingCycle: billing.toUpperCase(), maxBranches: '', maxMembers: '', features: '' });
        setShowModal(true);
    };

    const currentPlans = plans.filter(p => (p.billingCycle || '').toLowerCase() === billing);

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>💳 إدارة الباقات</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>إضافة وتعديل أسعار وميزات باقات الاشتراك من الداتابيز مباشرة</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '4px', display: 'flex', gap: '4px' }}>
                        {(['monthly', 'yearly'] as const).map(b => (
                            <button key={b} onClick={() => setBilling(b)} style={{
                                padding: '7px 16px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                                fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600',
                                background: billing === b ? 'var(--accent)' : 'transparent',
                                color: billing === b ? 'white' : 'var(--text-secondary)',
                                transition: 'all 0.2s',
                            }}>
                                {b === 'monthly' ? 'شهري' : 'سنوي'}
                            </button>
                        ))}
                    </div>
                    <button onClick={openCreate} style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        border: 'none', borderRadius: '10px', color: 'white',
                        cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px',
                    }}>
                        <Plus size={14} /> باقة جديدة
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-secondary)' }}>جاري تحميل الباقات...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {currentPlans.map((plan, idx) => {
                        const color = DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
                        const planNameEn = parseI18n(plan.name_en, 'en');
                        const planNameAr = parseI18n(plan.name_ar, 'ar');
                        const isPro = planNameEn.toLowerCase().includes('pro');

                        return (
                            <div key={plan.id} style={{
                                background: 'var(--bg-card)',
                                border: `1px solid ${isPro ? color : 'var(--border)'}`,
                                borderRadius: '20px', padding: '28px', position: 'relative',
                                transition: 'all 0.3s', boxShadow: isPro ? `0 0 30px ${color}20` : 'none',
                            }}
                                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
                                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                            >
                                {isPro && (
                                    <div style={{
                                        position: 'absolute', top: '-12px', right: '50%', transform: 'translateX(50%)',
                                        background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '20px',
                                        padding: '4px 14px', fontSize: '11px', fontWeight: '700', color: 'white',
                                    }}>
                                        ⭐ الأكثر شيوعاً
                                    </div>
                                )}

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                                    <div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{planNameEn}</div>
                                        <div style={{ fontSize: '22px', fontWeight: '800', color }}>{planNameAr || planNameEn}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => handleDelete(plan.id)} title="حذف" style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '8px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#f87171' }}>
                                            <Trash2 size={16} />
                                        </button>
                                        <div style={{
                                            width: '36px', height: '36px', borderRadius: '8px',
                                            background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '16px', color
                                        }}>
                                            💎
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                        <span style={{ fontSize: '36px', fontWeight: '800', color: 'var(--text-primary)' }}>
                                            {plan.price}
                                        </span>
                                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>₪ / {billing === 'monthly' ? 'شهر' : 'سنة'}</span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                                    <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '18px', fontWeight: '800', color }}>
                                            {plan.maxBranches === -1 ? '∞' : plan.maxBranches}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>فروع</div>
                                    </div>
                                    <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '18px', fontWeight: '800', color }}>
                                            {plan.maxMembers === -1 ? '∞' : plan.maxMembers >= 1000 ? `${plan.maxMembers / 1000}K` : plan.maxMembers}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>عضو</div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    {(Array.isArray(plan.features) ? plan.features : (typeof plan.features === 'string' ? JSON.parse(plan.features || '[]') : [])).map((f: any, i: number) => {
                                        let featureText = f;
                                        if (typeof f === 'string') {
                                            try {
                                                const parsed = JSON.parse(f);
                                                featureText = parsed.ar || parsed.en || f;
                                            } catch { }
                                        } else if (typeof f === 'object' && f !== null) {
                                            featureText = f.ar || f.en || JSON.stringify(f);
                                        }
                                        return (
                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                                <Check size={13} color={color} />
                                                <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{featureText}</span>
                                            </div>
                                        );
                                    })}
                                    {(!plan.features || (Array.isArray(plan.features) && plan.features.length === 0) || (typeof plan.features === 'string' && (plan.features === '[]' || plan.features === '""' || !plan.features))) && (
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', opacity: 0.6 }}>لا توجد ميزات مسجلة</div>
                                    )}
                                </div>

                                <button onClick={() => openEdit(plan)} style={{
                                    width: '100%', padding: '11px', borderRadius: '10px',
                                    border: `1px solid ${color}50`,
                                    background: isPro ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'transparent',
                                    color: isPro ? 'white' : color,
                                    cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                    transition: 'all 0.2s',
                                }}
                                    onMouseEnter={e => (e.currentTarget.style.background = `${color}20`)}
                                    onMouseLeave={e => (e.currentTarget.style.background = isPro ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'transparent')}
                                >
                                    <Edit2 size={14} /> تعديل الباقة
                                </button>
                            </div>
                        );
                    })}
                    {currentPlans.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                            لا توجد باقات ({billing === 'monthly' ? 'شهرية' : 'سنوية'}) مضافة بعد
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box" style={{ maxWidth: '500px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '800', margin: 0 }}>{form.id ? '✏️ تعديل باقة' : '✨ إضافة باقة جديدة'}</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>الاسم (انجليزي)</label>
                                    <input className="input-dark" value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} required placeholder="e.g. Basic" />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>الاسم (عربي)</label>
                                    <input className="input-dark" value={form.name_ar} onChange={e => setForm({ ...form, name_ar: e.target.value })} required placeholder="أساسي" />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>السعر</label>
                                    <input className="input-dark" type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>دورة الدفع</label>
                                    <select className="input-dark" value={form.billingCycle} onChange={e => setForm({ ...form, billingCycle: e.target.value })} required>
                                        <option value="MONTHLY">شهري (Monthly)</option>
                                        <option value="YEARLY">سنوي (Yearly)</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>أقصى عدد فروع (-1 لفتح الحد)</label>
                                    <input className="input-dark" type="number" value={form.maxBranches} onChange={e => setForm({ ...form, maxBranches: e.target.value })} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>أقصى عدد مشتركين (-1 لفتح الحد)</label>
                                    <input className="input-dark" type="number" value={form.maxMembers} onChange={e => setForm({ ...form, maxMembers: e.target.value })} required />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', marginBottom: '4px', color: 'var(--text-secondary)' }}>المزايا (ميزة في كل سطر)</label>
                                <textarea className="input-dark" rows={4} value={form.features} onChange={e => setForm({ ...form, features: e.target.value })} required placeholder="دعم كامل\nإحصائيات\n..." style={{ resize: 'vertical' }} />
                            </div>
                            <button className="btn-primary" type="submit" disabled={saving}>
                                {saving ? 'جاري الحفظ...' : 'حفظ الباقة'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
