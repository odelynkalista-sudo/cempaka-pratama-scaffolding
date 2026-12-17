# Cempaka Pratama Scaffolding — Website Company Profile

Redesign website untuk **Cempaka Pratama Scaffolding**, usaha rental scaffolding di Cakung, Jakarta Timur.
Dibangun ulang dari nol supaya tampil lebih kokoh, terpercaya, dan profesional, serta lebih interaktif dan nyaman dipakai di HP.

> *Company profile redesign for a scaffolding rental business in Jakarta. Hand-coded HTML, CSS and vanilla JavaScript — responsive, accessible and motion-rich, with no framework or build step.*

**🔗 Live demo: [odelynkalista-sudo.github.io/cempaka-pratama-scaffolding](https://odelynkalista-sudo.github.io/cempaka-pratama-scaffolding/)**

![Tampilan desktop](docs/screenshots/desktop-hero.jpg)

<p>
  <img src="docs/screenshots/mobile-hero.jpg" alt="Tampilan HP – hero" width="260">
  <img src="docs/screenshots/mobile-produk.jpg" alt="Tampilan HP – komponen" width="260">
  <img src="docs/screenshots/mobile-galeri.jpg" alt="Tampilan HP – galeri" width="260">
</p>

## Latar belakang

Website lama dibuat dengan WordPress + page builder dan terasa generik untuk industri konstruksi.
Tujuan redesign:

- Identitas visual yang sesuai bisnis: hitam baja dan kuning emas dari logo, dengan aksen oranye rangka scaffolding.
- Ajakan menghubungi via WhatsApp yang jelas di setiap bagian.
- Interaksi yang terasa hidup: respons saat disentuh, animasi saat scroll, gerakan yang halus.
- Ringan dan cepat: tanpa framework, tanpa build, cukup diunggah ke hosting statis apa pun.

Semua konten (layanan, produk, kontak, jam kerja, foto) diambil dari website lama; tidak ada data yang dikarang.

## Fitur

| | |
|---|---|
| **Penjelas komponen interaktif** | Pilih Main Frame, Ladder Frame, Cross Brace, Jack Base, atau Joint Pin, lalu bagiannya "tergambar" menyala pada diagram SVG rangkaian scaffolding. Bisa dipakai dengan keyboard (panah). |
| **Galeri dengan filter & lightbox** | Filter Pemasangan / Stok gudang / Komponen / Pengiriman dengan transisi berurutan. Foto bisa diperbesar, digeser dengan jari, atau dinavigasi pakai keyboard. |
| **Form penawaran → WhatsApp** | Pengunjung memilih jenis pekerjaan, durasi, jumlah set, dan lokasi; pesan WhatsApp tersusun otomatis. Ada validasi di kolom lokasi. |
| **Scroll halus** | Klik menu meluncur ke bagian tujuan dengan easing; scroll mouse/trackpad di desktop dibuat meluncur halus. Di HP tetap memakai momentum bawaan. |
| **Respons sentuhan** | Efek tekan dan riak (ripple) pada tombol, chip, dan kartu, tanpa efek hover yang "nyangkut" di layar sentuh. |
| **Animasi scroll** | Bagian halaman muncul berurutan dari berbagai arah, parallax pada hero, menu yang bersembunyi saat scroll ke bawah, dan pita berjalan yang ikut cepat saat di-scroll. |
| **Responsif & aksesibel** | Dari 375px sampai desktop lebar. Ada skip link, focus ring yang terlihat, label ARIA, dan teks alternatif. Animasi otomatis mati bila pengguna memilih *reduce motion*. |
| **SEO dasar** | Meta description, Open Graph, dan data terstruktur `LocalBusiness` (schema.org). |

<p>
  <img src="docs/screenshots/desktop-produk.jpg" alt="Penjelas komponen" width="49%">
  <img src="docs/screenshots/desktop-galeri.jpg" alt="Galeri" width="49%">
</p>

![Kontak dan form penawaran](docs/screenshots/desktop-kontak.jpg)

## Teknologi

- **HTML5** semantik, ikon SVG inline (sprite), diagram SVG buatan sendiri
- **CSS** murni: custom properties sebagai design token, Grid/Flexbox, `clamp()` untuk tipografi fluid
- **JavaScript** murni (tanpa library): IntersectionObserver, Web Animations API, `requestAnimationFrame`
- Font **Plus Jakarta Sans** (Google Fonts)

Catatan performa: semua animasi hanya memakai `transform` dan `opacity`, loop animasi berhenti saat tidak dipakai, dan gambar sudah dikompres serta di-*lazy load*.

## Struktur

```
index.html          semua konten halaman
css/style.css       desain (token warna & font di :root)
js/main.js          interaksi & animasi
assets/img/         logo dan gambar utama
assets/gallery/     foto galeri
docs/screenshots/   screenshot untuk README
```

## Menjalankan secara lokal

```bash
python3 -m http.server 5173
```

Lalu buka <http://localhost:5173>.

## Hak cipta & penggunaan

Kode dibuat untuk portofolio dan boleh dilihat sebagai referensi.
**Logo, foto, dan nama usaha adalah milik Cempaka Pratama Scaffolding** dan tidak boleh dipakai ulang tanpa izin.

---

Dikembangkan oleh [@odelynkalista-sudo](https://github.com/odelynkalista-sudo).
