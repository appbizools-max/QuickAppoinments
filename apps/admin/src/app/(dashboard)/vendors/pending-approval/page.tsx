/**
 * Pending Vendor Approvals page (pre-filtered to Pending tab).
 * TODO: Connect to Phase 4 admin vendor approval API via hooks.
 */
import { VendorDirectoryClient } from '../components';

export default function PendingVendorApprovalsPage() {
  return (
    <VendorDirectoryClient
      initialTab="Pending"
      breadcrumb="Vendors / Pending approvals"
      title="Pending approvals"
    />
  );
}
