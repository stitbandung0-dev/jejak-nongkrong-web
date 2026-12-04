
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Link } from 'react-router-dom'

function PrivacyPolicy() {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="eyebrow">INFORMASI PENGUNJUNG</p>
        <h1>Kebijakan Privasi</h1>

        <p>
          Jejak Nongkrong menghargai privasi setiap pengunjung.
          Halaman ini menjelaskan bagaimana informasi pengunjung
          dikelola ketika menggunakan website kami.
        </p>

        <section>
          <h2>1. Informasi yang Kami Kumpulkan</h2>
          <p>
            Saat ini, pengunjung dapat membaca artikel dan
            menjelajahi konten tanpa harus membuat akun.
            Jika pengunjung menghubungi kami melalui email
            atau WhatsApp, kami dapat menerima informasi
            yang diberikan secara langsung.
          </p>
        </section>

        <section>
          <h2>2. Penggunaan Informasi</h2>
          <p>
            Informasi yang diberikan kepada kami digunakan
            untuk menanggapi pertanyaan, menerima kritik,
            serta menjalin komunikasi dan kerja sama.
          </p>
        </section>

        <section>
          <h2>3. Cookies dan Teknologi</h2>
          <p>
            Jika suatu saat website menggunakan cookies
            atau teknologi analitik, informasi mengenai
            penggunaannya akan dijelaskan dan diperbarui
            dalam kebijakan ini.
          </p>
        </section>

        <section>
          <h2>4. Tautan Pihak Ketiga</h2>
          <p>
            Website kami dapat memuat tautan menuju website
            atau platform lain. Kebijakan privasi pada
            platform tersebut berada di luar kendali kami.
          </p>
        </section>

        <section>
          <h2>5. Perubahan Kebijakan</h2>
          <p>
            Kebijakan ini dapat diperbarui sesuai dengan
            perkembangan fitur dan layanan Jejak Nongkrong.
          </p>
        </section>

        <section>
          <h2>6. Hubungi Kami</h2>
          <p>
            Jika memiliki pertanyaan mengenai kebijakan
            privasi, silakan kunjungi halaman{' '}
            <Link to="/kontak">Kontak</Link>.
          </p>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default PrivacyPolicy
