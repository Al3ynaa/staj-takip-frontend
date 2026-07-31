import { useState } from "react";
import { Routes, Route, useNavigate, Link } from "react-router-dom";
import './App.css'
function Giris() {
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const navigate = useNavigate();

  const girisYap = async () => {
    const response = await fetch("http://127.0.0.1:8000/giris", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, sifre: sifre }),
    });
    const data = await response.json();
    localStorage.setItem("token", data.access_token);
    navigate("/basvurular");
  };

  return (
    <div className="giris-kutusu">
      <h1>Staj Takip Asistanı</h1>
      <h2>Giriş Yap</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Şifre"
        value={sifre}
        onChange={(e) => setSifre(e.target.value)}
      />
      <button onClick={girisYap}>Giriş Yap</button>
    </div>
  );
}

function Basvurular() {
  const [basvurular, setBasvurular] = useState([]);
  const [sirket, setSirket] = useState("");
  const [pozisyon, setPozisyon] = useState("");
  const [tarih, setTarih] = useState("");
  const [ilanMetni, setIlanMetni] = useState("");
  const [aktifBasvuruId, setAktifBasvuruId] = useState(null);
  const [onYazi, setOnYazi] = useState("");
  const [yukleniyor,setYukleniyor]=useState(false);

  const basvurulariGetir = async () => {
    const token = localStorage.getItem("token");
    const response = await fetch("http://127.0.0.1:8000/basvurular", {
      headers: { Authorization: "Bearer " + token },
    });
    const data = await response.json();
    setBasvurular(data);
  };

  const basvuruEkle = async () => {
    const token = localStorage.getItem("token");
    await fetch("http://127.0.0.1:8000/basvurular", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({
        sirket: sirket,
        pozisyon: pozisyon,
        tarih: tarih,
      }),
    });
    basvurulariGetir();
  };
  const onYaziUret=async(basvuruId)=>{
    setYukleniyor(true);
    const token=localStorage.getItem("token");
    const response =await fetch(`http://127.0.0.1:8000/basvurular/${basvuruId}/on-yazi`,{
      method:"POST",
      headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body:JSON.stringify({ilan_metni:ilanMetni}),
    });
    const data= await response.json();
    setOnYazi(data.on_yazi);
    setYukleniyor(false);
  };

  return (
    <div className="sayfa-kutusu">
      <nav>
  <Link to="/basvurular">Başvurularım</Link> | <Link to="/profil">Profilim</Link>
      </nav>
      <h1>Başvurularım</h1>
      <button onClick={basvurulariGetir}>Listeyi Getir</button>
      <ul className="basvuru-listesi">
        {basvurular.map((b) => (
          <li key={b.id} className="basvuru-karti"> 
            {b.sirket} - {b.pozisyon}
            <button onClick={() => setAktifBasvuruId(b.id)}>Ön Yazı Üret</button>
            {aktifBasvuruId=== b.id &&(
              <div>
                <textarea
                  placeholder="İlan metnini yapıştır"
                  value={ilanMetni}
                  onChange={(e) => setIlanMetni(e.target.value)}
                />
                <button onClick={()=>onYaziUret(b.id)}>Üret</button>
                {yukleniyor && <p>Üretiliyor,lütfen bekleyin...</p>}
                {onYazi && <p>{onYazi}</p>}
              </div>

            )}  
          </li>
        ))}
      </ul>

      <h2>Yeni Başvuru Ekle</h2>
      <input
        type="text"
        placeholder="Şirket"
        value={sirket}
        onChange={(e) => setSirket(e.target.value)}
      />
      <input
        type="text"
        placeholder="Pozisyon"
        value={pozisyon}
        onChange={(e) => setPozisyon(e.target.value)}
      />
      <input
        type="date"
        value={tarih}
        onChange={(e) => setTarih(e.target.value)}
      />
      <button onClick={basvuruEkle}>Ekle</button>
    </div>
  );
}
function Profil(){
  const [profilBilgisi, setProfilBilgisi]=useState('')
  const profilKaydet=async()=>{
    const token=localStorage.getItem('token')
    const response =await fetch('http://127.0.0.1:8000/profil',{
      method:'PUT',
      headers:{
        'Content-Type':'application/json',
        'Authorization':'Bearer '+token 
      },
      body:JSON.stringify({profil_bilgisi:profilBilgisi})
    })
    const data =await response.json()
    alert('Profil Kaydedildi!')
  }
  
  return(
    <div className="sayfa-kutusu">
      <nav>
  <Link to="/basvurular">Başvurularım</Link> | <Link to="/profil">Profilim</Link>
      </nav>
      <h1>Profilim</h1>
      <textarea
        className="cv-kutusu"
        placeholder="CV bilgini buraya yaz"
        value={profilBilgisi}
        onChange={(e) => setProfilBilgisi(e.target.value)}
      />
      <button onClick={profilKaydet}>Kaydet</button>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Giris />} />
      <Route path="/basvurular" element={<Basvurular />} />
      <Route path="/profil" element={<Profil/>}/>
    </Routes>
  );
}

export default App;
