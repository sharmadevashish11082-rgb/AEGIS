const skeletonStyles = {
  container: (height = 120) => ({
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: 16,
    overflow: 'hidden',
  }),
  bar: (w, h = 12) => ({
    height: h,
    width: w,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-surface)',
    animation: 'skeleton-pulse 1.5s ease-in-out infinite',
  }),
  line: (w = '100%') => ({
    height: 14,
    width: w,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-surface)',
    animation: 'skeleton-pulse 1.5s ease-in-out infinite',
    marginBottom: 8,
  }),
}

export function StatSkeleton() {
  return (
    <div style={skeletonStyles.container(100)}>
      <div style={skeletonStyles.line('40%')} />
      <div style={{ ...skeletonStyles.line('60%'), height: 28, marginTop: 8 }} />
      <div style={{ ...skeletonStyles.line('30%'), height: 10, marginTop: 6 }} />
    </div>
  )
}

export function MapSkeleton() {
  return (
    <div style={{ ...skeletonStyles.container(500), position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 50%, var(--bg-secondary) 100%)',
        animation: 'skeleton-pulse 2s ease-in-out infinite',
      }} />
      {/* Layer controls skeleton */}
      <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 2, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ ...skeletonStyles.bar(120, 28), borderRadius: 'var(--radius-md)' }} />
        ))}
      </div>
    </div>
  )
}

export function ZoneListSkeleton() {
  return (
    <div style={skeletonStyles.container()}>
      <div style={{ ...skeletonStyles.line('50%'), marginBottom: 16 }} />
      {[1, 2, 3, 4].map(i => (
        <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
            <div style={skeletonStyles.bar(8, 8)} />
            <div style={skeletonStyles.line('70%')} />
            <div style={skeletonStyles.bar(50, 16)} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={skeletonStyles.line('25%')} />
            <div style={skeletonStyles.line('20%')} />
            <div style={skeletonStyles.line('15%')} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PrioritySkeleton() {
  return (
    <div style={skeletonStyles.container()}>
      <div style={{ ...skeletonStyles.line('45%'), marginBottom: 16 }} />
      {[1, 2, 3].map(i => (
        <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={skeletonStyles.line('40%')} />
            <div style={skeletonStyles.bar(60, 18)} />
          </div>
          <div style={skeletonStyles.line('90%')} />
          <div style={skeletonStyles.line('70%')} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {[1, 2, 3].map(j => (
              <div key={j} style={skeletonStyles.bar(70, 20)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function AnalysisSkeleton() {
  return (
    <div style={skeletonStyles.container(300)}>
      <div style={{ ...skeletonStyles.line('55%'), height: 20, marginBottom: 16 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div style={{ ...skeletonStyles.bar('100%', 120) }} />
        <div style={{ ...skeletonStyles.bar('100%', 120) }} />
      </div>
      <div style={skeletonStyles.line('80%')} />
      <div style={skeletonStyles.line('65%')} />
      <div style={skeletonStyles.line('90%')} />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div style={skeletonStyles.container()}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{ ...skeletonStyles.line(100 + i * 50), height: 10, marginBottom: 4 }} />
      ))}
      {[...Array(rows)].map((_, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={skeletonStyles.line('20%')} />
          <div style={skeletonStyles.line('30%')} />
          <div style={skeletonStyles.line('25%')} />
          <div style={skeletonStyles.line('15%')} />
        </div>
      ))}
    </div>
  )
}
