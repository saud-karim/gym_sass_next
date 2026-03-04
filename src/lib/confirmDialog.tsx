import { toast } from 'react-hot-toast';

export const customConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
        toast((t) => (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{message}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={() => { toast.dismiss(t.id); resolve(true); }}
                        style={{
                            padding: '6px 14px', fontSize: '12px', background: '#ef4444', color: 'white',
                            border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: 'bold'
                        }}
                    >
                        تأكيد
                    </button>
                    <button
                        onClick={() => { toast.dismiss(t.id); resolve(false); }}
                        style={{
                            padding: '6px 14px', fontSize: '12px', background: 'var(--bg-secondary)', color: 'var(--text-secondary)',
                            border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Cairo', fontWeight: 'bold'
                        }}
                    >
                        إلغاء
                    </button>
                </div>
            </div>
        ), {
            duration: Infinity,
            position: 'top-center',
            style: { background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '16px', borderRadius: '12px' }
        });
    });
};
