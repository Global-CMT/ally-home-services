import Link from "next/link";
import { Shield, Clock, BadgeCheck, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TrustBlock() {
  return (
    <section className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">How it works</h2>
        <p className="text-gray-600 mb-10 max-w-2xl">
          Ally is your trusted intermediary. We match you with verified pros, show typical pricing, and keep your project on-platform until you’re ready to book.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ally-primary/10">
              <Shield className="h-6 w-6 text-ally-primary" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Verification</h3>
              <p className="text-sm text-gray-600">Pros are vetted. License and insurance checked where required.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ally-primary/10">
              <Clock className="h-6 w-6 text-ally-primary" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">60-second intake</h3>
              <p className="text-sm text-gray-600">Short wizard. We do the haggling and find the best matched pricing.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ally-primary/10">
              <BadgeCheck className="h-6 w-6 text-ally-primary" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Typical pricing</h3>
              <p className="text-sm text-gray-600">See typical ranges before and after bids. No surprises.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ally-primary/10">
              <MessageCircle className="h-6 w-6 text-ally-primary" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">In-app messaging</h3>
              <p className="text-sm text-gray-600">Talk to pros on-platform. Contact details only after booking.</p>
            </div>
          </div>
        </div>
        <div className="mt-12 text-center">
          <Link href="/request">
            <Button size="lg">Start your request</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
