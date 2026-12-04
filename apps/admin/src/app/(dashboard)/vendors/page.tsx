/**
 * Vendors Directory page with status tabs and right-hand inspector drawer.
 * TODO: Connect to Phase 4 admin vendors list/approval API via hooks.
 */
import { VendorDirectoryClient } from './components';

export default function VendorsPage() {
  return <VendorDirectoryClient initialTab="All" />;
}
