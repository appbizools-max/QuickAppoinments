/**
 * Reviews moderation page.
 * TODO: Connect to Phase 4+ reviews moderation API via hooks.
 */
const REVIEWS = [
  { id: '1', customer: 'Priya Menon', branch: 'Nizam Heritage Salon', rating: 5, comment: 'Clean studio and punctual staff.', status: 'Visible' },
  { id: '2', customer: 'Rahul Verma', branch: 'Veda Hair Lounge', rating: 2, comment: 'Long wait time despite booking.', status: 'Flagged' },
];

export default function ReviewsPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500">Operations / Reviews</div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-gray-900">Reviews Moderation</h1>
      </div>

      <div className="space-y-3">
        {REVIEWS.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-900">{r.customer}</span>
                <span className="text-[11px] text-gray-400">·</span>
                <span className="text-[11px] text-gray-500">{r.branch}</span>
                <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#127947]">
                  {r.rating} ★
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-600">{r.comment}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
              >
                Hide
              </button>
              <button
                type="button"
                className="rounded-md bg-[#127947] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#0f663c]"
              >
                Approve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
