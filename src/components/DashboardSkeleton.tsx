export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading weather data">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="space-y-3">
            <div className="h-3.5 w-48 bg-slate-200/80 rounded" />
            <div className="h-9 w-56 bg-slate-200 rounded" />
            <div className="h-4 w-64 bg-slate-200/80 rounded" />
          </div>
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 rounded-xl" />
            <div className="space-y-2">
              <div className="h-12 w-28 bg-slate-200 rounded" />
              <div className="h-3.5 w-24 bg-slate-200/80 rounded" />
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-3.5 w-20 bg-slate-200/80 rounded" />
              <div className="h-7 w-24 bg-slate-200 rounded" />
              <div className="h-3 w-32 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 h-80">
          <div className="h-5 w-44 bg-slate-200 rounded" />
          <div className="mt-6 h-52 bg-slate-100 rounded-lg" />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 h-80">
          <div className="h-5 w-44 bg-slate-200 rounded" />
          <div className="mt-6 h-52 bg-slate-100 rounded-lg" />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="h-5 w-48 bg-slate-200 rounded" />
        {[0, 1, 2, 3, 4, 5, 6].map((row) => (
          <div key={row} className="h-10 bg-slate-100 rounded" />
        ))}
      </div>
    </div>
  );
}
