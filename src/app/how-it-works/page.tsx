import { Header } from "@/components/layout/Header";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">How it works</h1>
        <ol className="list-decimal list-inside space-y-4 text-gray-600">
          <li>Enter your ZIP and choose a service.</li>
          <li>Complete a short wizard (60–90 seconds).</li>
          <li>Ally invites top pros; they send you bids.</li>
          <li>Compare bids and select a pro. Contact stays private until you book.</li>
          <li>Book and get the job done. Pay through Ally when applicable.</li>
        </ol>
        <div className="mt-8">
          <Link href="/request"><Button>Start your request</Button></Link>
        </div>
      </main>
    </div>
  );
}
