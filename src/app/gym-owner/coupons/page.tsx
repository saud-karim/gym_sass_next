'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { customConfirm } from '@/lib/confirmDialog';
import { Plus, RefreshCw, X, Tag, Copy, Check, Trash2, Shuffle } from 'lucide-react';

// Coupons API not in lib/api, add inline calls
const couponsApi = {
    getAll: (params?: any) => api.get('/coupons', { params }),
    create: (data: any) => api.post('/coupons', data),
    validate: (code: string) => api.get(`/coupons/validate/${code}`),
    delete: (id: string) => api.delete(`/coupons/${id}`),
};

const DISCOUNT_TYPES = { PERCENTAGE: 'نسبة %', FIXED: 'مبلغ ثابت ₪' };

export default function CouponsPage() {
    const { user } = useAuthStore();
    const [coupons, setCoupons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);
    const [form, setForm] = useState({
        code: '', discountType: 'PERCENTAGE', discountValue: '', maxUses: '',
        validFrom: new Date().toISOString().split('T')[0],
        validUntil: '', isActive: true,
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            const res = await couponsApi.getAll(params);
            setCoupons(res.data?.data ?? res.data ?? []);
        } catch { setCoupons([]); }
        finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await couponsApi.create({
                ...form, tenantId: user?.tenantId,
                discountValue: +form.discountValue,
                maxUses: form.maxUses ? +form.maxUses : undefined,
            });
            await load(); setShowModal(false);
            toast.success('تم إضافة الكوبون بنجاح');
            setForm({ code: '', discountType: 'PERCENTAGE', discountValue: '', maxUses: '', validFrom: new Date().toISOString().split('T')[0], validUntil: '', isActive: true });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!(await customConfirm('حذف هذا الكوبون؟'))) return;
        try { await couponsApi.delete(id); await load(); toast.success('تم الحذف'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopied(code);
        setTimeout(() => setCopied(null), 2000);
    };

    const generateCode = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
        setForm(p => ({ ...p, code }));
    };

    const now = new Date();

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><Tag size={22} color="var(--accent)" /> الكوبونات</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{coupons.filter(c => c.isActive).length} كوبون نشط</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                        <Plus size={14} /> كوبون جديد
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                    {coupons.map((c: any) => {
                        const isExpired = c.validUntil && new Date(c.validUntil) < now;
                        const usagePercent = c.maxUses ? Math.round((c.usedCount / c.maxUses) * 100) : 0;
                        return (
                            <div key={c.id} style={{
                                background: 'var(--bg-card)', border: `1px solid ${isExpired ? 'rgba(239,68,68,0.3)' : c.isActive ? 'rgba(59,130,246,0.3)' : 'var(--border)'}`,
                                borderRadius: '14px', padding: '18px', position: 'relative', overflow: 'hidden',
                            }}>
                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: isExpired ? '#ef4444' : c.isActive ? '#3b82f6' : '#8b98b1' }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                        <Tag size={15} color="#3b82f6" />
                                        <span style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '2px' }}>{c.code}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <button onClick={() => copyCode(c.code)} style={{ background: 'rgba(59,130,246,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '5px', color: '#60a5fa' }}>
                                            {copied === c.code ? <Check size={13} /> : <Copy size={13} />}
                                        </button>
                                        <button onClick={() => handleDelete(c.id)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '5px', color: '#f87171' }}>
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
                                    <span style={{ fontSize: '20px', fontWeight: '800', color: '#3b82f6' }}>
                                        {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `₪${c.discountValue}`}
                                    </span>
                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>خصم</span>
                                    <span className={`badge ${isExpired ? 'badge-red' : c.isActive ? 'badge-green' : 'badge-yellow'}`} style={{ fontSize: '10px', marginRight: 'auto' }}>
                                        {isExpired ? 'منتهي' : c.isActive ? 'نشط' : 'موقوف'}
                                    </span>
                                </div>
                                {c.maxUses && (
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '5px' }}>
                                            <span>الاستخدام</span>
                                            <span>{c.usedCount ?? 0}/{c.maxUses}</span>
                                        </div>
                                        <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
                                            <div style={{ height: '100%', width: `${usagePercent}%`, background: usagePercent > 80 ? '#f87171' : '#3b82f6', borderRadius: '2px', transition: 'width 0.5s' }} />
                                        </div>
                                    </div>
                                )}
                                {c.validUntil && (
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '10px' }}>
                                        ينتهي: {new Date(c.validUntil).toLocaleDateString('ar-EG')}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {!coupons.length && (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                            <Tag size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                            <p>لا توجد كوبونات</p>
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Tag size={16} color="var(--accent)" /> كوبون جديد</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>كود الكوبون *</label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <input className="input-dark" placeholder="SUMMER25" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} required style={{ flex: 1, fontFamily: 'monospace', letterSpacing: '2px' }} />
                                    <button type="button" onClick={generateCode} style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '12px', whiteSpace: 'nowrap' }}>🎲 عشوائي</button>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>نوع الخصم</label>
                                    <select className="input-dark" value={form.discountType} onChange={e => setForm(p => ({ ...p, discountType: e.target.value }))}>
                                        <option value="PERCENTAGE">نسبة %</option>
                                        <option value="FIXED">مبلغ ثابت ₪</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>قيمة الخصم *</label>
                                    <input className="input-dark" type="number" min="1" placeholder={form.discountType === 'PERCENTAGE' ? '20' : '100'} value={form.discountValue} onChange={e => setForm(p => ({ ...p, discountValue: e.target.value }))} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>تاريخ البداية</label>
                                    <input className="input-dark" type="date" value={form.validFrom} onChange={e => setForm(p => ({ ...p, validFrom: e.target.value }))} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>تاريخ الانتهاء</label>
                                    <input className="input-dark" type="date" value={form.validUntil} onChange={e => setForm(p => ({ ...p, validUntil: e.target.value }))} />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>أقصى عدد للاستخدام (اتركه فارغاً = لا محدود)</label>
                                <input className="input-dark" type="number" min="1" placeholder="100" value={form.maxUses} onChange={e => setForm(p => ({ ...p, maxUses: e.target.value }))} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2, background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} disabled={saving}>{saving ? 'جاري...' : 'إنشاء الكوبون'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
