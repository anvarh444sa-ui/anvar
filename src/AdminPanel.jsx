import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, updateDoc, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { ArrowLeft, LogIn, LogOut, Plus, Trash2, UploadCloud, ShieldCheck } from "lucide-react";
import { auth, db, storage, firebaseReady } from "./firebase";

const money = n => new Intl.NumberFormat("uz-UZ").format(Number(n) || 0) + " so‘m";

export default function AdminPanel({ onBack }) {
  const [user, setUser] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [courierUid, setCourierUid] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Burgerlar");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!auth) { setChecking(false); return; }
    return onAuthStateChanged(auth, async current => {
      setUser(current);
      if (!current) { setAuthorized(false); setItems([]); setChecking(false); return; }
      try {
        const role = await getDoc(doc(db, "admins", current.uid));
        setAuthorized(role.exists() && role.data().role === "admin");
      } catch { setAuthorized(false); }
      setChecking(false);
    });
  }, []);

  useEffect(() => {
    if (!authorized || !db) return;
    const stopProducts = onSnapshot(collection(db, "products"), s => setItems(s.docs.map(d => ({id:d.id,...d.data()}))));
    const stopOrders = onSnapshot(collection(db, "orders"), s => setOrders(s.docs.map(d => ({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0))));
    return () => { stopProducts(); stopOrders(); };
  }, [authorized]);

  const login = async e => {
    e.preventDefault(); setBusy(true); setMessage("");
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch { setMessage("Login yoki parol noto‘g‘ri. Firebase Auth sozlamasini tekshiring."); }
    finally { setBusy(false); }
  };

  const saveProduct = async e => {
    e.preventDefault();
    if (!name.trim() || !price || !file) { setMessage("Mahsulot nomi, narxi va rasmi kerak."); return; }
    setBusy(true); setMessage("");
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const imageRef = ref(storage, "products/" + Date.now() + "-" + safeName);
      await uploadBytes(imageRef, file);
      const image = await getDownloadURL(imageRef);
      const record = { name: name.trim(), category, price: Number(price), desc: description.trim(), image, createdAt: serverTimestamp() };
      const created = await addDoc(collection(db, "products"), record);
      setItems(old => [...old, { id: created.id, ...record }]);
      setName(""); setPrice(""); setDescription(""); setFile(null);
      e.target.reset(); setMessage("Mahsulot muvaffaqiyatli qo‘shildi.");
    } catch (err) { setMessage("Saqlashda xatolik: " + (err.code || err.message)); }
    finally { setBusy(false); }
  };

  const assignCourier = async id => { if(!courierUid.trim()){setMessage("Kuryer UID sini kiriting.");return;} try{await updateDoc(doc(db,"orders",id),{courierUid:courierUid.trim(),status:"assigned"});setMessage("Kuryer biriktirildi.");}catch{setMessage("Kuryer biriktirilmadi. UID va Rules ni tekshiring.");} };

  const removeProduct = async id => {
    if (!confirm("Bu mahsulotni o‘chirmoqchimisiz?")) return;
    try { await deleteDoc(doc(db, "products", id)); setItems(old => old.filter(p => p.id !== id)); }
    catch { setMessage("O‘chirib bo‘lmadi. Firebase Rules sozlamalarini tekshiring."); }
  };

  return <div className="admin-page">
    <header className="admin-top"><button onClick={onBack}><ArrowLeft size={17}/> Saytga qaytish</button><div className="admin-brand"><span className="brand-mark">HI</span> HUMO INC <small>ADMIN PANEL</small></div>{user && <button onClick={() => signOut(auth)}><LogOut size={16}/> Chiqish</button>}</header>
    <main className="admin-main">
      {!firebaseReady ? <section className="admin-login"><ShieldCheck size={42}/><h1>Firebase sozlanmagan</h1><p>Avval GitHub loyihasidagi .env.example bo‘yicha Firebase konfiguratsiyasini kiriting.</p></section>
      : checking ? <p className="admin-message">Tekshirilmoqda...</p>
      : !user ? <form className="admin-login" onSubmit={login}><ShieldCheck size={42}/><span className="eyebrow">HIMOYALANGAN KIRISH</span><h1>Admin login</h1><label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required/></label><label>Parol<input type="password" value={password} onChange={e => setPassword(e.target.value)} required/></label><button className="admin-submit" disabled={busy}><LogIn size={17}/> {busy ? "Kutilmoqda..." : "Kirish"}</button></form>
      : !authorized ? <section className="admin-login"><ShieldCheck size={42}/><h1>Ruxsat berilmagan</h1><p>Bu hisob admin sifatida ro‘yxatdan o‘tmagan. Firebase Firestore ichida admins/{user.uid} hujjatini role: "admin" bilan yarating.</p><button className="admin-submit" onClick={() => signOut(auth)}>Boshqa hisob bilan kirish</button></section>
      : <><div className="admin-heading"><div><span className="eyebrow">BOSHQARUV</span><h1>Mahsulotlar</h1></div><span className="admin-count">{items.length} ta mahsulot</span></div>
        <form className="product-form" onSubmit={saveProduct}><h2><Plus size={19}/> Yangi mahsulot qo‘shish</h2><div className="admin-fields"><label>Mahsulot nomi<input value={name} onChange={e => setName(e.target.value)} placeholder="Masalan: HUMO Burger" required/></label><label>Kategoriya<select value={category} onChange={e => setCategory(e.target.value)}><option>Burgerlar</option><option>Setlar</option><option>Tovuq</option><option>Gazaklar</option><option>Ichimliklar</option></select></label><label>Narxi (so‘m)<input type="number" min="1" value={price} onChange={e => setPrice(e.target.value)} placeholder="35000" required/></label><label>Tavsif<input value={description} onChange={e => setDescription(e.target.value)} placeholder="Mahsulot haqida qisqacha"/></label><label className="upload-field"><UploadCloud size={20}/> Mahsulot rasmi<input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} required/><small>{file ? file.name : "JPG, PNG yoki WEBP"}</small></label></div><button className="admin-submit" disabled={busy}>{busy ? "Saqlanmoqda..." : "Mahsulotni saqlash"}</button></form>
        {message && <p className="admin-message">{message}</p>}
        <section className="orders-admin"><div className="admin-heading"><h1>Buyurtmalar</h1><span className="admin-count">{orders.length} ta</span></div>{orders.length===0?<p className="admin-message">Hozircha buyurtma yo‘q.</p>:orders.map(o=><article className="order-card" key={o.id}><div className="order-title"><b>#{o.id.slice(0,7).toUpperCase()} · {o.customerName}</b><span className={"status-pill "+o.status}>{o.status}</span></div><p>{o.phone} · {o.address}</p><div className="order-lines">{(o.items||[]).map((it,i)=><span key={i}>{it.name} × {it.qty}</span>)}</div><strong>{money(o.total)}</strong><div className="assign-row"><input placeholder="Kuryer UID" value={courierUid} onChange={e=>setCourierUid(e.target.value)}/><button className="admin-submit" onClick={()=>assignCourier(o.id)}>Kuryer biriktirish</button></div></article>)}</section><div className="admin-list">{items.map(p => <article className="admin-product" key={p.id}><img src={p.image} alt={p.name}/><div><b>{p.name}</b><small>{p.category}</small><strong>{money(p.price)}</strong></div><button className="delete-product" onClick={() => removeProduct(p.id)} aria-label="O‘chirish"><Trash2 size={17}/></button></article>)}</div>
      </>}
      {message && (!authorized || !firebaseReady) && <p className="admin-message">{message}</p>}
    </main>
  </div>;
}
