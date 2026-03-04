'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Eye, EyeOff, Dumbbell, Lock, Mail, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login, user } = useAuthStore();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await login(email, password);
        setLoading(false);
        if (result.success) {
            const role = useAuthStore.getState().user?.role;
            const routes: Record<string, string> = {
                SUPER_ADMIN: '/super-admin',
                GYM_OWNER: '/gym-owner',
                BRANCH_MANAGER: '/branch-manager',
                COACH: '/coach',
                RECEPTIONIST: '/receptionist',
                MEMBER: '/login',
            };
            router.push(routes[role ?? ''] ?? '/login');
        } else {
            setError(result.error || 'حدث خطأ');
        }

    };

    const fillDemo = (demoEmail: string) => {
        setEmail(demoEmail);
        setPassword('Admin123!@#');
        setError('');
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'radial-gradient(ellipse at 60% 0%, rgba(16,185,129,0.12) 0%, transparent 60%), radial-gradient(ellipse at 0% 100%, rgba(59,130,246,0.08) 0%, transparent 60%), var(--bg-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Background decorations */}
            <div style={{
                position: 'absolute', top: '10%', right: '5%', width: '300px', height: '300px',
                borderRadius: '50%', background: 'rgba(16,185,129,0.05)', filter: 'blur(60px)', pointerEvents: 'none',
            }} />
            <div style={{
                position: 'absolute', bottom: '10%', left: '5%', width: '400px', height: '400px',
                borderRadius: '50%', background: 'rgba(59,130,246,0.04)', filter: 'blur(80px)', pointerEvents: 'none',
            }} />

            <div style={{ width: '100%', maxWidth: '440px', animation: 'fadeInUp 0.6s ease' }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        width: '72px', height: '72px', borderRadius: '20px',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        boxShadow: '0 8px 32px rgba(16,185,129,0.4)',
                        marginBottom: '20px',
                        animation: 'pulse-glow 3s ease-in-out infinite',
                    }}>
                        <Dumbbell size={36} color="white" />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '6px' }}>
                        <span className="gradient-text">Gym</span>SaaS
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                        منصة إدارة الجيمات الذكية
                    </p>
                </div>

                {/* Card */}
                <div className="glass-card" style={{ padding: '36px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px' }}>
                        مرحباً بك 👋
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '28px' }}>
                        سجل دخولك للوصول للوحة التحكم
                    </p>

                    <form onSubmit={handleSubmit}>
                        {/* Email */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                                البريد الإلكتروني
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    className="input-dark"
                                    type="email"
                                    placeholder="example@gym.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    style={{ paddingRight: '44px' }}
                                    dir="ltr"
                                />
                                <Mail size={16} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                            </div>
                        </div>

                        {/* Password */}
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                                كلمة المرور
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    className="input-dark"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                    style={{ paddingRight: '44px', paddingLeft: '44px' }}
                                    dir="ltr"
                                />
                                <Lock size={16} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 0 }}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                                borderRadius: '10px', padding: '10px 14px', marginBottom: '16px', color: '#f87171', fontSize: '13px',
                            }}>
                                <AlertCircle size={15} />
                                {error}
                            </div>
                        )}

                        <button className="btn-primary" type="submit" disabled={loading}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                                    جاري تسجيل الدخول...
                                </span>
                            ) : 'تسجيل الدخول'}
                        </button>
                    </form>
                </div>

                {/* Demo accounts */}
                <div style={{ marginTop: '24px' }}>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '12px' }}>
                        حسابات تجريبية للتجربة السريعة
                    </p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {[
                            { label: '👑 Super Admin', email: 'superadmin@gym.com' },
                            { label: '🏢 Gym Owner', email: 'owner@gym.com' },
                            { label: '📋 Manager', email: 'manager@gym.com' },
                            { label: '💪 Coach', email: 'coach@gym.com' },
                            { label: '🖥️ Receptionist', email: 'reception@gym.com' },
                        ].map(item => (
                            <button
                                key={item.email}
                                onClick={() => fillDemo(item.email)}
                                style={{
                                    background: 'rgba(20,27,45,0.8)', border: '1px solid var(--border)',
                                    borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer',
                                    fontSize: '11px', fontFamily: 'Cairo', padding: '7px 12px',
                                    transition: 'all 0.2s',
                                }}
                                onMouseEnter={e => {
                                    (e.currentTarget).style.borderColor = 'var(--accent)';
                                    (e.currentTarget).style.color = 'var(--accent-light)';
                                }}
                                onMouseLeave={e => {
                                    (e.currentTarget).style.borderColor = 'var(--border)';
                                    (e.currentTarget).style.color = 'var(--text-secondary)';
                                }}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

            </div>

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
}
