import { Header } from "@/components/layout/Header";

export default function HelpPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Help</h1>
        <p className="text-gray-600">Contact support at support@allyhomeserv.com. (Placeholder for Day-1.)</p>
      </main>
    </div>
  );
}
