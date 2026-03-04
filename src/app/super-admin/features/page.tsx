'use client';

import { useState } from 'react';

const FEATURES = [
    { id: 'qr_checkin', group: 'الحضور', name: 'QR Code Check-in', description: 'دخول الأعضاء بالكود المضوء', enabled: true, gyms: 'جميع الباقات' },
    { id: 'card_checkin', group: 'الحضور', name: 'كارت ممغنط', description: 'دخول بالبطاقة المغناطيسية', enabled: false, gyms: 'Pro + Enterprise' },
    { id: 'diet_ai', group: 'الذكاء الاصطناعي', name: 'AI Diet Suggestion', description: 'اقتراحات الحمية الذكية', enabled: false, gyms: 'Enterprise فقط' },
    { id: 'churn_prediction', group: 'الذكاء الاصطناعي', name: 'Churn Prediction', description: 'توقع نسبة الإلغاء للأعضاء', enabled: false, gyms: 'Enterprise فقط' },
    { id: 'sms_notifications', group: 'الإشعارات', name: 'SMS Notifications', description: 'إشعارات عبر الرسائل القصيرة', enabled: true, gyms: 'Pro + Enterprise' },
    { id: 'email_reports', group: 'التقارير', name: 'تقارير بالبريد الإلكتروني', description: 'إرسال التقارير الأسبوعية تلقائياً', enabled: true, gyms: 'جميع الباقات' },
    { id: 'advanced_analytics', group: 'التحليلات', name: 'Advanced Analytics', description: 'LTV, Retention, Churn Rate', enabled: false, gyms: 'Enterprise فقط' },
    { id: 'white_label', group: 'التخصيص', name: 'White Label', description: 'تخصيص الشعار والألوان', enabled: false, gyms: 'Enterprise فقط' },
    { id: 'freeze_subscription', group: 'الاشتراكات', name: 'تجميد الاشتراك', description: 'إيقاف وتجميد اشتراك مؤقتاً', enabled: true, gyms: 'جميع الباقات' },
    { id: 'auto_renewal', group: 'الاشتراكات', name: 'تجديد تلقائي', description: 'تجديد الاشتراك تلقائياً', enabled: false, gyms: 'Pro + Enterprise' },
];

const GROUPS = [...new Set(FEATURES.map(f => f.group))];

export default function FeaturesPage() {
    const [features, setFeatures] = useState(FEATURES.map(f => ({ ...f })));
    const [saving, setSaving] = useState<string | null>(null);

    const toggle = async (id: string) => {
        setSaving(id);
        await new Promise(r => setTimeout(r, 500));
        setFeatures(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
        setSaving(null);
    };

    return (
        <div style={{ animation: 'fadeInUp 0.5s ease' }}>
            <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>🚩 Feature Flags</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>التحكم في تفعيل وتعطيل ميزات المنصة</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                {GROUPS.map(group => {
                    const groupFeatures = features.filter(f => f.group === group);
                    return (
                        <div key={group} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
                            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                                <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{group}</h3>
                                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                    {groupFeatures.filter(f => f.enabled).length}/{groupFeatures.length} مفعّل
                                </p>
                            </div>
                            <div style={{ padding: '8px 0' }}>
                                {groupFeatures.map(feature => (
                                    <div key={feature.id} style={{
                                        display: 'flex', alignItems: 'center', padding: '14px 20px',
                                        borderBottom: '1px solid rgba(30,45,74,0.3)',
                                        opacity: saving === feature.id ? 0.6 : 1,
                                        transition: 'opacity 0.2s',
                                    }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '14px', fontWeight: '600', color: feature.enabled ? 'var(--text-primary)' : 'var(--text-secondary)', marginBottom: '3px' }}>
                                                {feature.name}
                                            </div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{feature.description}</div>
                                            <div style={{ fontSize: '10px', color: 'var(--accent)', marginTop: '3px', fontWeight: '600' }}>{feature.gyms}</div>
                                        </div>
                                        <label className="toggle" style={{ flexShrink: 0 }}>
                                            <input
                                                type="checkbox"
                                                checked={feature.enabled}
                                                onChange={() => toggle(feature.id)}
                                                disabled={saving !== null}
                                            />
                                            <span className="toggle-slider" />
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
