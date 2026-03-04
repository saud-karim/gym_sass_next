'use client';

import { useState } from 'react';
import { Send, Bell, Mail, MessageSquare } from 'lucide-react';

const SENT_HISTORY = [
    { title: 'تحديث المنصة v2.1', message: 'تم إضافة ميزة QR Code المطور وتحسين الأداء العام', channel: 'email', recipients: 148, date: '2026-02-20' },
    { title: 'فرصة الترقية', message: 'عرض خاص للترقية لـ Enterprise بخصم 20%', channel: 'sms', recipients: 79, date: '2026-02-15' },
    { title: 'صيانة مجدولة', message: 'سيكون النظام في وضع الصيانة يوم الجمعة من 2-4 صباحاً', channel: 'platform', recipients: 148, date: '2026-02-10' },
];

export default function NotificationsPage() {
    const [form, setForm] = useState({ title: '', message: '', channel: 'platform', target: 'all' });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        await new Promise(r => setTimeout(r, 1200));
        setSending(false);
        setSent(true);
        setTimeout(() => setSent(false), 3000);
        setForm({ title: '', message: '', channel: 'platform', target: 'all' });
    };

    const CHANNEL_ICONS: Record<string, any> = { email: Mail, sms: MessageSquare, platform: Bell };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>🔔 الإشعارات</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>إرسال إشعارات لجيمات المنصة</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px' }}>
                {/* Send Form */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '28px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '24px' }}>📤 إرسال إشعار جديد</h3>
                    <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '7px' }}>العنوان</label>
                            <input className="input-dark" placeholder="عنوان الإشعار..." value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '7px' }}>الرسالة</label>
                            <textarea
                                className="input-dark"
                                placeholder="اكتب نص الإشعار هنا..."
                                value={form.message}
                                onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                                required
                                rows={4}
                                style={{ resize: 'vertical' } as any}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '7px' }}>قناة الإرسال</label>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                {[
                                    { value: 'platform', label: 'داخل المنصة', icon: '🔔' },
                                    { value: 'email', label: 'البريد الإلكتروني', icon: '📧' },
                                    { value: 'sms', label: 'SMS', icon: '💬' },
                                ].map(c => (
                                    <button key={c.value} type="button" onClick={() => setForm(p => ({ ...p, channel: c.value }))} style={{
                                        flex: 1, padding: '10px 8px', borderRadius: '10px', cursor: 'pointer', fontFamily: 'Cairo', fontSize: '12px', fontWeight: '600',
                                        border: form.channel === c.value ? 'none' : '1px solid var(--border)',
                                        background: form.channel === c.value ? 'rgba(16,185,129,0.15)' : 'transparent',
                                        color: form.channel === c.value ? 'var(--accent-light)' : 'var(--text-secondary)',
                                        transition: 'all 0.2s',
                                    }}>
                                        <div style={{ fontSize: '18px', marginBottom: '4px' }}>{c.icon}</div>
                                        {c.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '7px' }}>المستهدفون</label>
                            <select className="input-dark" value={form.target} onChange={e => setForm(p => ({ ...p, target: e.target.value }))} style={{ cursor: 'pointer' }}>
                                <option value="all">جميع الجيمات (148)</option>
                                <option value="active">الجيمات النشطة فقط (139)</option>
                                <option value="basic">باقة Basic (34)</option>
                                <option value="pro">باقة Pro (45)</option>
                                <option value="enterprise">باقة Enterprise (21)</option>
                            </select>
                        </div>

                        {sent && (
                            <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '10px', padding: '12px', color: 'var(--accent)', fontSize: '13px', textAlign: 'center' }}>
                                ✅ تم إرسال الإشعار بنجاح!
                            </div>
                        )}

                        <button className="btn-primary" type="submit" disabled={sending} style={{ marginTop: '4px' }}>
                            {sending ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                                    جاري الإرسال...
                                </span>
                            ) : (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
                                    <Send size={15} /> إرسال الإشعار
                                </span>
                            )}
                        </button>
                    </form>
                </div>

                {/* History */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '20px' }}>📋 سجل الإشعارات</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {SENT_HISTORY.map((h, i) => {
                            const Icon = CHANNEL_ICONS[h.channel];
                            return (
                                <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '14px' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>{h.title}</div>
                                        <Icon size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '10px' }}>{h.message}</div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: '600' }}>✅ {h.recipients} مستلم</span>
                                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{h.date}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
