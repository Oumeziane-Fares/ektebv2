import { Head, Link, useForm } from '@inertiajs/react';

export default function ForgotPassword() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <>
            <Head title="نسيت كلمة المرور" />
            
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
                                        نسيت كلمة المرور
                                    </h1>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        أدخل بريدك الإلكتروني لإرسال رابط إعادة تعيين كلمة المرور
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
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:opacity-50"
                                                >
                                                    {processing ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>

                                    <div className="mt-5">
                                        <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                                            تذكرت كلمة المرور؟ {""}
                                            <Link
                                                href={route('login')}
                                                className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                                            >
                                                تسجيل الدخول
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
                                    سنساعدك في استعادة حسابك بأمان
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
} 