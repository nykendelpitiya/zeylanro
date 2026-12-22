export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-6 animate-pulse">
        <div className="h-7 w-56 rounded-md bg-muted" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-28 rounded-none bg-muted" />
          <div className="h-28 rounded-none bg-muted" />
          <div className="h-28 rounded-none bg-muted" />
          <div className="h-28 rounded-none bg-muted" />
        </div>
      </div>
    </div>
  );
}
