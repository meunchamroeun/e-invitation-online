export default function AdminLoading() {
  return (
    <div role="status" className="space-y-5 motion-safe:animate-pulse">
      <span className="sr-only">Loading administration data</span>
      <div>
        <div className="h-9 w-44 rounded-xl bg-line" />
        <div className="mt-2.5 h-4 w-2/3 max-w-96 rounded-lg bg-line" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-2xl border border-[#e7e1d5] bg-white p-4">
            <div className="h-3 w-20 rounded bg-line" />
            <div className="mt-3 h-7 w-14 rounded bg-line" />
          </div>
        ))}
      </div>
      <div className="h-24 rounded-2xl border border-[#e7e1d5] bg-white" />
      <div className="h-72 rounded-2xl border border-[#e7e1d5] bg-white" />
    </div>
  );
}
