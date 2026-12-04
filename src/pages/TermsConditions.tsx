
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Link } from 'react-router-dom'

function TermsConditions() {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="eyebrow">ATURAN PENGGUNAAN</p>
        <h1>Syarat dan Ketentuan</h1>

        <p>
          Selamat datang di Jejak Nongkrong. Dengan mengakses
          dan menggunakan website ini, pengunjung dianggap
          telah membaca dan memahami ketentuan berikut.
        </p>

        <section>
          <h2>1. Penggunaan Website</h2>
          <p>
            Pengunjung dapat membaca, menjelajahi, dan
            membagikan tautan artikel Jejak Nongkrong untuk
            keperluan pribadi dan nonkomersial dengan tetap
            mencantumkan sumber.
          </p>
        </section>

        <section>
          <h2>2. Hak Kekayaan Intelektual</h2>
          <p>
            Artikel, tulisan, desain, logo, dan materi asli
            yang diterbitkan Jejak Nongkrong dilindungi oleh
            ketentuan hak kekayaan intelektual yang berlaku.
            Penggunaan ulang atau reproduksi untuk kepentingan
            komersial memerlukan izin tertulis dari pihak kami.
          </p>
        </section>

        <section>
          <h2>3. Akurasi Informasi</h2>
          <p>
            Kami berupaya menyajikan informasi yang akurat
            dan berdasarkan sumber yang relevan. Namun,
            informasi dapat berubah dan kami tidak menjamin
            seluruh konten selalu bebas dari kesalahan.
          </p>
        </section>

        <section>
          <h2>4. Tindakan yang Dilarang</h2>
          <p>
            Pengunjung dilarang menggunakan website untuk
            tindakan ilegal, mengganggu keamanan website,
            menyebarkan malware, atau melakukan tindakan
            yang merugikan pihak lain.
          </p>
        </section>

        <section>
          <h2>5. Tautan Eksternal</h2>
          <p>
            Website dapat menyediakan tautan ke layanan
            pihak ketiga. Kami tidak bertanggung jawab
            atas konten maupun kebijakan layanan tersebut.
          </p>
        </section>

        <section>
          <h2>6. Perubahan Ketentuan</h2>
          <p>
            Jejak Nongkrong dapat memperbarui syarat dan
            ketentuan ini sesuai perkembangan website.
          </p>
        </section>

        <section>
          <h2>7. Hubungi Kami</h2>
          <p>
            Jika memiliki pertanyaan mengenai ketentuan
            penggunaan website, silakan kunjungi halaman{' '}
            <Link to="/kontak">Kontak</Link>.
          </p>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default TermsConditions
