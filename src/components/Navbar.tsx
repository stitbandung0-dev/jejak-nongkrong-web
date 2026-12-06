import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <Link className="brand" to="/" aria-label="Jejak Nongkrong - Beranda">
        <img
          className="brand-icon"
          src="/logo-jejak-nongkrong.webp"
          alt="Logo Jejak Nongkrong"
        />
        <img
          className="brand-wordmark"
          src="/jejak-nongkrong-wordmark.png"
          alt="Jejak Nongkrong"
        />
      </Link>

      <nav>
        <Link to="/">Beranda</Link>
        <Link to="/#artikel">Jelajahi</Link>
        <Link to="/artikel-tersimpan">Artikel Tersimpan</Link>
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
