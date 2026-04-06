import React, { useState } from "react";
import "./App.css";

// Mock Data Menu
const MENU_ITEMS = [
  { id: 1, name: "Espresso", price: 18000, category: "Hot", image: "/image/Espresso.png", description: "Kopi hitam pekat dengan rasa kuat dan aroma yang mendalam, sempurna untuk memulai hari." },
  { id: 2, name: "Americano", price: 20000, category: "Hot", image: "/image/Americano.png", description: "Paduan espresso murni dengan air panas, menghasilkan rasa yang lebih ringan namun tetap berkarakter." },
  { id: 3, name: "Cappuccino", price: 25000, category: "Hot", image: "/image/Homemade_Caramel_Iced_Coffee.png", description: "Keseimbangan sempurna antara espresso, susu panas, dan busa susu yang lembut." },
  { id: 4, name: "Caramel Latte", price: 28000, category: "Cold", image: "/image/Caramel_Chocolate.png", description: "Latte yang creamy dengan sentuhan sirup karamel manis yang memanjakan lidah.", imgClass: "p-12 md:p-14" },
  { id: 5, name: "Chocolate Vanila", price: 22000, category: "Cold", image: "/image/chocolate_vanila.png", description: "Es kopi susu kekinian dengan gula aren asli yang segar dan manis pas.", imgClass: "p-12 md:p-14" },
  { id: 6, name: "Cold Brew", price: 25000, category: "Cold", image: "/image/Cold_brew.png", description: "Kopi seduh dingin selama 12 jam, menghasilkan rasa yang halus, rendah asam, dan menyegarkan." },
  { id: 7, name: "Matcha Latte", price: 30000, category: "Non-Coffee", image: "/image/macha_latte.png", description: "Minuman teh hijau Jepang premium dipadukan dengan susu segar yang creamy.", imgClass: "p-12 md:p-14" },
  { id: 8, name: "Croissant", price: 15000, category: "Pastry", image: "/image/Croissant.png", description: "Roti pastry khas Prancis yang renyah di luar dan lembut bermentega di dalam." },
];

