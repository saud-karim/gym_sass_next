'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { expensesApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { customConfirm } from '@/lib/confirmDialog';
import { Plus, RefreshCw, X, Trash2, BarChart3, Filter } from 'lucide-react';

const CATEGORIES = ['RENT', 'SALARY', 'UTILITIES', 'EQUIPMENT', 'MAINTENANCE', 'MARKETING', 'OTHER'];
const CAT_MAP: Record<string, { label: string; emoji: string; color: string }> = {
    RENT: { label: 'إيجار', emoji: '🏢', color: '#a78bfa' },
    SALARY: { label: 'رواتب', emoji: '💼', color: '#10b981' },
    UTILITIES: { label: 'مرافق', emoji: '⚡', color: '#f59e0b' },
    EQUIPMENT: { label: 'معدات', emoji: '🏋️', color: '#3b82f6' },
    MAINTENANCE: { label: 'صيانة', emoji: '🔧', color: '#f87171' },
    MARKETING: { label: 'تسويق', emoji: '📣', color: '#34d399' },
    OTHER: { label: 'أخرى', emoji: '📦', color: '#8b98b1' },
};

export default function ExpensesPage() {
    const { user } = useAuthStore();
    const [expenses, setExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [catFilter, setCatFilter] = useState('ALL');
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ amount: '', category: 'RENT', description: '', expenseDate: new Date().toISOString().split('T')[0] });
    const [report, setReport] = useState<{ total: number; byCategory: any[] }>({ total: 0, byCategory: [] });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            if (catFilter !== 'ALL') params.category = catFilter;
            const now = new Date();
            const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();
            const yearEnd = now.toISOString();
            const [res, repRes] = await Promise.all([
                expensesApi.getAll(params),
                user?.tenantId ? expensesApi.getReport(String(user.tenantId), yearStart, yearEnd) : Promise.resolve(null),
            ]);
            setExpenses(res.data?.data ?? res.data ?? []);
            if (repRes?.data) {
                setReport({
                    total: repRes.data.totalExpenses ?? repRes.data.total ?? 0,
                    byCategory: repRes.data.byCategory ?? [],
                });
            }
        } catch { setExpenses([]); }
        finally { setLoading(false); }
    }, [user, catFilter]);

    useEffect(() => { load(); }, [load]);

    const totalExpenses = report.total > 0 ? report.total : expenses.reduce((s, e) => s + (e.amount ?? 0), 0);

    const handleCreate = async (ev: React.FormEvent) => {
        ev.preventDefault(); setSaving(true);
        try {
            await expensesApi.create({ ...form, tenantId: user?.tenantId, amount: +form.amount });
            await load(); setShowModal(false);
            toast.success('تم إضافة المصروف بنجاح');
            setForm({ amount: '', category: 'RENT', description: '', expenseDate: new Date().toISOString().split('T')[0] });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!(await customConfirm('حذف هذا المصروف؟'))) return;
        try { await expensesApi.delete(id); await load(); toast.success('تم الحذف'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><BarChart3 size={22} color="var(--accent)" /> المصروفات</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        إجمالي: <span style={{ color: '#f87171', fontWeight: '700' }}>₪{totalExpenses.toLocaleString()}</span>
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#ef4444,#dc2626)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                        <Plus size={14} /> مصروف جديد
                    </button>
                </div>
            </div>

            {/* Category filter */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
                {['ALL', ...CATEGORIES].map(cat => {
                    const info = cat === 'ALL' ? { label: 'الكل', emoji: '' } : CAT_MAP[cat];
                    const isActive = catFilter === cat;
                    return (
                        <button key={cat} onClick={() => setCatFilter(cat)} style={{
                            padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '12px', fontWeight: '600',
                            background: isActive ? 'rgba(16,185,129,0.15)' : 'var(--bg-card)',
                            color: isActive ? 'var(--accent-light)' : 'var(--text-secondary)',
                            border: isActive ? '1px solid rgba(16,185,129,0.3)' : '1px solid var(--border)',
                        }}>
                            {info.label}
                        </button>
                    );
                })}
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>الفئة</th><th>الوصف</th><th>المبلغ</th><th>التاريخ</th><th></th></tr></thead>
                        <tbody>
                            {expenses.map((exp: any) => {
                                const cat = CAT_MAP[exp.category] ?? { label: exp.category, emoji: '📦', color: '#8b98b1' };
                                return (
                                    <tr key={exp.id}>
                                        <td>
                                            <span className="badge" style={{ background: `${cat.color}20`, color: cat.color }}>
                                                {cat.emoji} {cat.label}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{exp.description || '—'}</td>
                                        <td style={{ fontWeight: '700', color: '#f87171' }}>₪{(exp.amount ?? 0).toLocaleString()}</td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{exp.expenseDate ? new Date(exp.expenseDate).toLocaleDateString('ar-EG') : '—'}</td>
                                        <td>
                                            <button onClick={() => handleDelete(exp.id)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#f87171' }}>
                                                <Trash2 size={13} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {!expenses.length && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>لا توجد مصروفات</td></tr>}
                        </tbody>
                    </table>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><BarChart3 size={16} color="var(--accent)" /> إضافة مصروف</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>الفئة</label>
                                <select className="input-dark" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{CAT_MAP[c].emoji} {CAT_MAP[c].label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>المبلغ (₪) *</label>
                                <input className="input-dark" type="number" min="1" placeholder="1000" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>الوصف</label>
                                <input className="input-dark" placeholder="وصف المصروف..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>التاريخ</label>
                                <input className="input-dark" type="date" value={form.expenseDate} onChange={e => setForm(p => ({ ...p, expenseDate: e.target.value }))} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2, background: 'linear-gradient(135deg,#ef4444,#dc2626)' }} disabled={saving}>{saving ? 'جاري...' : 'إضافة'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
