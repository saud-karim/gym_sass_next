'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { coachingApi, membersApi, employeesApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Dumbbell, Apple, Users, Plus, RefreshCw, ChevronDown, ChevronUp, X } from 'lucide-react';

export default function GymOwnerCoachingPage() {
    const { user } = useAuthStore();
    const [programs, setPrograms] = useState<any[]>([]);
    const [diets, setDiets] = useState<any[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [coaches, setCoaches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'workouts' | 'diets'>('workouts');
    const [expanded, setExpanded] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [wForm, setWForm] = useState({ memberId: '', name: '', description: '', startDate: '', endDate: '' });
    const [dForm, setDForm] = useState({ memberId: '', name: '', calories: '', protein: '', carbs: '', fats: '', startDate: '', endDate: '' });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            const [wRes, dRes, mRes, eRes] = await Promise.all([
                coachingApi.getWorkouts(params),
                coachingApi.getDietPlans(params),
                membersApi.getAll(params),
                employeesApi.getAll({ ...params, role: 'COACH' }),
            ]);
            setPrograms(wRes.data?.data ?? wRes.data ?? []);
            setDiets(dRes.data?.data ?? dRes.data ?? []);
            setMembers(mRes.data?.data ?? mRes.data ?? []);
            setCoaches(eRes.data?.data ?? eRes.data ?? []);
        } catch { } finally { setLoading(false); }
    }, [user]);

    useEffect(() => { load(); }, [load]);

    const handleCreateWorkout = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await coachingApi.createWorkout({ ...wForm, workouts: [] });
            await load(); setShowModal(false);
            toast.success('تم إنشاء برنامج التمرين');
            setWForm({ memberId: '', name: '', description: '', startDate: '', endDate: '' });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    const handleCreateDiet = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        try {
            await coachingApi.createDietPlan({ ...dForm, meals: [], calories: +dForm.calories, protein: +dForm.protein, carbs: +dForm.carbs, fats: +dForm.fats });
            await load(); setShowModal(false);
            toast.success('تم إنشاء الخطة الغذائية');
            setDForm({ memberId: '', name: '', calories: '', protein: '', carbs: '', fats: '', startDate: '', endDate: '' });
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
        finally { setSaving(false); }
    };

    const currentList = activeTab === 'workouts' ? programs : diets;

    const TAB = (tab: 'workouts' | 'diets', icon: React.ReactNode, label: string, count: number) => (
        <button onClick={() => setActiveTab(tab)} style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '8px',
            border: 'none', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600',
            background: activeTab === tab ? 'rgba(16,185,129,0.15)' : 'transparent',
            color: activeTab === tab ? 'var(--accent-light)' : 'var(--text-secondary)',
        }}>
            {icon} {label}
            <span style={{ background: activeTab === tab ? 'rgba(16,185,129,0.25)' : 'var(--border)', borderRadius: '12px', padding: '1px 7px', fontSize: '11px' }}>{count}</span>
        </button>
    );

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Dumbbell size={22} color="var(--accent)" /> الكوتشينج
                    </h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {coaches.length} كوتش · {members.length} متدرب
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                    <button onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '7px', background: 'linear-gradient(135deg,#f59e0b,#d97706)', border: 'none', borderRadius: '10px', color: 'white', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '9px 16px' }}>
                        <Plus size={14} /> برنامج جديد
                    </button>
                </div>
            </div>

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '22px' }}>
                {[
                    { label: 'الكوتشز', value: coaches.length, icon: Users, color: '#f59e0b' },
                    { label: 'برامج تمرين', value: programs.length, icon: Dumbbell, color: '#10b981' },
                    { label: 'خطط غذائية', value: diets.length, icon: Apple, color: '#3b82f6' },
                ].map((c, i) => {
                    const Icon = c.icon;
                    return (
                        <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: `${c.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                                <Icon size={18} color={c.color} />
                            </div>
                            <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>{c.value}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{c.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '4px', marginBottom: '20px', width: 'fit-content' }}>
                {TAB('workouts', <Dumbbell size={13} />, 'برامج التمرين', programs.length)}
                {TAB('diets', <Apple size={13} />, 'الحميات الغذائية', diets.length)}
            </div>

            {/* Coaches list for workouts tab */}
            {activeTab === 'workouts' && coaches.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {coaches.map((c: any) => (
                        <div key={c.id} style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '20px', padding: '5px 12px', fontSize: '12px', fontWeight: '600', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Users size={11} /> {c.firstName} {c.lastName}
                        </div>
                    ))}
                </div>
            )}

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                    <RefreshCw size={26} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px', display: 'block' }} />
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {currentList.map((item: any) => (
                        <div key={item.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden', transition: 'border-color 0.2s' }}
                            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)')}
                            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', cursor: 'pointer' }}
                                onClick={() => setExpanded(expanded === item.id ? null : item.id)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: activeTab === 'workouts' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {activeTab === 'workouts' ? <Dumbbell size={16} color="#f59e0b" /> : <Apple size={16} color="#10b981" />}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{item.name}</div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                            {item.member?.firstName} {item.member?.lastName}
                                            {item.coach && ` · كوتش: ${item.coach?.firstName}`}
                                            {item.startDate && ` · ${new Date(item.startDate).toLocaleDateString('ar-EG')}`}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    {activeTab === 'diets' && item.calories && (
                                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#f87171', background: 'rgba(248,113,113,0.1)', padding: '3px 8px', borderRadius: '6px' }}>
                                            {item.calories} kcal
                                        </span>
                                    )}
                                    {expanded === item.id ? <ChevronUp size={16} color="var(--text-secondary)" /> : <ChevronDown size={16} color="var(--text-secondary)" />}
                                </div>
                            </div>
                            {expanded === item.id && (
                                <div style={{ padding: '0 20px 18px', borderTop: '1px solid var(--border)' }}>
                                    {item.description && <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '14px 0', lineHeight: 1.7 }}>{item.description}</p>}
                                    {activeTab === 'diets' && (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '14px' }}>
                                            {[
                                                { label: 'سعرات', value: item.calories, unit: 'kcal', color: '#f87171' },
                                                { label: 'بروتين', value: item.protein, unit: 'g', color: '#10b981' },
                                                { label: 'كارب', value: item.carbs, unit: 'g', color: '#f59e0b' },
                                                { label: 'دهون', value: item.fats, unit: 'g', color: '#a78bfa' },
                                            ].map((n, i) => (
                                                <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                                                    <div style={{ fontSize: '16px', fontWeight: '800', color: n.color }}>{n.value ?? '—'}<span style={{ fontSize: '10px' }}>{n.unit}</span></div>
                                                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '3px' }}>{n.label}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {activeTab === 'workouts' && item.workouts?.length > 0 && (
                                        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            {item.workouts.map((w: any, wi: number) => (
                                                <div key={wi} style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{w.exercise}</span>
                                                    {w.sets && ` · ${w.sets} sets × ${w.reps} reps`}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    {!currentList.length && (
                        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
                            <div style={{ fontSize: '48px', marginBottom: '12px', opacity: 0.25 }}>{activeTab === 'workouts' ? '🏋️' : '🥗'}</div>
                            <p>لا توجد {activeTab === 'workouts' ? 'برامج تمرين' : 'خطط غذائية'}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Workout Modal */}
            {showModal && activeTab === 'workouts' && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Dumbbell size={16} color="#f59e0b" /> برنامج تمرين جديد</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreateWorkout} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>المتدرب *</label>
                                <select className="input-dark" value={wForm.memberId} onChange={e => setWForm(p => ({ ...p, memberId: e.target.value }))} required>
                                    <option value="">اختر...</option>
                                    {members.map((m: any) => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>اسم البرنامج *</label>
                                <input className="input-dark" placeholder="Push Pull Legs" value={wForm.name} onChange={e => setWForm(p => ({ ...p, name: e.target.value }))} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>الوصف</label>
                                <input className="input-dark" placeholder="وصف البرنامج..." value={wForm.description} onChange={e => setWForm(p => ({ ...p, description: e.target.value }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>تاريخ البداية</label>
                                    <input className="input-dark" type="date" value={wForm.startDate} onChange={e => setWForm(p => ({ ...p, startDate: e.target.value }))} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>تاريخ الانتهاء</label>
                                    <input className="input-dark" type="date" value={wForm.endDate} onChange={e => setWForm(p => ({ ...p, endDate: e.target.value }))} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2, background: 'linear-gradient(135deg,#f59e0b,#d97706)' }} disabled={saving}>{saving ? 'جاري...' : 'إنشاء'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Diet Modal */}
            {showModal && activeTab === 'diets' && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal-box" style={{ maxWidth: '540px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}><Apple size={16} color="#10b981" /> خطة غذائية جديدة</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleCreateDiet} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>المتدرب *</label>
                                <select className="input-dark" value={dForm.memberId} onChange={e => setDForm(p => ({ ...p, memberId: e.target.value }))} required>
                                    <option value="">اختر...</option>
                                    {members.map((m: any) => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>اسم الخطة *</label>
                                <input className="input-dark" placeholder="خطة تخسيس مكثفة" value={dForm.name} onChange={e => setDForm(p => ({ ...p, name: e.target.value }))} required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                                {[{ key: 'calories', label: 'سعرات', ph: '2000' }, { key: 'protein', label: 'بروتين g', ph: '150' }, { key: 'carbs', label: 'كارب g', ph: '200' }, { key: 'fats', label: 'دهون g', ph: '60' }].map(f => (
                                    <div key={f.key}>
                                        <label style={{ display: 'block', fontSize: '10px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>{f.label}</label>
                                        <input className="input-dark" type="number" placeholder={f.ph} value={(dForm as any)[f.key]} onChange={e => setDForm(p => ({ ...p, [f.key]: e.target.value }))} style={{ padding: '9px 10px' }} />
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>تاريخ البداية</label>
                                    <input className="input-dark" type="date" value={dForm.startDate} onChange={e => setDForm(p => ({ ...p, startDate: e.target.value }))} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '5px' }}>تاريخ الانتهاء</label>
                                    <input className="input-dark" type="date" value={dForm.endDate} onChange={e => setDForm(p => ({ ...p, endDate: e.target.value }))} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: '600' }}>إلغاء</button>
                                <button className="btn-primary" type="submit" style={{ flex: 2 }} disabled={saving}>{saving ? 'جاري...' : 'إنشاء الخطة'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
