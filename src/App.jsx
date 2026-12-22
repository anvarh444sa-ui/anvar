import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Search, Menu, X, Plus, Minus, Flame, Clock3, Bike, Star } from "lucide-react";
import { firebaseReady, db } from "./firebase";
import { collection, onSnapshot } from "firebase/firestore";
import AdminPanel from "./AdminPanel";

const starterProducts = [
  { id: 1, name: "Crispy Burger", category: "Burgerlar", price: 32000, tag: "TOP", desc: "Qarsildoq tovuq, yangi salat va maxsus sous", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85" },
  { id: 2, name: "Hot Chicken Box", category: "Setlar", price: 59000, tag: "YANGI", desc: "Achchiq tovuq bo‘laklari, fri va sous", image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85" },
  { id: 3, name: "Classic Wings", category: "Tovuq", price: 42000, tag: "", desc: "Maxsus ziravorlarda marinadlangan qanotchalar", image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85" },
  { id: 4, name: "French Fries", category: "Gazaklar", price: 16000, tag: "", desc: "Oltinrang va qarsildoq kartoshka fri", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85" },
  { id: 5, name: "Family Bucket", category: "Setlar", price: 129000, tag: "TEJAMKOR", desc: "Oila davrasi uchun katta tovuqli set", image: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85" },
  { id: 6, name: "Cheese Burger", category: "Burgerlar", price: 37000, tag: "", desc: "Pishloq, yumshoq bulochka va HUMO file", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85" }
];
const categories = ["Barchasi", "Burgerlar", "Setlar", "Tovuq", "Gazaklar"];
const money = (n) => new Intl.NumberFormat("uz-UZ").format(n) + " so‘m";

export default function App() {
  const [products, setProducts] = useState(starterProducts);
  const [category, setCategory] = useState("Barchasi");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  useEffect(() => {
    if (!db) return;
    return onSnapshot(collection(db, "products"), snapshot => {
      if (!snapshot.empty) setProducts(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});
  }, []);
  const shown = useMemo(() => products.filter(p => (category === "Barchasi" || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase())), [category, search]);
  const count = cart.reduce((s, p) => s + p.qty, 0);
  const total = cart.reduce((s, p) => s + p.price * p.qty, 0);
  const add = (product) => setCart(old => {
    const found = old.find(p => p.id === product.id);
    return found ? old.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p) : [...old, { ...product, qty: 1 }];
  });
  const change = (id, delta) => setCart(old => old.map(p => p.id === id ? { ...p, qty: p.qty + delta } : p).filter(p => p.qty > 0));

  if (adminOpen) return <AdminPanel onBack={() => setAdminOpen(false)} />;

  return <div className="app">
    <div className="topline"><span><Flame size={14}/> HAR KUN YANGI TA’M!</span><span>Yetkazib berish: 30–45 daqiqa</span></div>
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark">HI</span><span>HUMO<span className="brand-red"> INC</span><small>FAST FOOD • TASHKENT</small></span></a>
      <nav className={mobileMenu ? "nav nav-open" : "nav"}>
        <a href="#menu" onClick={() => setMobileMenu(false)}>Menyu</a><a href="#about" onClick={() => setMobileMenu(false)}>Biz haqimizda</a><a href="#delivery" onClick={() => setMobileMenu(false)}>Yetkazib berish</a><button className="admin-entry" onClick={() => { setAdminOpen(true); setMobileMenu(false); }}>Admin</button>
      </nav>
      <div className="header-actions">
        <label className="search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Taom qidirish"/></label>
        <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={18}/> <span>Savatcha</span><b>{count}</b></button>
        <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menyuni ochish">{mobileMenu ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><Flame size={15}/> QARSILDOQ. ISSIQ. MAZALI.</span><h1>BUGUN O‘ZINGIZNI<br/><em>MAZALI</em> SIYLANG!</h1><p>Sevimli HUMO tovuq, burger va setlaringiz — bir necha bosishda eshigingizgacha.</p><a className="primary-link" href="#menu">MENYUNI KO‘RISH <span>→</span></a><div className="hero-perks"><span><Clock3/> 30–45 daqiqa</span><span><Bike/> Tez yetkazish</span><span><Star/> Yangi tayyorlanadi</span></div></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1100&q=90" alt="Qarsildoq tovuq va fri"/><div className="round-stamp">100%<small>MAZALI</small></div></div>
      </section>

      <section className="menu-section" id="menu"><div className="section-heading"><div><span className="eyebrow">BIZNING MENYU</span><h2>SEVIMLI TAOMLAR</h2></div><p>Har bir luqmada o‘zgacha ta’m.</p></div>
        <div className="filters">{categories.map(c => <button key={c} className={category === c ? "filter active" : "filter"} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">{shown.map(p => <article className="product-card" key={p.id}><div className="product-photo"><img src={p.image} alt={p.name}/>{p.tag && <span className="tag">{p.tag}</span>}<button className="quick-add" onClick={() => add(p)} aria-label={p.name + " qo‘shish"}><Plus/></button></div><div className="product-info"><span className="product-category">{p.category}</span><h3>{p.name}</h3><p>{p.desc}</p><div className="product-bottom"><strong>{money(p.price)}</strong><button onClick={() => add(p)}>SAVATCHAGA <Plus size={15}/></button></div></div></article>)}</div>
        {shown.length === 0 && <p className="empty">Bu nomdagi taom topilmadi.</p>}
      </section>
      <section className="delivery" id="delivery"><div><span className="eyebrow">ISSIQ HOLATDA YETKAZAMIZ</span><h2>BUYURTMANGIZ<br/>BIZ BILAN YO‘LDA!</h2><p>Buyurtma holatini saytdan kuzatish imkoniyati ham bo‘ladi.</p></div><div className="delivery-icon"><Bike size={74}/><span>FAST DELIVERY</span></div></section>
      <section className="about" id="about"><span className="eyebrow">HUMO INC</span><h2>YAXSHI TA’M — YAXSHI KAYFIYAT.</h2><p>Sevimli fast food taomlaringizni qulay va tez buyurtma qiling.</p></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">HI</span><span>HUMO<span className="brand-red"> INC</span><small>FAST FOOD</small></span></a><span>© 2026 HUMO INC. Barcha huquqlar himoyalangan.</span></footer>

    {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}><aside className="cart-panel" onClick={e => e.stopPropagation()}><div className="cart-head"><div><span className="eyebrow">SIZNING TANLOVINGIZ</span><h2>SAVATCHA ({count})</h2></div><button className="close" onClick={() => setCartOpen(false)}><X/></button></div>
      {cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={42}/><h3>Savatcha hozircha bo‘sh</h3><p>Menyudan mazali taom tanlang.</p></div> : <><div className="cart-items">{cart.map(p => <div className="cart-item" key={p.id}><img src={p.image} alt=""/><div className="cart-item-info"><b>{p.name}</b><strong>{money(p.price)}</strong><div className="qty"><button onClick={() => change(p.id, -1)}><Minus size={14}/></button><span>{p.qty}</span><button onClick={() => change(p.id, 1)}><Plus size={14}/></button></div></div></div>)}</div><div className="cart-total"><span>Jami:</span><strong>{money(total)}</strong></div><button className="checkout" onClick={() => alert("Keyingi bosqichda Firebase orqali buyurtma rasmiylashtirish va to‘lov ulanadi.")}>BUYURTMANI RASMIYLASHTIR <span>→</span></button></>}
    </aside></div>}
    {!firebaseReady && <div className="setup-note">Firebase ulanmagan: .env fayliga Firebase sozlamalarini kiriting.</div>}
  </div>;
}