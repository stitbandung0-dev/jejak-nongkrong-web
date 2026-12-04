
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Link } from 'react-router-dom'

function Disclaimer() {
  return (
    <>
      <Navbar />

      <main className="about-page">
        <Link to="/" className="back-link">
          ← Kembali ke Beranda
        </Link>

        <p className="eyebrow">KETERANGAN REDAKSI</p>
        <h1>Disclaimer</h1>

        <p>
          Selamat datang di Jejak Nongkrong. Halaman ini
          menjelaskan batasan tanggung jawab atas informasi
          dan konten yang tersedia di website kami.
        </p>

        <section>
          <h2>1. Informasi Umum</h2>
          <p>
            Seluruh artikel dan informasi di Jejak Nongkrong
            disediakan untuk tujuan edukasi, informasi,
            dan pengetahuan umum.
          </p>
        </section>

        <section>
          <h2>2. Akurasi Informasi</h2>
          <p>
            Kami berupaya menyajikan informasi berdasarkan
            referensi dan sumber yang relevan. Namun,
            kami tidak menjamin seluruh informasi selalu
            lengkap, akurat, atau terbaru.
          </p>
        </section>

        <section>
          <h2>3. Konten Sejarah dan Misteri</h2>
          <p>
            Artikel mengenai sejarah, misteri, fenomena alam,
            dan cerita populer dapat memuat perbedaan
            interpretasi. Kami berusaha membedakan fakta,
            teori, pendapat, dan cerita yang belum terbukti.
          </p>
        </section>

        <section>
          <h2>4. Informasi Sains dan Teknologi</h2>
          <p>
            Informasi sains dan teknologi disajikan untuk
            menambah wawasan, bukan sebagai pengganti
            konsultasi atau saran profesional.
          </p>
        </section>

        <section>
          <h2>5. Tautan dan Referensi Eksternal</h2>
          <p>
            Artikel dapat mencantumkan referensi atau tautan
            menuju website pihak ketiga. Kami tidak memiliki
            kendali atas perubahan isi dan kebijakan website
            tersebut.
          </p>
        </section>

        <section>
          <h2>6. Tanggung Jawab Pengunjung</h2>
          <p>
            Pengunjung bertanggung jawab atas penggunaan
            informasi yang diperoleh dari website ini.
            Keputusan yang diambil berdasarkan informasi
            tersebut merupakan tanggung jawab masing-masing.
          </p>
        </section>

        <section>
          <h2>7. Perubahan Disclaimer</h2>
          <p>
            Jejak Nongkrong dapat memperbarui halaman ini
            sesuai perkembangan konten dan layanan website.
          </p>
        </section>

        <section>
          <h2>8. Hubungi Kami</h2>
          <p>
            Untuk pertanyaan lebih lanjut, silakan kunjungi
            halaman <Link to="/kontak">Kontak</Link>.
          </p>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default Disclaimer
