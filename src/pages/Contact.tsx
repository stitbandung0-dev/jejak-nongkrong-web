import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWhatsapp,
  faInstagram,
  faFacebook,
  faTiktok,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";

function Contact() {
  return (
    <>
      <Navbar />

      <main className="contact-page">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="eyebrow">HUBUNGI KAMI</p>
        <h1>Mari Terhubung.</h1>

        <p className="contact-intro">
          Punya pertanyaan, ide cerita, kritik, atau ingin bekerja sama? Jejak
          Nongkrong selalu terbuka untuk terhubung dengan pembaca.
        </p>

        <section className="contact-info">
          <h2>Hubungi Redaksi</h2>
          <p>
            Pilih saluran komunikasi yang paling nyaman untuk kamu. Pesan akan
            diarahkan langsung ke akun resmi redaksi.
          </p>

          <div className="contact-buttons">
            <a href="mailto:jejaknongkrong@gmail.com">
              <FontAwesomeIcon icon={faEnvelope} />
              Gmail ↗
            </a>

            <a
              href="https://wa.me/6283840380396"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              WhatsApp ↗
            </a>
          </div>
        </section>

        <section className="contact-info">
          <h2>Temukan Kami di Media Sosial</h2>
          <p>
            Ikuti perjalanan Jejak Nongkrong dan kirimkan pesan langsung melalui
            media sosial resmi kami.
          </p>

          <div className="contact-buttons">
            <a
              href="https://instagram.com/jejak_nongkrong"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faInstagram} />
              Instagram DM ↗
            </a>

            <a
              href="https://facebook.com/share/19GVP8kimy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faFacebook} />
              Facebook ↗
            </a>

            <a
              href="https://tiktok.com/@jejak_nongkrong"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faTiktok} />
              TikTok ↗
            </a>
            <a
              href="https://youtube.com/@Jejak_Nongkrong"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faYoutube} />
              YouTube ↗
            </a>
          </div>
        </section>

        <section className="contact-info">
          <h2>Kolaborasi dan Kontribusi</h2>
          <p>
            Kami terbuka untuk ide artikel, kontribusi penulis, kerja sama
            media, dan berbagai kolaborasi menarik.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Contact;
