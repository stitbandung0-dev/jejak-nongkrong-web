
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Link } from 'react-router-dom'

function About() {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="eyebrow">MENGENAL KAMI</p>

        <h1>Tentang Jejak Nongkrong</h1>

        <p className="about-intro">
          Ngobrol Santai, Menelusuri Hal yang Tak Banyak Diketahui.
        </p>

        <section>
          <h2>Siapa Kami?</h2>
          <p>
            Jejak Nongkrong adalah ruang digital yang menghadirkan
            cerita, pengetahuan, sejarah, sains, budaya, teknologi,
            psikologi, dan berbagai fenomena menarik dari seluruh dunia.
          </p>
        </section>

        <section>
          <h2>Visi Kami</h2>
          <p>
            Menjadi media digital yang menyajikan pengetahuan
            secara menarik, informatif, dan mudah dipahami.
          </p>
        </section>

        <section>
          <h2>Misi Kami</h2>
          <p>
            Mengajak pembaca untuk terus belajar, berpikir kritis,
            dan menemukan perspektif baru melalui setiap cerita.
          </p>
        </section>

      </main>

      <Footer />
    </>
  )
}

export default About
