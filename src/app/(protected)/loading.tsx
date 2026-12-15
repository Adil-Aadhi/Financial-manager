/** Shown inside the app shell the moment a nav link is tapped, while the page loads on the server. */
export default function ProtectedLoading() {
  return (
    <div className="motion-safe:animate-pulse space-y-4 sm:space-y-5" role="status" aria-busy="true" aria-label="Loading…">
      <div className="space-y-2">
        <div className="h-3 w-20 rounded-md bg-glass-hover" />
        <div className="h-8 w-48 rounded-lg bg-glass-hover" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[92px] rounded-2xl border border-line bg-glass-hover" />
        ))}
      </div>
      <div className="h-48 rounded-2xl border border-line bg-glass-hover" />
      <div className="h-72 rounded-2xl border border-line bg-glass-hover" />
    </div>
  );
}
