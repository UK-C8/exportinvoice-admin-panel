import AdminSidebar from '@/components/AdminSidebar'
import AdminTopBar from '@/components/AdminTopBar'
import ToastContainer from '@/components/Toast'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <AdminSidebar />
      <div
        style={{
          marginLeft: '240px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          backgroundColor: '#F1F5F9',
        }}
      >
        <AdminTopBar />
        <main style={{ flex: 1, overflowY: 'auto' }}>{children}</main>
      </div>
      <ToastContainer />
    </div>
  )
}
