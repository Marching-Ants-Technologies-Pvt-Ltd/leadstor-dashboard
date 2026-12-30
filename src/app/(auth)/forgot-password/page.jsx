"use client";

import AuthShell, { FIELD_CLASSES, BUTTON_CLASSES } from '@/components/elements/AuthShell';
import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_LEADSTOR_REST}/services/leadstor/forgotPassword`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim() }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setError(data.error || 'Something went wrong. Please try again.');
                return;
            }
            setSent(true);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthShell title="Forgot password" subtitle="Enter your email and we'll send you a reset link.">
            {sent ? (
                <p role="status" className="mt-6 rounded-md border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
                    We have sent a password reset link to your email. It expires in 30 minutes.
                </p>
            ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <label className="block text-sm font-medium text-gray-700">
                        Email
                        <input type="email" required autoFocus autoComplete="email" placeholder="you@company.com"
                            value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD_CLASSES} />
                    </label>
                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                    <button disabled={loading} className={BUTTON_CLASSES}>
                        {loading ? 'Sending...' : 'Send reset link'}
                    </button>
                </form>
            )}
        </AuthShell>
    );
}