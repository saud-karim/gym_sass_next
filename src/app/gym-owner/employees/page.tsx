'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { employeesApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { customConfirm } from '@/lib/confirmDialog';
import { Plus, Search, RefreshCw, Edit2, Trash2, X, TrendingUp, UserCog, UserCheck2 } from 'lucide-react';

const ROLE_MAP: Record<string, { label: string; color: string }> = {
    BRANCH_MANAGER: { label: 'مدير فرع', color: '#a78bfa' },
    COACH: { label: 'كوتش', color: '#f59e0b' },
    RECEPTIONIST: { label: 'استقبال', color: '#3b82f6' },
};

export default function EmployeesPage() {
    const { user } = useAuthStore();
    const [employees, setEmployees] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '', phone: '', password: 'Employee123!',
        role: 'RECEPTIONIST', salary: '', commissionRate: '0', branchId: '',
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            const res = await employeesApi.getAll(params);
            setEmployees(res.data?.data ?? res.data ?? []);
        } catch { setEmployees([]); }
        finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const filtered = employees.filter(e =>
        `${e.firstName} ${e.lastName} ${e.email} ${e.phone}`.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await employeesApi.create({
                ...form,
                tenantId: user?.tenantId,
                branchId: form.branchId || user?.branchId,
                salary: +form.salary,
                commissionRate: +form.commissionRate,
            });
            await load(); setShowModal(false);
            toast.success('تمت إضافة الموظف بنجاح');
            setForm({ firstName: '', lastName: '', email: '', phone: '', password: 'Employee123!', role: 'RECEPTIONIST', salary: '', commissionRate: '0', branchId: '' });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ في الإضافة'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!(await customConfirm('حذف هذا الموظف؟'))) return;
        try { await employeesApi.delete(id); await load(); toast.success('تم الحذف'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'لا يمكن الحذف'); }
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><UserCog size={22} color="var(--accent)" /> الموظفين</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{employees.length} موظف</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                        <Plus size={14} /> موظف جديد
                    </button>
                </div>
            </div>

            <div style={{ position: 'relative', marginBottom: '16px', maxWidth: '340px' }}>
                <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input className="search-bar" style={{ width: '100%', paddingRight: '36px' }} placeholder="بحث بالاسم أو الإيميل..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                    </div>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>الموظف</th><th>الوظيفة</th><th>الجوال</th><th>الراتب</th><th>العمولة</th><th>الإجراءات</th></tr></thead>
                        <tbody>
                            {filtered.map((emp: any) => {
                                const roleInfo = ROLE_MAP[emp.role] ?? { label: emp.role, color: '#8b98b1' };
                                return (
                                    <tr key={emp.id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: `${roleInfo.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: roleInfo.color, flexShrink: 0 }}>
                                                    {emp.firstName?.[0]}{emp.lastName?.[0]}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{emp.firstName} {emp.lastName}</div>
                                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{emp.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className="badge" style={{ background: `${roleInfo.color}20`, color: roleInfo.color }}>{roleInfo.label}</span></td>
                                        <td style={{ color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'right' }}>{emp.phone}</td>
                                        <td style={{ fontWeight: '600', color: 'var(--accent-light)' }}>{emp.salary ? `₪${emp.salary.toLocaleString()}` : '—'}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{emp.commissionRate ? `${emp.commissionRate}%` : '—'}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '5px' }}>
                                                <button title="أداء" style={{ background: 'rgba(59,130,246,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#60a5fa' }}><TrendingUp size={13} /></button>
                                                <button title="حذف" onClick={() => handleDelete(emp.id)} style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '6px', color: '#f87171' }}><Trash2 size={13} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {!filtered.length && !loading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>لا يوجد موظفين</td></tr>}
                        </tbody>
                    </table>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box" style={{ maxWidth: '540px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><UserCog size={16} color="var(--accent)" /> إضافة موظف جديد</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                {[
                                    { key: 'firstName', label: 'الاسم الأول', ph: 'محمد' },
                                    { key: 'lastName', label: 'الاسم الأخير', ph: 'أحمد' },
                                    { key: 'email', label: 'الإيميل', ph: 'emp@gym.com', type: 'email' },
                                    { key: 'phone', label: 'الجوال', ph: '01xxxxxxxxx' },
                                    { key: 'salary', label: 'الراتب (₪)', ph: '5000' },
                                    { key: 'commissionRate', label: 'نسبة العمولة %', ph: '10' },
                                ].map(f => (
                                    <div key={f.key}>
                                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>{f.label}</label>
                                        <input className="input-dark" type={f.type || 'text'} placeholder={f.ph}
                                            value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                            required={['firstName', 'lastName', 'email', 'phone'].includes(f.key)} />
                                    </div>
                                ))}
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الوظيفة</label>
                                <select className="input-dark" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                                    <option value="RECEPTIONIST">موظف استقبال</option>
                                    <option value="COACH">كوتش</option>
                                    <option value="BRANCH_MANAGER">مدير فرع</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>{saving ? 'جاري الإضافة...' : 'إضافة الموظف'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
