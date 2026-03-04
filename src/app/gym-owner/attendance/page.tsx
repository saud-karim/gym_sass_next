'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { attendanceApi, branchesApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Search, RefreshCw, UserCheck, UserX, CalendarDays, Zap, Clock } from 'lucide-react';

export default function AttendancePage() {
    const { user } = useAuthStore();
    const [records, setRecords] = useState<any[]>([]);
    const [branches, setBranches] = useState<any[]>([]);
    const [selectedBranch, setSelectedBranch] = useState('');
    const [loading, setLoading] = useState(true);
    const [checkingIn, setCheckingIn] = useState(false);
    const [qrOrCard, setQrOrCard] = useState('');
    const [today, setToday] = useState<any[]>([]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const branchId = user?.branchId || selectedBranch;
            const params: any = {};
            if (user?.tenantId) params.tenantId = user.tenantId;
            if (branchId) params.branchId = branchId;

            const [attRes, brRes] = await Promise.all([
                attendanceApi.getAll(params),
                branchesApi.getAll(user?.tenantId ? { tenantId: user.tenantId } : {}),
            ]);
            setRecords(attRes.data?.data ?? attRes.data ?? []);
            setBranches(brRes.data?.data ?? brRes.data ?? []);
            if (branchId) {
                const tdRes = await attendanceApi.getToday(branchId);
                setToday(tdRes.data?.data ?? tdRes.data ?? []);
            }
        } catch { setRecords([]); }
        finally { setLoading(false); }
    }, [user, selectedBranch]);

    useEffect(() => { load(); }, [load]);

    const handleCheckIn = async () => {
        if (!qrOrCard.trim()) return;
        setCheckingIn(true);
        try {
            const branchId = user?.branchId || selectedBranch || branches[0]?.id;
            const isQr = qrOrCard.startsWith('QR-');
            await attendanceApi.checkIn({
                branchId,
                ...(isQr ? { qrCode: qrOrCard } : { cardNumber: qrOrCard }),
            });
            setQrOrCard('');
            await load();
            toast.success('تم تسجيل الحضور بنجاح');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'خطأ في تسجيل الحضور');
        } finally { setCheckingIn(false); }
    };

    const handleCheckOut = async (attendanceId: string) => {
        try {
            await attendanceApi.checkOut(attendanceId);
            await load();
            toast.success('تم تسجيل الانصراف');
        } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}><CalendarDays size={22} color="var(--accent)" /> الحضور</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>تسجيل حضور وانصراف المشتركين</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {branches.length > 1 && (
                        <select className="input-dark" style={{ width: 'auto' }} value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)}>
                            <option value="">كل الفروع</option>
                            {branches.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    )}
                    <button onClick={load} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-secondary)', cursor: 'pointer', padding: '9px 12px' }}>
                        <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                    </button>
                </div>
            </div>

            {/* Check-in section */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '7px' }}><Zap size={15} color="#f59e0b" /> تسجيل حضور سريع</h3>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input className="input-dark" style={{ paddingRight: '36px' }}
                            placeholder="أدخل QR Code أو رقم الكارت..."
                            value={qrOrCard} onChange={e => setQrOrCard(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleCheckIn()}
                            dir="ltr" />
                    </div>
                    <button onClick={handleCheckIn} disabled={checkingIn || !qrOrCard.trim()} style={{
                        display: 'flex', alignItems: 'center', gap: '7px',
                        background: 'linear-gradient(135deg,#10b981,#059669)',
                        border: 'none', borderRadius: '10px', color: 'white',
                        cursor: checkingIn || !qrOrCard.trim() ? 'not-allowed' : 'pointer',
                        fontFamily: 'Cairo', fontSize: '13px', fontWeight: '600', padding: '11px 20px',
                        opacity: !qrOrCard.trim() ? 0.6 : 1,
                    }}>
                        <UserCheck size={15} /> {checkingIn ? 'جاري...' : 'تسجيل حضور'}
                    </button>
                </div>
            </div>

            {/* Today's attendance summary */}
            {today.length > 0 && (
                <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '16px', padding: '18px', marginBottom: '18px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--accent-light)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={13} /> حضور اليوم ({today.length} مشترك)</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {today.slice(0, 10).map((a: any) => (
                            <div key={a.id} style={{
                                background: 'var(--bg-secondary)', borderRadius: '8px', padding: '7px 12px',
                                fontSize: '12px', fontWeight: '600', color: a.checkOut ? 'var(--text-secondary)' : 'var(--accent-light)',
                                display: 'flex', alignItems: 'center', gap: '6px',
                            }}>
                                <span>{a.member?.firstName} {a.member?.lastName}</span>
                                {!a.checkOut && (
                                    <button onClick={() => handleCheckOut(a.id)} title="تسجيل انصراف"
                                        style={{ background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: '5px', cursor: 'pointer', padding: '2px 6px', color: '#f87171', fontSize: '10px', fontFamily: 'Cairo' }}>
                                        انصراف
                                    </button>
                                )}
                            </div>
                        ))}
                        {today.length > 10 && <span style={{ fontSize: '12px', color: 'var(--text-secondary)', alignSelf: 'center' }}>+{today.length - 10} آخرين</span>}
                    </div>
                </div>
            )}

            {/* Records table */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>سجل الحضور</h3>
                </div>
                {loading ? (
                    <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                        <p>جاري التحميل...</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead><tr><th>المشترك</th><th>الفرع</th><th>وقت الحضور</th><th>وقت الانصراف</th><th>الحالة</th></tr></thead>
                        <tbody>
                            {records.slice(0, 50).map((r: any) => (
                                <tr key={r.id}>
                                    <td style={{ fontWeight: '600' }}>{r.member?.firstName} {r.member?.lastName}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{r.branch?.name}</td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{r.checkIn ? new Date(r.checkIn).toLocaleTimeString('ar-EG') : '—'}</td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{r.checkOut ? new Date(r.checkOut).toLocaleTimeString('ar-EG') : '—'}</td>
                                    <td>
                                        <span className={`badge ${r.checkOut ? 'badge-green' : 'badge-yellow'}`}>
                                            {r.checkOut ? '✓ منصرف' : '● داخل'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {!records.length && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>لا يوجد سجلات حضور</td></tr>}
                        </tbody>
                    </table>
                )}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
