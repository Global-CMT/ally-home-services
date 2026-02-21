import { notFound } from "next/navigation";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { BadgeCheck } from "lucide-react";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// Masked profile: display name + business alias only; no address, phone, email
export default async function VendorProfilePage({
  params,
}: {
  params: Promise<{ vendorPublicId: string }>;
}) {
  const { vendorPublicId } = await params;
  const prisma = getPrisma();
  const vendor = await prisma.vendorProfile.findUnique({
    where: { publicId: vendorPublicId, status: "APPROVED" },
    include: {
      portfolioPhotos: { where: { approved: true }, orderBy: { order: "asc" } },
      serviceAreas: { include: { subcategory: true } },
    },
  });

  if (!vendor) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-8">
        <div className="card p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-full bg-ally-primary/10 flex items-center justify-center text-2xl font-semibold text-ally-primary">
              {vendor.displayName.charAt(0)}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                {vendor.displayName}
                {vendor.businessAlias && (
                  <span className="text-gray-600 font-normal">· {vendor.businessAlias}</span>
                )}
                <BadgeCheck className="h-5 w-5 text-ally-trust" />
              </h1>
              <p className="text-sm text-gray-500 mt-1">Verified Pro</p>
              {vendor.bio && (
                <p className="mt-2 text-gray-600">{vendor.bio}</p>
              )}
            </div>
          </div>
        </div>

        <div className="card p-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-4">Services</h2>
          <ul className="flex flex-wrap gap-2">
            {vendor.serviceAreas.map((a) => (
              <li key={a.id} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
                {a.subcategory.name}
              </li>
            ))}
          </ul>
        </div>

        {vendor.portfolioPhotos.length > 0 && (
          <div className="card p-6">
            <h2 className="font-medium text-gray-900 mb-4">Project gallery</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {vendor.portfolioPhotos.map((p) => (
                <div key={p.id} className="aspect-square relative rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={p.url}
                    alt={p.caption ?? "Project"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-sm text-gray-500 text-center">
          Contact and full address are shared only after you book through Ally.
        </p>
      </main>
    </div>
  );
}
