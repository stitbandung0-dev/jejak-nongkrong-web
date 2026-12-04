
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer id="tentang">
      <Link className="brand" to="/">
        JEJAK <span>NONGKRONG.</span>
      </Link>

      <p>
        Ngobrol Santai, Menelusuri Hal yang Tak Banyak Diketahui.
      </p>

      <nav className="footer-nav">
        <Link to="/">Beranda</Link>
        <Link to="/tentang-kami">Tentang Kami</Link>
        <Link to="/kontak">Kontak</Link>
        <Link to="/kebijakan-privasi">Kebijakan Privasi</Link>
        <Link to="/syarat-ketentuan">Syarat dan Ketentuan</Link>
        <Link to="/disclaimer">Disclaimer</Link>
      </nav>

      <small>
        © 2026 Jejak Nongkrong. Semua cerita punya jejak.
      </small>
    </footer>
  )
}

export default Footer
