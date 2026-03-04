'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import SuperAdminSidebar from '@/components/SuperAdminSidebar';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, user, hasHydrated } = useAuthStore();
    const router = useRouter();

    useEffect(() => {
        if (!hasHydrated) return;
        if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
            router.replace('/login');
        }
    }, [isAuthenticated, user, hasHydrated, router]);

    if (!hasHydrated || !isAuthenticated || user?.role !== 'SUPER_ADMIN') return null;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <SuperAdminSidebar />
            <main style={{
                flex: 1,
                marginRight: '240px',
                padding: '32px',
                minHeight: '100vh',
                transition: 'margin-right 0.3s ease',
            }}>
                {children}
            </main>
        </div>
    );
}
