export default function DashboardLoading() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="h-6 w-28 skeleton rounded-lg mb-2" />
          <div className="h-3 w-20 skeleton rounded-md" />
        </div>
        <div className="h-9 w-32 skeleton rounded-xl" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[1,2,3].map(i => (
          <div key={i} className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
            <div className="flex justify-between mb-4">
              <div className="w-9 h-9 skeleton rounded-xl" />
              <div className="h-6 w-14 skeleton rounded-lg" />
            </div>
            <div className="h-7 w-32 skeleton rounded-lg mb-2" />
            <div className="h-3 w-20 skeleton rounded-md mb-3" />
            <div className="h-10 skeleton rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <div className="lg:col-span-2 bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <div className="h-5 w-48 skeleton rounded-lg mb-5" />
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => (
              <div key={i}>
                <div className="flex justify-between mb-2">
                  <div className="h-4 w-36 skeleton rounded" />
                  <div className="h-4 w-20 skeleton rounded" />
                </div>
                <div className="h-1.5 skeleton rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <div className="h-5 w-32 skeleton rounded-lg mb-5" />
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i}>
                <div className="flex justify-between mb-1.5">
                  <div className="h-3.5 w-24 skeleton rounded" />
                  <div className="h-3.5 w-12 skeleton rounded" />
                </div>
                <div className="h-1.5 skeleton rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
        <div className="h-5 w-44 skeleton rounded-lg mb-5" />
        <div className="space-y-3">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 skeleton rounded-lg" />
              <div className="flex-1">
                <div className="h-4 w-48 skeleton rounded mb-1.5" />
                <div className="h-3 w-28 skeleton rounded" />
              </div>
              <div className="h-4 w-20 skeleton rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
