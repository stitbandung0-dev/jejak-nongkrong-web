
import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <main style={{ padding: '100px 20px', textAlign: 'center' }}>
      <h1>404</h1>
      <h2>Halaman Tidak Ditemukan</h2>
      <p>Maaf, halaman yang kamu cari tidak tersedia.</p>
      <Link to="/">Kembali ke Beranda</Link>
    </main>
  )
}

export default NotFound
