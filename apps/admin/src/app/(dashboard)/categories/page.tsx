/**
 * Categories & search keywords management page.
 * TODO: Connect to Phase 4+ categories API via hooks.
 */
const CATEGORIES = [
  { name: 'Salon & Hair', slug: 'salon-hair', keywords: 'haircut, beard, shave, hair color', active: true },
  { name: 'Spa & Wellness', slug: 'spa-wellness', keywords: 'massage, facial, ayurveda', active: true },
  { name: 'Auto Mechanic', slug: 'auto-mechanic', keywords: 'car service, bike repair, oil change', active: true },
  { name: 'Medical Clinic', slug: 'medical-clinic', keywords: 'doctor, consultation, physician', active: true },
];

export default function CategoriesPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[11px] font-medium text-gray-500">Platform / Categories</div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Categories</h1>
        </div>
        <button
          type="button"
          className="rounded-lg bg-[#127947] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f663c]"
        >
          + Add Category
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">Slug</th>
              <th className="px-4 py-2.5">Search Keywords</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {CATEGORIES.map((c) => (
              <tr key={c.slug} className="hover:bg-gray-50">
                <td className="px-4 py-2.5 font-semibold text-gray-900">{c.name}</td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-gray-500">{c.slug}</td>
                <td className="px-4 py-2.5 text-gray-600">{c.keywords}</td>
                <td className="px-4 py-2.5">
                  <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                    {c.active ? 'Active' : 'Hidden'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
