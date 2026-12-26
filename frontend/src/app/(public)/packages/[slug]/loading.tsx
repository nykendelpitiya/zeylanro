export default function PackageDetailLoading() {
  return (
    <div className="min-h-screen">
      <div className="min-h-[400px] w-full animate-pulse bg-[#1a0709] sm:min-h-[480px]" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="h-7 w-48 animate-pulse bg-muted" />
            <div className="h-24 w-full animate-pulse bg-muted/70" />
          </div>
          <div className="h-64 animate-pulse bg-muted/70 lg:col-span-4" />
        </div>
      </div>
    </div>
  );
}
