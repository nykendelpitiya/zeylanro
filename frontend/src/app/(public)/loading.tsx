export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 rounded-md bg-muted" />
        <div className="h-4 w-96 max-w-full rounded-md bg-muted" />
        <div className="grid grid-cols-1 gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-64 rounded-none bg-muted" />
          <div className="h-64 rounded-none bg-muted" />
          <div className="h-64 rounded-none bg-muted" />
        </div>
      </div>
    </div>
  );
}