function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [activeCategory, setActiveCategory] = useState("Semua");

  // Format Mata Uang Rupiah
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  // Tambah ke Keranjang
  const addToCart = (item) => {
    const existingItem = cart.find((x) => x.id === item.id);
    if (existingItem) {
      setCart(cart.map((x) => (x.id === item.id ? { ...existingItem, qty: existingItem.qty + 1 } : x)));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  // Kurangi qty atau hapus item
  const removeFromCart = (item) => {
    const existingItem = cart.find((x) => x.id === item.id);
    if (existingItem.qty === 1) {
      setCart(cart.filter((x) => x.id !== item.id));
    } else {
      setCart(cart.map((x) => (x.id === item.id ? { ...existingItem, qty: existingItem.qty - 1 } : x)));
    }
  };

  const totalPrice = cart.reduce((a, c) => a + c.price * c.qty, 0);
  const totalItems = cart.reduce((a, c) => a + c.qty, 0);

  const handleCheckout = () => {
    alert(`Terima kasih! Pesanan senilai ${formatRupiah(totalPrice)} telah diterima.`);
    setCart([]);
    setIsCartOpen(false);
  };

  // Fungsi Efek Suara
  const playSound = () => {
    // Pastikan Anda menaruh file 'click.mp3' di folder 'public/sounds/'
    // Atau ganti path ini dengan URL audio online untuk testing
    const audio = new Audio("/sounds/click.mp3");
    audio.volume = 0.5; // Mengatur volume (0.0 - 1.0)
    audio.play().catch((e) => console.log("Gagal memutar audio (interaksi user diperlukan):", e));
  };

  // Logika Filter Kategori
  const categories = ["Semua", ...new Set(MENU_ITEMS.map((item) => item.category))];
  const filteredMenu = activeCategory === "Semua" ? MENU_ITEMS : MENU_ITEMS.filter((item) => item.category === activeCategory);

  // Navigasi Slider
  const nextItem = () => {
    playSound();
    setCurrentIndex((prev) => (prev + 1) % filteredMenu.length);
  };

  const prevItem = () => {
    playSound();
    setCurrentIndex((prev) => (prev - 1 + filteredMenu.length) % filteredMenu.length);
  };

  // Handler Swipe (Touch)
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setSwipeOffset(0);
  };

  const onTouchMove = (e) => {
    const currentTouch = e.targetTouches[0].clientX;
    setTouchEnd(currentTouch);
    if (touchStart !== null) {
      setSwipeOffset(currentTouch - touchStart);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) {
      setSwipeOffset(0);
      return;
    }
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) nextItem();
    if (isRightSwipe) prevItem();

    setSwipeOffset(0);
  };

  // Mencegah error out-of-bounds saat Hot-Reload jika jumlah kategori berkurang
  const safeIndex = currentIndex >= filteredMenu.length ? 0 : currentIndex;
  const currentItem = filteredMenu[safeIndex];
  // Hitung item berikutnya untuk ditampilkan di background (efek antrian)
  const nextItemIndex = (safeIndex + 1) % filteredMenu.length;
  const nextItemData = filteredMenu[nextItemIndex];

  // Hitung item sebelumnya untuk animasi keluar (geser ke kiri)
  const prevItemIndex = (safeIndex - 1 + filteredMenu.length) % filteredMenu.length;
  const prevItemData = filteredMenu[prevItemIndex];

  // Rekomendasi Efek: Warna pencahayaan background (Blob) dinamis yang berubah sesuai indeks menu
  const blobColors = [
    "bg-[#d7ccc8]", // Espresso
    "bg-[#c5a880]", // Americano
    "bg-[#bcaaa4]", // Cappuccino
    "bg-[#a1887f]", // Caramel Latte
    "bg-[#d7ccc8]", // Iced Kopi Susu
    "bg-[#c5a880]", // Cold Brew
    "bg-[#a3b18a]", // Matcha Latte (Hijau!)
    "bg-[#d7ccc8]", // Croissant
  ];
  const currentBlobColor = blobColors[safeIndex % blobColors.length];

  return (
    <div className="h-[100dvh] w-full bg-[#f3e9d2] font-sans text-gray-800 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="relative z-50 flex items-center justify-between bg-[#3e2723] px-6 py-4 text-white shadow-md flex-shrink-0">
        <div className="text-2xl font-bold">☕ React Coffee</div>
        <button className="rounded-full bg-[#d7ccc8] px-5 py-2 font-bold text-[#3e2723] transition hover:bg-white" onClick={() => setIsCartOpen(!isCartOpen)}>
          Keranjang ({totalItems})
        </button>
      </header>

      {/* Filter Bar Kategori */}
      <div className="relative z-40 flex w-full items-center gap-3 overflow-x-auto bg-[#3e2723]/5 px-6 py-3 flex-shrink-0 backdrop-blur-md border-b border-[#3e2723]/10 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setCurrentIndex(0); // Reset ke item pertama saat pindah kategori
            }}
            className={`whitespace-nowrap rounded-full px-5 py-1.5 text-sm font-bold tracking-wide transition-all ${
              activeCategory === cat ? "bg-[#3e2723] text-[#f3e9d2] shadow-md" : "bg-white/40 text-[#3e2723] hover:bg-white hover:shadow-sm"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="relative flex flex-1 w-full flex-col md:flex-row touch-pan-y overflow-hidden" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        {/* --- ELEMEN DAUN (LEAVES) --- */}
        {/* Kiri Atas (Tajam, Dibalik & Lebih Pojok) */}
        <img src="/image/daun.png" alt="Daun" className="absolute -top-20 -left-20 md:-top-32 md:-left-32 z-0 w-48 md:w-72 opacity-60 animate-sway pointer-events-none drop-shadow-xl rotate-[168deg]" style={{ animationDelay: "0s" }} />
        {/* Kanan Atas (Sedikit Blur, Dibalik & Lebih Pojok) */}
        <img
          src="/image/daun.png"
          alt="Daun"
          className="absolute -top-20 -right-20 md:-top-32 md:-right-32 z-0 w-40 md:w-56 opacity-50 blur-[2px] animate-sway pointer-events-none drop-shadow-lg rotate-[240deg] scale-x-[-1]"
          style={{ animationDelay: "2s" }}
        />
        {/* Kiri Bawah (Blur, Lebih Pojok) */}
        <img
          src="/image/daun.png"
          alt="Daun"
          className="absolute -bottom-24 -left-24 md:-bottom-40 md:-left-40 z-40 w-56 md:w-80 opacity-70 blur-[4px] animate-sway pointer-events-none drop-shadow-2xl rotate-12"
          style={{ animationDelay: "1s" }}
        />
        {/* Kanan Bawah (Tajam, Lebih Pojok) */}
        <img
          src="/image/daun.png"
          alt="Daun"
          className="absolute -bottom-28 -right-24 md:-bottom-48 md:-right-40 z-0 w-64 md:w-96 opacity-80 animate-sway pointer-events-none drop-shadow-2xl rotate-[-20deg] scale-x-[-1]"
          style={{ animationDelay: "3s" }}
        />

        {/* --- ELEMEN BIJI KOPI (COFFEE BEANS) --- */}
        {/* Kiri Atas 1 (Sedikit Blur) */}
        <img src="/image/biji_kopi.png" alt="Biji Kopi" className="absolute top-24 left-12 z-0 w-12 md:w-16 opacity-50 blur-[2px] animate-spin-slow pointer-events-none drop-shadow-md" style={{ animationDuration: "20s" }} />
        {/* Kiri Atas 2 (Tajam) */}
        <img
          src="/image/biji_kopi_2.png"
          alt="Biji Kopi"
          className="absolute top-48 left-24 z-0 w-16 md:w-20 opacity-80 animate-spin-slow pointer-events-none drop-shadow-lg"
          style={{ animationDuration: "25s", animationDirection: "reverse" }}
        />
        {/* Kanan Atas (Blur Medium, layer belakang panel teks) */}
        <img src="/image/biji_kopi_2.png" alt="Biji Kopi" className="absolute top-16 right-12 z-0 w-24 md:w-36 opacity-60 blur-[3px] animate-spin-slow pointer-events-none drop-shadow-xl" style={{ animationDuration: "18s" }} />
        {/* Kanan Tengah (Tajam, sudut kanan) */}
        <img
          src="/image/biji_kopi.png"
          alt="Biji Kopi"
          className="absolute top-1/3 right-8 z-0 w-10 md:w-14 opacity-70 animate-spin-slow pointer-events-none drop-shadow-sm"
          style={{ animationDuration: "22s", animationDirection: "reverse" }}
        />
        {/* Kiri Bawah (Sangat blur, sangat dekat lensa pojok) */}
        <img src="/image/biji_kopi_3.png" alt="Biji Kopi" className="absolute bottom-40 left-8 z-40 w-20 md:w-28 opacity-70 blur-[5px] animate-spin-slow pointer-events-none drop-shadow-2xl" style={{ animationDuration: "19s" }} />
        {/* Tengah Bawah (Sedikit Blur, layer belakang hero) */}
        <img
          src="/image/biji_kopi.png"
          alt="Biji Kopi"
          className="absolute bottom-16 left-1/3 z-0 w-14 md:w-20 opacity-60 blur-[2px] animate-spin-slow pointer-events-none drop-shadow-md"
          style={{ animationDuration: "30s", animationDirection: "reverse" }}
        />
        {/* Kanan Bawah (Tajam, layer belakang tombol) */}
        <img src="/image/biji_kopi_3.png" alt="Biji Kopi" className="absolute bottom-24 right-28 z-0 w-16 md:w-24 opacity-80 animate-spin-slow pointer-events-none drop-shadow-lg" style={{ animationDuration: "24s" }} />

        {/* Bagian Kiri: Gambar dengan Hiasan Background */}
        <div className="relative flex w-full items-center justify-center p-10 md:w-1/2">
          {/* Hiasan Background (Blob Lingkaran) */}
          <div className={`absolute h-[60rem] w-[60rem] rounded-full opacity-50 blur-3xl animate-pulse-slow transition-colors duration-1000 ${currentBlobColor}`}></div>

          {/* Gambar Produk dengan Drop Shadow untuk efek 3D */}
          <div
            className="relative z-10 h-80 w-80 md:h-[600px] md:w-[600px]"
            style={{
              transform: `translateX(${swipeOffset}px) rotate(${swipeOffset * 0.05}deg)`,
              transition: touchStart ? "none" : "transform 0.5s ease-out",
            }}
          >
            {/* Background Image (Next Item) - Posisi di belakang seolah antri */}
            <img
              src={nextItemData.image}
              alt=""
              className={`absolute inset-0 z-0 h-full w-full translate-x-28 scale-75 object-contain opacity-50 blur-[2px] grayscale-[50%] transition-all duration-1000 md:translate-x-64 ${nextItemData.imgClass || ""}`}
            />

            {/* Item Sebelumnya (Exiting) - Animasi Geser Kiri & Hilang */}
            <div key={`prev-${currentItem.id}`} className="absolute inset-0 z-10 h-full w-full animate-slide-out-left">
              <img src={prevItemData.image} alt="" className={`h-full w-full object-contain drop-shadow-[0_45px_45px_rgba(0,0,0,0.5)] ${prevItemData.imgClass || ""}`} />
            </div>

            {/* Item Sekarang (Entering) - Animasi Maju dari Belakang ke Depan */}
            <div key={`curr-${currentItem.id}`} className="relative z-20 h-full w-full animate-back-to-front">
              <img
                src={currentItem.image}
                alt={currentItem.name}
                className={`h-full w-full object-contain drop-shadow-[0_45px_45px_rgba(0,0,0,0.5)] transition-transform duration-1000 hover:scale-105 hover:-rotate-2 animate-float ${currentItem.imgClass || ""}`}
                onError={(e) => {
                  e.target.src = "https://placehold.co/400x400/3e2723/white?text=" + currentItem.name;
                }}
              />
            </div>
          </div>
        </div>

        {/* Bagian Kanan: Detail Pesanan */}
        <div className="relative z-10 flex w-full flex-col justify-center p-8 md:w-1/2 md:p-24 overflow-y-auto pb-12">
          <div key={currentItem.id} className="animate-slide-in">
            <h2 className="mb-3 text-5xl font-bold text-[#3e2723]">{currentItem.name}</h2>
            <span className="mb-6 w-fit rounded-full bg-[#d7ccc8] px-4 py-1.5 text-sm font-bold tracking-wide text-[#3e2723] uppercase">{currentItem.category}</span>

            <p className="mb-8 text-lg leading-relaxed text-gray-500">{currentItem.description}</p>

            <div className="mb-10 text-4xl font-bold text-green-700">{formatRupiah(currentItem.price)}</div>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={prevItem} className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white text-2xl text-[#3e2723] shadow-sm transition hover:bg-gray-50 hover:shadow-md">
              &#8592;
            </button>
            <button onClick={() => addToCart(currentItem)} className="flex-1 transform rounded-2xl bg-[#3e2723] px-8 py-4 text-lg font-bold text-white shadow-xl transition hover:bg-[#5d4037] active:scale-95">
              Tambah Pesanan
            </button>
            <button onClick={nextItem} className="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white text-2xl text-[#3e2723] shadow-sm transition hover:bg-gray-50 hover:shadow-md">
              &#8594;
            </button>
          </div>
        </div>
      </main>

      {/* Footer Transparan Blur */}
      <footer className="absolute bottom-0 w-full z-50 flex items-center justify-center gap-4 px-6 py-3 text-xs font-bold tracking-wider text-[#3e2723]/80 uppercase bg-white/20 backdrop-blur-lg border-t border-white/30">
        <div>&copy; {new Date().getFullYear()} React Coffee</div>
        <span className="opacity-50">•</span>
        <div className="flex gap-4">
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-[#3e2723] transition-colors">
            Instagram
          </a>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[#3e2723] transition-colors">
            GitHub
          </a>
        </div>
      </footer>

      {/* Shopping Cart Drawer/Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black bg-opacity-50">
          <div className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h2 className="text-2xl font-bold text-[#3e2723]">Pesanan Saya</h2>
              <button className="rounded-full bg-gray-100 px-3 py-1 text-lg font-bold text-gray-600 hover:bg-gray-200" onClick={() => setIsCartOpen(false)}>
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2">
              {cart.length === 0 && <p className="mt-10 text-center text-gray-400">Keranjang masih kosong.</p>}
              {cart.map((item) => (
                <div key={item.id} className="mb-4 flex items-center justify-between border-b border-gray-100 pb-4 last:border-0">
                  <div>
                    <h4 className="font-bold text-gray-800">{item.name}</h4>
                    <small className="text-gray-500">
                      {formatRupiah(item.price)} x {item.qty}
                    </small>
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="flex h-8 w-8 items-center justify-center rounded bg-gray-100 font-bold text-gray-600 transition hover:bg-gray-200" onClick={() => removeFromCart(item)}>
                      -
                    </button>
                    <span className="w-4 text-center font-bold">{item.qty}</span>
                    <button className="flex h-8 w-8 items-center justify-center rounded bg-gray-100 font-bold text-gray-600 transition hover:bg-gray-200" onClick={() => addToCart(item)}>
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="mt-4 border-t pt-4">
                <div className="mb-4 flex justify-between text-xl font-bold text-[#3e2723]">
                  <span>Total:</span>
                  <span className="text-green-700">{formatRupiah(totalPrice)}</span>
                </div>
                <button className="w-full rounded-xl bg-green-700 py-3.5 font-bold text-white shadow-lg transition hover:bg-green-800 active:scale-95" onClick={handleCheckout}>
                  Bayar Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
