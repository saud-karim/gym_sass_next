import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const raw = localStorage.getItem('gym-saas-auth');
        if (raw) {
            try {
                const state = JSON.parse(raw);
                const token = state?.state?.token;
                if (token) config.headers.Authorization = `Bearer ${token}`;
            } catch { }
        }
    }
    return config;
});

// Auto-logout on 401
api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401 && typeof window !== 'undefined') {
            localStorage.removeItem('gym-saas-auth');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ─── Auth ───────────────────────────────────────────────────────────────────
export const authApi = {
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),
    me: () => api.get('/auth/me'),
};

// ─── Tenants (Super Admin) ───────────────────────────────────────────────────
export const tenantsApi = {
    getAll: (params?: Record<string, any>) => api.get('/tenants', { params }),
    getById: (id: string) => api.get(`/tenants/${id}`),
    getAnalytics: (id: string) => api.get(`/tenants/${id}/analytics`),
    getDashboardStats: () => api.get('/tenants/stats'),
    create: (data: Record<string, any>) => api.post('/tenants', data),
    update: (id: string, data: Record<string, any>) => api.patch(`/tenants/${id}`, data),
    suspend: (id: string) => api.patch(`/tenants/${id}/suspend`, {}),
    activate: (id: string) => api.patch(`/tenants/${id}/activate`, {}),
    delete: (id: string) => api.delete(`/tenants/${id}`),
};

// ─── Analytics ───────────────────────────────────────────────────────────────
export const analyticsApi = {
    getDashboard: (tenantId: string) => api.get('/analytics/dashboard', { params: { tenantId } }),
    getRevenue: (tenantId: string, startDate: string, endDate: string) =>
        api.get('/analytics/revenue', { params: { tenantId, startDate, endDate } }),
    getMembers: (tenantId: string) => api.get('/analytics/members', { params: { tenantId } }),
    getAttendance: (tenantId: string, startDate: string, endDate: string) =>
        api.get('/analytics/attendance', { params: { tenantId, startDate, endDate } }),
    getBestPackages: (tenantId: string) => api.get('/analytics/best-selling-packages', { params: { tenantId } }),
    getBranchComparison: (tenantId: string) => api.get('/analytics/branch-comparison', { params: { tenantId } }),
};

// ─── Plans ───────────────────────────────────────────────────────────────────
export const plansApi = {
    getAll: (config?: any) => api.get('/plans', config),
    getById: (id: string) => api.get(`/plans/${id}`),
    create: (data: Record<string, any>) => api.post('/plans', data),
    update: (id: string, data: Record<string, any>) => api.patch(`/plans/${id}`, data),
    delete: (id: string) => api.delete(`/plans/${id}`),
};

// ─── Branches ────────────────────────────────────────────────────────────────
export const branchesApi = {
    getAll: (params?: Record<string, any>) => api.get('/branches', { params }),
    getById: (id: string) => api.get(`/branches/${id}`),
    getAnalytics: (id: string) => api.get(`/branches/${id}/analytics`),
    create: (data: Record<string, any>) => api.post('/branches', data),
    update: (id: string, data: Record<string, any>) => api.patch(`/branches/${id}`, data),
    delete: (id: string) => api.delete(`/branches/${id}`),
};

// ─── Employees ───────────────────────────────────────────────────────────────
export const employeesApi = {
    getAll: (params?: Record<string, any>) => api.get('/employees', { params }),
    getById: (id: string) => api.get(`/employees/${id}`),
    getPerformance: (id: string) => api.get(`/employees/${id}/performance`),
    create: (data: Record<string, any>) => api.post('/employees', data),
    update: (id: string, data: Record<string, any>) => api.patch(`/employees/${id}`, data),
    delete: (id: string) => api.delete(`/employees/${id}`),
};

// ─── Members ─────────────────────────────────────────────────────────────────
export const membersApi = {
    getAll: (params?: Record<string, any>) => api.get('/members', { params }),
    search: (q: string) => api.get('/members/search', { params: { q } }),
    getById: (id: string) => api.get(`/members/${id}`),
    getQrCode: (id: string) => api.get(`/members/${id}/qr-code`),
    create: (data: Record<string, any>) => api.post('/members', data),
    update: (id: string, data: Record<string, any>) => api.patch(`/members/${id}`, data),
    delete: (id: string) => api.delete(`/members/${id}`),
};

// ─── Subscriptions ───────────────────────────────────────────────────────────
export const subscriptionsApi = {
    getTypes: (params?: Record<string, any>) => api.get('/subscription-types', { params }),
    createType: (data: Record<string, any>) => api.post('/subscription-types', data),
    updateType: (id: string, data: Record<string, any>) => api.patch(`/subscription-types/${id}`, data),
    getMemberSubs: (params?: Record<string, any>) => api.get('/member-subscriptions', { params }),
    create: (data: Record<string, any>) => api.post('/member-subscriptions', data),
    freeze: (id: string, days: number) => api.patch(`/member-subscriptions/${id}/freeze`, { days }),
    unfreeze: (id: string) => api.patch(`/member-subscriptions/${id}/unfreeze`, {}),
};

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentsApi = {
    getAll: (params?: Record<string, any>) => api.get('/payments', { params }),
    getById: (id: string) => api.get(`/payments/${id}`),
    getReceipt: (id: string) => api.get(`/payments/${id}/receipt`),
    getSummary: (params?: Record<string, any>) => api.get('/payments/summary', { params }),
    getRevenueReport: (tenantId: string, startDate: string, endDate: string) =>
        api.get('/payments/reports/revenue', { params: { tenantId, startDate, endDate } }),
    create: (data: Record<string, any>) => api.post('/payments', data),
};

// ─── Expenses ────────────────────────────────────────────────────────────────
export const expensesApi = {
    getAll: (params?: Record<string, any>) => api.get('/expenses', { params }),
    getReport: (tenantId: string, startDate: string, endDate: string) =>
        api.get('/expenses/reports/expenses', { params: { tenantId, startDate, endDate } }),
    create: (data: Record<string, any>) => api.post('/expenses', data),
    update: (id: string, data: Record<string, any>) => api.patch(`/expenses/${id}`, data),
    delete: (id: string) => api.delete(`/expenses/${id}`),
};

// ─── Attendance ───────────────────────────────────────────────────────────────
export const attendanceApi = {
    getAll: (params?: Record<string, any>) => api.get('/attendance', { params }),
    getToday: (branchId: string) => api.get(`/attendance/today/${branchId}`),
    checkIn: (data: Record<string, any>) => api.post('/attendance/check-in', data),
    checkOut: (attendanceId: string) => api.post('/attendance/check-out', { attendanceId }),
};

// ─── Coaching ────────────────────────────────────────────────────────────────
export const coachingApi = {
    getWorkouts: (params?: Record<string, any>) => api.get('/workout-programs', { params }),
    createWorkout: (data: Record<string, any>) => api.post('/workout-programs', data),
    getDietPlans: (params?: Record<string, any>) => api.get('/diet-plans', { params }),
    createDietPlan: (data: Record<string, any>) => api.post('/diet-plans', data),
    getProgress: (memberId: string) => api.get(`/progress-logs/member/${memberId}`),
    addProgress: (data: Record<string, any>) => api.post('/progress-logs', data),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationsApi = {
    getAll: (params?: Record<string, any>) => api.get('/notifications', { params }),
    getUnreadCount: (userId: string) => api.get(`/notifications/unread-count/${userId}`),
    sendBulk: (data: Record<string, any>) => api.post('/notifications/send-bulk', data),
    markAllRead: (userId: string) => api.patch(`/notifications/user/${userId}/read-all`, {}),
};
