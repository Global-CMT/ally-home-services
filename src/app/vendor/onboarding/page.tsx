import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";

export default async function VendorOnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ pending?: string }>;
}) {
  const params = await searchParams;
  const pending = params.pending === "1";

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12 text-center">
        {pending ? (
          <>
            <h1 className="text-2xl font-semibold text-gray-900 mb-4">
              Application received
            </h1>
            <p className="text-gray-600 mb-6">
              We’ll review your application and get back to you. Once approved, you’ll get access to the vendor dashboard and can start receiving invites.
            </p>
          </>
        ) : null}
        <Link href="/vendor/dashboard">
          <Button>Go to dashboard</Button>
        </Link>
      </main>
    </div>
  );
}
