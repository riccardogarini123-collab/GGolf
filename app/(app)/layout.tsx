import BottomNav from '@/components/BottomNav'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--bg3)', paddingBottom: 80 }}
    >
      {children}
      <BottomNav />
    </div>
  )
}
