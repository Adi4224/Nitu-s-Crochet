/*
  Placeholder shown instantly while a product page loads (for example a
  brand-new product that hasn't been pre-built yet). Same shape as the real
  page, so nothing jumps around when it arrives.
*/
export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12" role="status" aria-label="Loading product">
      <div className="mb-6 h-5 w-36 animate-pulse rounded-full bg-cream" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-square animate-pulse rounded-3xl bg-cream" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded-full bg-cream" />
          <div className="h-10 w-3/4 animate-pulse rounded-full bg-cream" />
          <div className="h-8 w-32 animate-pulse rounded-full bg-cream" />
          <div className="h-20 animate-pulse rounded-2xl bg-cream" />
          <div className="h-32 animate-pulse rounded-2xl bg-cream" />
        </div>
      </div>
    </div>
  );
}
