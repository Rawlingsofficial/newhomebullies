import { Logo } from "@/components/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminPassword } from "@/lib/auth";

export default function LoginPage() {
  const configured = adminPassword() !== null;
  const usingDevPassword = !process.env.ADMIN_PASSWORD && configured;

  return (
    <div className="grain flex flex-1 items-center justify-center bg-ink px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-10 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-3xl border border-line-dark bg-ink-2 p-8 text-cream">
          <h1 className="font-display text-2xl font-bold">Owner login</h1>
          <p className="mt-1 text-sm text-cream/60">Update puppies, parents and contact info.</p>
          {configured ? (
            <LoginForm />
          ) : (
            <p className="mt-6 rounded-2xl bg-brown-800 p-4 text-sm text-cream/80">
              Login is turned off until an <code className="text-gold-light">ADMIN_PASSWORD</code>{" "}
              is set in the Netlify environment variables.
            </p>
          )}
          {usingDevPassword && (
            <p className="mt-5 text-xs text-cream/40">
              Local dev: the password is <code className="text-gold-light">bully</code> until you set ADMIN_PASSWORD.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
