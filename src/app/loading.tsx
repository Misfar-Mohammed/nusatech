export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading page">
      <div className="h-56 w-full animate-pulse rounded-3xl bg-[#EAECEF]" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-64 animate-pulse rounded-2xl bg-[#EAECEF]" />
        ))}
      </div>
    </div>
  );
}
