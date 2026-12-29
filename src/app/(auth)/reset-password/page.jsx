"use client";

import AuthShell, { FIELD_CLASSES, BUTTON_CLASSES } from '@/components/elements/AuthShell';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ResetPassword() {
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState('');

    // Link format: /reset-password#token=abc
    useEffect(() => {
        const value = new URLSearchParams(window.location.hash.slice(1)).get('token');
        if (value) {
            setToken(value);
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        // same idea as the Change Password page: 8+ characters and a reasonable mix
        const score = [password.length >= 8, password.length >= 12, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
        if (password.length < 8 || score < 3) return setError('Use 8+ characters with a mix of cases, numbers or symbols.');
        if (password !== confirm) return setError('Passwords do not match.');

        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_LEADSTOR_REST}/services/leadstor/resetPassword`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setError(data.error || 'Could not reset the password.');
                return;
            }
            setDone(true);
        } catch {
            setError('Could not reset the password. The link may have expired.');
        } finally {
            setLoading(false);
        }
    }

    const field = "w-full rounded-md border border-gray-300 px-4 py-2.5";

    return (
        <AuthShell title="Set a new password" subtitle="Choose a password you haven't used before.">
            {done ? (
                <p role="status" className="mt-6 rounded-md border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">Your password has been updated.</p>
            ) : !token ? (
                <p className="mt-6 text-sm text-gray-700">Open this page using the link in your email.</p>
            ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <label className="block text-sm font-medium text-gray-700">
                        New password
                        <input type="password" autoComplete="new-password" maxLength={45} value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD_CLASSES} />
                    </label>
                    <label className="block text-sm font-medium text-gray-700">
                        Confirm password
                        <input type="password" autoComplete="new-password" maxLength={45} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={FIELD_CLASSES} />
                    </label>
                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                    <button disabled={loading} className={BUTTON_CLASSES}>
                        {loading ? 'Saving...' : 'Reset password'}
                    </button>
                </form>
            )}
        </AuthShell>
    );
}