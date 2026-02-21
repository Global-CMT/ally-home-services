import { Header } from "@/components/layout/Header";

export default function DisputePolicyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Dispute policy</h1>
        <p className="text-gray-600 mb-4">
          If you’re not satisfied with a completed job, contact us with your booking details. We’ll review and mediate between you and the pro. Refund and resolution workflows are handled case-by-case.
        </p>
      </main>
    </div>
  );
}
