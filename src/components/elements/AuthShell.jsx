import Link from 'next/link';

export const FIELD_CLASSES =
    "mt-1 block w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-base text-gray-900 shadow-sm " +
    "placeholder:text-gray-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20";

export const BUTTON_CLASSES =
    "flex w-full items-center justify-center rounded-md bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm " +
    "transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70";

export default function AuthShell({ title, subtitle, children }) {
    return (
        <section className="relative flex min-h-screen flex-col overflow-hidden bg-[#EEF3FA]">
            <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                {[[160, 0.35], [280, 0.25], [400, 0.18]].map(([r, o]) => (
                    <g key={r} fill="none" stroke="#85B7EB" strokeOpacity={o}>
                        <circle cx="0" cy="0" r={r} />
                        <circle cx="100%" cy="100%" r={r} />
                    </g>
                ))}
            </svg>

            <div className="relative flex flex-1 items-center justify-center px-6 py-8">
                <div className="w-full max-w-md">
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
                    <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
                    {children}
                    <Link href="/signin" className="mt-6 block text-center text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                        Back to sign in
                    </Link>
                </div>
            </div>

            <footer className="relative flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6 pb-5 pt-2 text-xs text-gray-500 sm:text-sm">
                <span>Copyright © {new Date().getFullYear()} <a href="https://leadstor.in" className="hover:underline">Leadstor.in</a></span>
                <a href="https://leadstor.in/contact" className="hover:underline">Contact Us</a>
                <a href="https://leadstor.in/terms-of-use" className="hover:underline">Terms Of Service</a>
                <a href="https://leadstor.in/privacy-policy" className="hover:underline">Privacy Policy</a>
            </footer>
        </section>
    );
}