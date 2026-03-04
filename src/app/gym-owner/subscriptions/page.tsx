'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { subscriptionsApi, membersApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Plus, RefreshCw, X, CreditCard, Clock, Users, Snowflake, Settings, UserPlus } from 'lucide-react';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    ACTIVE: { label: 'نشط', cls: 'badge-green' },
    EXPIRED: { label: 'منتهي', cls: 'badge-red' },
    FROZEN: { label: 'مجمد', cls: 'badge-blue' },
    CANCELLED: { label: 'ملغي', cls: 'badge-yellow' },
};

export default function SubscriptionsPage() {
    const { user } = useAuthStore();
    const [types, setTypes] = useState<any[]>([]);
    const [subs, setSubs] = useState<any[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'types' | 'subscriptions'>('subscriptions');
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [showSubModal, setShowSubModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [typeForm, setTypeForm] = useState({ name_en: '', name_ar: '', duration: '30', price: '', sessions: '0', description_en: '', description_ar: '' });
    const [subForm, setSubForm] = useState({ memberId: '', subscriptionTypeId: '', startDate: new Date().toISOString().split('T')[0] });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            const [tRes, sRes, mRes] = await Promise.all([
                subscriptionsApi.getTypes(params),
                subscriptionsApi.getMemberSubs(params),
                membersApi.getAll(params),
            ]);
            setTypes(tRes.data?.data ?? tRes.data ?? []);
            setSubs(sRes.data?.data ?? sRes.data ?? []);
            setMembers(mRes.data?.data ?? mRes.data ?? []);
        } catch { } finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const handleCreateType = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await subscriptionsApi.createType({
                ...typeForm, tenantId: user?.tenantId,
                duration: +typeForm.duration, price: +typeForm.price, sessions: +typeForm.sessions
            });
            await load(); setShowTypeModal(false);
            toast.success('تم إنشاء نوع الاشتراك');
            setTypeForm({ name_en: '', name_ar: '', duration: '30', price: '', sessions: '0', description_en: '', description_ar: '' });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    const handleCreateSub = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await subscriptionsApi.create({ ...subForm });
            await load(); setShowSubModal(false);
            toast.success('تم إضافة الاشتراك الفرعي');
            setSubForm({ memberId: '', subscriptionTypeId: '', startDate: new Date().toISOString().split('T')[0] });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    const handleFreeze = async (id: string) => {
        const days = prompt('كم يوم تجميد؟', '7');
        if (!days) return;
        try { await subscriptionsApi.freeze(id, +days); await load(); toast.success('تم التجميد'); }
        catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    const TAB_BTN = (tab: 'types' | 'subscriptions', label: string) => (
        <button onClick={() => setActiveTab(tab)} style={{
            padding: '8px 18px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600',
            background: activeTab === tab ? 'rgba(16,185,129,0.15)' : 'transparent',
            color: activeTab === tab ? 'var(--accent-light)' : 'var(--text-secondary)',
            transition: 'all 0.2s',
        }}>{label}</button>
    );

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><CreditCard size={22} color="var(--accent)" /> الاشتراكات</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{subs.filter(s => s.status === 'ACTIVE').length} اشتراك نشط</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    {activeTab === 'types' ? (
                        <button onClick={() => setShowTypeModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                            <Plus size={14} /> نوع اشتراك جديد
                        </button>
                    ) : (
                        <button onClick={() => setShowSubModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                            <Plus size={14} /> اشتراك جديد
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '4px', marginBottom: '20px', width: 'fit-content' }}>
                {TAB_BTN('subscriptions', 'اشتراكات الأعضاء')}
                {TAB_BTN('types', 'أنواع الاشتراكات')}
            </div>

            {activeTab === 'types' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
                    {types.map((t: any) => (
                        <div key={t.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <CreditCard size={17} color="var(--accent)" />
                                </div>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--accent-light)' }}>₪{t.price}</span>
                            </div>
                            <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '2px' }}>{t.name_ar || t.name_en || t.name}</h3>
                            {t.name_en && t.name_ar && <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '8px' }}>{t.name_en}</div>}
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                    <Clock size={11} />{t.duration} يوم
                                </div>
                                {t.sessions > 0 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        <Users size={11} />{t.sessions} جلسة
                                    </div>
                                )}
                            </div>
                            {t.description && <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '10px', lineHeight: 1.5 }}>{t.description}</p>}
                        </div>
                    ))}
                    {!types.length && <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>لأ يوجد أنواع اشتراكات</div>}
                </div>
            ) : (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                    {loading ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead><tr><th>المشترك</th><th>نوع الاشتراك</th><th>تاريخ البداية</th><th>تاريخ الانتهاء</th><th>الحالة</th><th></th></tr></thead>
                            <tbody>
                                {subs.map((s: any) => {
                                    const st = STATUS_MAP[s.status] ?? { label: s.status, cls: 'badge-blue' };
                                    return (
                                        <tr key={s.id}>
                                            <td style={{ fontWeight: '600' }}>{s.member?.firstName} {s.member?.lastName}</td>
                                            <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{s.subscriptionType?.name}</td>
                                            <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{s.startDate ? new Date(s.startDate).toLocaleDateString('ar-EG') : '—'}</td>
                                            <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{s.endDate ? new Date(s.endDate).toLocaleDateString('ar-EG') : '—'}</td>
                                            <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                                            <td>
                                                {s.status === 'ACTIVE' && (
                                                    <button onClick={() => handleFreeze(s.id)} title="تجميد" style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(59,130,246,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '5px 10px', color: '#60a5fa', fontSize: '11px', fontFamily: 'Cairo', fontWeight: '600' }}>
                                                        <Snowflake size={11} /> تجميد
                                                    </button>
                                                )}
                                                {s.status === 'FROZEN' && (
                                                    <button onClick={async () => { try { await subscriptionsApi.unfreeze(s.id); await load(); toast.success('تم إلغاء التجميد'); } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); } }} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(16,185,129,0.1)', border: 'none', borderRadius: '7px', cursor: 'pointer', padding: '5px 10px', color: 'var(--accent)', fontSize: '11px', fontFamily: 'Cairo', fontWeight: '600' }}>
                                                        إلغاء التجميد
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {!subs.length && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>لا توجد اشتراكات</td></tr>}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Create Type Modal */}
            {showTypeModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowTypeModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Settings size={16} color="var(--accent)" /> نوع اشتراك جديد</h2>
                            <button onClick={() => setShowTypeModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreateType} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>اسم الاشتراك بالعربي *</label>
                                    <input className="input-dark" placeholder="اشتراك شهري" value={typeForm.name_ar} onChange={e => setTypeForm(p => ({ ...p, name_ar: e.target.value }))} required style={{ direction: 'rtl' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>اسم الاشتراك بالإنجليزي *</label>
                                    <input className="input-dark" placeholder="Monthly Membership" value={typeForm.name_en} onChange={e => setTypeForm(p => ({ ...p, name_en: e.target.value }))} required style={{ direction: 'ltr' }} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>السعر (₪) *</label>
                                    <input className="input-dark" type="number" placeholder="500" value={typeForm.price} onChange={e => setTypeForm(p => ({ ...p, price: e.target.value }))} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>المدة (يوم) *</label>
                                    <input className="input-dark" type="number" placeholder="30" value={typeForm.duration} onChange={e => setTypeForm(p => ({ ...p, duration: e.target.value }))} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>جلسات (0=لا محدود)</label>
                                    <input className="input-dark" type="number" placeholder="0" value={typeForm.sessions} onChange={e => setTypeForm(p => ({ ...p, sessions: e.target.value }))} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>وصف عربي</label>
                                    <input className="input-dark" placeholder="وصول كامل..." value={typeForm.description_ar} onChange={e => setTypeForm(p => ({ ...p, description_ar: e.target.value }))} style={{ direction: 'rtl' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>English Description</label>
                                    <input className="input-dark" placeholder="Full access..." value={typeForm.description_en} onChange={e => setTypeForm(p => ({ ...p, description_en: e.target.value }))} style={{ direction: 'ltr' }} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowTypeModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>{saving ? 'جاري...' : 'إضافة'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Subscription Modal */}
            {showSubModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowSubModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><UserPlus size={16} color="var(--accent)" /> اشتراك جديد</h2>
                            <button onClick={() => setShowSubModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreateSub} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>المشترك *</label>
                                <select className="input-dark" value={subForm.memberId} onChange={e => setSubForm(p => ({ ...p, memberId: e.target.value }))} required>
                                    <option value="">اختر...</option>
                                    {members.map((m: any) => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>نوع الاشتراك *</label>
                                <select className="input-dark" value={subForm.subscriptionTypeId} onChange={e => setSubForm(p => ({ ...p, subscriptionTypeId: e.target.value }))} required>
                                    <option value="">اختر...</option>
                                    {types.map((t: any) => <option key={t.id} value={t.id}>{t.name} - ₪{t.price} ({t.duration} يوم)</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' }}>تاريخ البدء</label>
                                <input className="input-dark" type="date" value={subForm.startDate} onChange={e => setSubForm(p => ({ ...p, startDate: e.target.value }))} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowSubModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>{saving ? 'جاري...' : 'إنشاء الاشتراك'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
