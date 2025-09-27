import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <>
            <Head title="تسجيل الدخول" />
            
            <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0" dir="rtl">
                <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row dark:bg-gray-900 sm:p-0">
                    <div className="flex flex-col flex-1">
                        <div className="w-full max-w-md pt-10 mx-auto">
                            <Link
                                href="/"
                                className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                            >
                                <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                                العودة للرئيسية
                            </Link>
                        </div>
                        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                            <div>
                                <div className="mb-5 sm:mb-8">
                                    <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                                        تسجيل الدخول
                                    </h1>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        أدخل بريدك الإلكتروني وكلمة المرور لتسجيل الدخول!
                                    </p>
                                </div>
                                <div>
                                    <form onSubmit={submit}>
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                    البريد الإلكتروني <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="email"
                                                    placeholder="أدخل بريدك الإلكتروني"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                                    value={data.email}
                                                    onChange={(e) => setData('email', e.target.value)}
                                                />
                                                {errors.email && (
                                                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                    كلمة المرور <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        placeholder="أدخل كلمة المرور"
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                                        value={data.password}
                                                        onChange={(e) => setData('password', e.target.value)}
                                                    />
                                                    <span
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute z-30 -translate-y-1/2 cursor-pointer left-4 top-1/2"
                                                    >
                                                        {showPassword ? (
                                                            <svg className="fill-gray-500 dark:fill-gray-400 size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="fill-gray-500 dark:fill-gray-400 size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                                            </svg>
                                                        )}
                                                    </span>
                                                </div>
                                                {errors.password && (
                                                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        className="w-4 h-4 text-brand-600 focus:ring-brand-500 border-gray-300 rounded"
                                                        checked={data.remember}
                                                        onChange={(e) => setData('remember', e.target.checked as any)}
                                                    />
                                                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                                                        تذكرني
                                                    </span>
                                                </div>
                                                <Link
                                                    href={route('password.request')}
                                                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                                                >
                                                    نسيت كلمة المرور؟
                                                </Link>
                                            </div>
                                            <div>
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:opacity-50"
                                                >
                                                    {processing ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>

                                    <div className="mt-5">
                                        <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                                            ليس لديك حساب؟ {""}
                                            <Link
                                                href={route('register')}
                                                className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                                            >
                                                إنشاء حساب جديد
                                            </Link>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="items-center hidden w-full h-full lg:w-1/2 bg-brand-950 dark:bg-white/5 lg:grid">
                        <div className="relative flex items-center justify-center z-1">
                            <div className="flex flex-col items-center max-w-xs">
                                <Link href="/" className="block mb-4">
                                    <img
                                        width={231}
                                        height={48}
                                        src="/react/images/logo/auth-logo.svg"
                                        alt="Logo"
                                    />
                                </Link>
                                <p className="text-center text-gray-400 dark:text-white/60">
                                    لوحة تحكم حديثة ومتطورة لإدارة مشروعك
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
} 