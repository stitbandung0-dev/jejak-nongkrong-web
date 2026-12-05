import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <Link className="brand" to="/" aria-label="Jejak Nongkrong - Beranda">
        <img src="/logo-jejak-nongkrong.webp" alt="Logo Jejak Nongkrong" />
        <span>JEJAK NONGKRONG.</span>
      </Link>

      <nav>
        <Link to="/">Beranda</Link>
        <Link to="/#artikel">Jelajahi</Link>
        <Link to="/tentang-kami">Tentang</Link>
        <Link to="/kontak">Kontak</Link>
      </nav>

      <Link to="/#artikel" className="search-button">
        Cari Artikel
      </Link>
    </header>
  );
}

export default Navbar;
