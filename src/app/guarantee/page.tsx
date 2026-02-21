import { Header } from "@/components/layout/Header";

export default function GuaranteePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Ally Guarantee</h1>
        <p className="text-gray-600 mb-4">
          Ally acts as your trusted intermediary. We verify pros, show typical pricing, and keep communication on-platform until you book. We seek the best matched pricing options for your request.
        </p>
        <p className="text-gray-600">
          For pay-through-Ally jobs, we release payment to the pro after you confirm completion. Disputes are handled through our dispute policy.
        </p>
      </main>
    </div>
  );
}
