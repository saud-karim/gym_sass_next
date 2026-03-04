'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { paymentsApi, membersApi, subscriptionsApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Plus, Search, RefreshCw, Wallet, X, Banknote, CreditCard, Building, CheckCircle, TrendingUp, Hash, Calendar } from 'lucide-react';

const METHOD_MAP: Record<string, string> = { CASH: 'كاش', CARD: 'كارت', BANK_TRANSFER: 'تحويل' };
const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    PAID: { label: 'مدفوع', cls: 'badge-green' },
    PENDING: { label: 'معلق', cls: 'badge-yellow' },
    REFUNDED: { label: 'مسترد', cls: 'badge-red' },
};

export default function PaymentsPage() {
    const { user } = useAuthStore();
    const [payments, setPayments] = useState<any[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [subTypes, setSubTypes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [summary, setSummary] = useState<{ total: number; count: number; discount: number; byMethod: any[] }>({ total: 0, count: 0, discount: 0, byMethod: [] });
    const [form, setForm] = useState({
        memberId: '', subscriptionTypeId: '', amount: '',
        paymentMethod: 'CASH', couponCode: '', notes: '',
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            const now = new Date();
            const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();
            const yearEnd = now.toISOString();
            const [pRes, mRes, stRes, reportRes] = await Promise.all([
                paymentsApi.getAll(params),
                membersApi.getAll(params),
                subscriptionsApi.getTypes(params),
                user?.tenantId ? paymentsApi.getRevenueReport(String(user.tenantId), yearStart, yearEnd) : Promise.resolve(null),
            ]);
            const list = pRes.data?.data ?? pRes.data ?? [];
            setPayments(list);
            setMembers(mRes.data?.data ?? mRes.data ?? []);
            setSubTypes(stRes.data?.data ?? stRes.data ?? []);
            if (reportRes?.data) {
                setSummary({
                    total: reportRes.data.totalRevenue ?? 0,
                    count: reportRes.data.totalPayments ?? list.length,
                    discount: reportRes.data.totalDiscount ?? 0,
                    byMethod: reportRes.data.byPaymentMethod ?? [],
                });
            } else {
                const total = list.reduce((s: number, p: any) => s + (p.finalAmount ?? p.amount ?? 0), 0);
                setSummary({ total, count: list.length, discount: 0, byMethod: [] });
            }
        } catch { setPayments([]); }
        finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const filtered = payments.filter(p => {
        const name = `${p.member?.firstName} ${p.member?.lastName}`.toLowerCase();
        return name.includes(search.toLowerCase()) || String(p.id).includes(search);
    });

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await paymentsApi.create({
                memberId: form.memberId,
                tenantId: user?.tenantId,
                subscriptionTypeId: form.subscriptionTypeId || undefined,
                amount: +form.amount,
                paymentMethod: form.paymentMethod,
                couponCode: form.couponCode || undefined,
                notes: form.notes || undefined,
            });
            await load();
            setShowModal(false);
            toast.success('تم تسجيل الدفعة بنجاح');
            setForm({ memberId: '', subscriptionTypeId: '', amount: '', paymentMethod: 'CASH', couponCode: '', notes: '' });
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'خطأ في التسجيل');
        } finally { setSaving(false); }
    };

    // Auto-fill amount when subscription type selected
    const onSubTypeChange = (id: string) => {
        const st = subTypes.find((s: any) => s.id === id);
        setForm(p => ({ ...p, subscriptionTypeId: id, amount: st ? String(st.price) : p.amount }));
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><Wallet size={22} color="var(--accent)" /> المدفوعات</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        إيراد السنة: <span style={{ color: 'var(--accent-light)', fontWeight: '700' }}>₪{summary.total.toLocaleString()}</span> · {summary.count} دفعة
                        {summary.discount > 0 && <span style={{ marginRight: '8px', color: '#f87171' }}>خصم: ₪{summary.discount.toLocaleString()}</span>}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                        <Plus size={14} /> تسجيل دفعة
                    </button>
                </div>
            </div>

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '20px' }}>
                {[
                    { label: 'إجمالي الإيرادات', value: `₪${summary.total.toLocaleString()}`, color: '#10b981' },
                    { label: 'عدد الفواتير', value: summary.count, color: '#3b82f6' },
                    { label: 'متوسط الفاتورة', value: summary.count ? `₪${Math.round(summary.total / summary.count).toLocaleString()}` : '₪0', color: '#a78bfa' },
                ].map((s, i) => (
                    <div key={i} style={{ background: 'var(--bg-card)', border: `1px solid ${s.color}30`, borderRadius: '14px', padding: '18px', borderTop: `3px solid ${s.color}` }}>
                        <div style={{ fontSize: '22px', fontWeight: '800', color: s.color, marginBottom: '4px' }}>{s.value}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            <div style={{ position: 'relative', marginBottom: '16px', maxWidth: '340px' }}>
                <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input className="search-bar" style={{ width: '100%', paddingRight: '36px' }} placeholder="بحث باسم المشترك..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                        <p>جاري التحميل...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>#</th><th>المشترك</th><th>الاشتراك</th><th>المبلغ</th><th>طريقة الدفع</th><th>الحالة</th><th>التاريخ</th></tr></thead>
                        <tbody>
                            {filtered.map((p: any, i) => {
                                const st = STATUS_MAP[p.status] ?? { label: p.status, cls: 'badge-blue' };
                                return (
                                    <tr key={p.id}>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '11px', fontFamily: 'monospace' }}>{String(p.id).slice(-6)}</td>
                                        <td style={{ fontWeight: '600' }}>{p.member?.firstName} {p.member?.lastName}</td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{p.subscriptionType?.name ?? '—'}</td>
                                        <td style={{ fontWeight: '700', color: 'var(--accent-light)' }}>₪{(p.amount ?? 0).toLocaleString()}</td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{METHOD_MAP[p.paymentMethod] ?? p.paymentMethod}</td>
                                        <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{p.createdAt ? new Date(p.createdAt).toLocaleDateString('ar-EG') : '—'}</td>
                                    </tr>
                                );
                            })}
                            {!filtered.length && !loading && (
                                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>لا توجد مدفوعات</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Wallet size={16} color="var(--accent)" /> تسجيل دفعة جديدة</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>المشترك *</label>
                                <select className="input-dark" value={form.memberId} onChange={e => setForm(p => ({ ...p, memberId: e.target.value }))} required>
                                    <option value="">اختر المشترك...</option>
                                    {members.map((m: any) => <option key={m.id} value={m.id}>{m.firstName} {m.lastName} - {m.phone}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>نوع الاشتراك</label>
                                <select className="input-dark" value={form.subscriptionTypeId} onChange={e => onSubTypeChange(e.target.value)}>
                                    <option value="">بدون اشتراك محدد</option>
                                    {subTypes.map((s: any) => <option key={s.id} value={s.id}>{s.name} - ₪{s.price}</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>المبلغ (₪) *</label>
                                    <input className="input-dark" type="number" min="1" placeholder="500" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>طريقة الدفع</label>
                                    <select className="input-dark" value={form.paymentMethod} onChange={e => setForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                                        <option value="CASH">كاش</option>
                                        <option value="CARD">كارت</option>
                                        <option value="BANK_TRANSFER">تحويل بنكي</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>كود كوبون (اختياري)</label>
                                <input className="input-dark" placeholder="SUMMER2025" value={form.couponCode} onChange={e => setForm(p => ({ ...p, couponCode: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>ملاحظات</label>
                                <input className="input-dark" placeholder="أي ملاحظات..." value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }} disabled={saving}>{saving ? 'جاري التسجيل...' : <><CheckCircle size={14} /> تسجيل الدفعة</>}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
