import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '@/lib/api';

export type UserRole = 'SUPER_ADMIN' | 'GYM_OWNER' | 'BRANCH_MANAGER' | 'COACH' | 'RECEPTIONIST' | 'MEMBER';

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    tenantId?: string;
    branchId?: string;
    avatar?: string;
}

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    isAuthenticated: boolean;
    hasHydrated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    refreshMe: () => Promise<void>;
    setHasHydrated: (state: boolean) => void;
}

const getAvatar = (firstName?: string, lastName?: string) =>
    `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || 'U';

const mapRole = (role: string): UserRole =>
    (['SUPER_ADMIN', 'GYM_OWNER', 'BRANCH_MANAGER', 'COACH', 'RECEPTIONIST', 'MEMBER'].includes(role)
        ? role : 'MEMBER') as UserRole;

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            hasHydrated: false,
            setHasHydrated: (state: boolean) => set({ hasHydrated: state }),

            login: async (email: string, password: string) => {
                try {
                    const { data } = await authApi.login(email, password);
                    const u = data.user || data;
                    const token = data.token || data.accessToken || data.access_token;

                    const user: AuthUser = {
                        id: u.id,
                        name: `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() || u.name || email,
                        email: u.email,
                        role: mapRole(u.role),
                        tenantId: u.tenantId ?? u.employee?.tenantId,
                        branchId: u.branchId ?? u.employee?.branchId,
                        avatar: getAvatar(u.firstName, u.lastName),
                    };

                    set({ user, token, isAuthenticated: true });
                    return { success: true };
                } catch (err: any) {
                    const msg = err.response?.data?.message || err.message || 'خطأ في الاتصال بالخادم';
                    return { success: false, error: Array.isArray(msg) ? msg[0] : msg };
                }
            },

            logout: () => set({ user: null, token: null, isAuthenticated: false }),

            refreshMe: async () => {
                try {
                    const { data } = await authApi.me();
                    const u = data;
                    const current = get().user;
                    set({
                        user: {
                            ...current!,
                            id: u.id,
                            name: `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() || current?.name || '',
                            email: u.email,
                            role: mapRole(u.role),
                            tenantId: u.tenantId ?? u.employee?.tenantId,
                            branchId: u.branchId ?? u.employee?.branchId,
                        },
                    });
                } catch { }
            },
        }),
        {
            name: 'gym-saas-auth',
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.setHasHydrated(true);
                }
            }
        }
    )
);
