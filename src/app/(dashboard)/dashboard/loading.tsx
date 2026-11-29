export default function DashboardLoading() {
  return (
    <div role="status" className="space-y-5 motion-safe:animate-pulse">
      <span className="sr-only">Loading</span>
      <div>
        <div className="h-8 w-44 rounded-xl bg-line" />
        <div className="mt-2 h-4 w-64 rounded-lg bg-line" />
      </div>
      <div className="h-44 rounded-3xl border border-line bg-white" />
      <div className="h-64 rounded-3xl border border-line bg-white" />
    </div>
  );
}
