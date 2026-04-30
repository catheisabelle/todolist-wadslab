import { GetServerSideProps } from "next";
import { getProviders, signIn, getSession } from "next-auth/react";
import { useState } from "react";

interface LoginProps {
  providers: Record<string, any>;
}

export default function Login({ providers }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    const response = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    setBusy(false);
    if (response?.error) {
      setError(response.error);
      return;
    }

    if (response?.ok) {
      window.location.href = "/";
    }
  };

  return (
    <div className="min-h-screen px-4 py-10 sm:px-6 lg:px-8 bg-slate-50">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-soft">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Todo manager</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-900">Sign in to manage your tasks</h1>
          <p className="mt-2 text-slate-600">Use the form below or continue with GitHub if configured.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-semibold text-slate-800">Password login</h2>
            <p className="mt-2 text-sm text-slate-600">Enter your credentials to access your personalized todo list.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-white px-4 py-3 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-white px-4 py-3 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              {error && <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-700">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div className="mt-6 space-y-4">
              {Object.values(providers).map((provider: any) => {
                if (provider.id === "credentials") {
                  return null;
                }
                const isGoogle = provider.id === "google";
                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => signIn(provider.id, { callbackUrl: "/" })}
                    className={`w-full rounded-2xl border px-4 py-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-200 ${isGoogle ? "border-slate-200 bg-white text-slate-900 hover:bg-slate-100" : "border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200"}`}
                  >
                    {isGoogle ? (
                      <span className="inline-flex items-center justify-center gap-2">
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22.5 12.24c0-.82-.08-1.61-.24-2.38H12v4.51h5.99c-.26 1.35-1.04 2.49-2.22 3.26v2.72h3.59c2.1-1.94 3.3-4.77 3.3-8.11z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.47-.98 7.29-2.67l-3.59-2.72c-.99.67-2.27 1.06-3.7 1.06-2.84 0-5.25-1.92-6.11-4.51H1.28v2.83C3.09 20.81 7.28 23 12 23z" fill="#34A853"/>
                          <path d="M5.89 14.16c-.22-.67-.35-1.38-.35-2.16s.13-1.49.35-2.16V7.01H1.28A11.99 11.99 0 0 0 0 12c0 1.92.45 3.74 1.28 5.49l4.61-3.33z" fill="#FBBC05"/>
                          <path d="M12 4.77c1.61 0 3.05.55 4.19 1.63l3.14-3.14C17.45 1.38 14.95.5 12 .5 7.28.5 3.09 2.69 1.28 5.99l4.61 3.33C6.75 6.69 9.16 4.77 12 4.77z" fill="#EA4335"/>
                        </svg>
                        Continue with Google
                      </span>
                    ) : (
                      `Continue with ${provider.name}`
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <p className="mt-8 text-center text-sm text-slate-600">
          Need an account? <a href="/register" className="font-semibold text-slate-900 hover:text-slate-700">Register here</a>.
        </p>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);
  if (session) {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }

  const providers = await getProviders();
  return {
    props: { providers: providers ?? {} },
  };
};
