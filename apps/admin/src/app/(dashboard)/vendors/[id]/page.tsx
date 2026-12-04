/**
 * Full-screen Vendor Details page (/vendors/[id]).
 * TODO: Fetch vendor details, menu, appointments, payments, and call logs from Phase 4+ APIs.
 */
import { VendorDetailClient } from './components';

export default async function VendorDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VendorDetailClient vendorId={id} />;
}
