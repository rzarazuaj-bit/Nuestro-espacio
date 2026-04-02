import { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  setDoc,
  getDoc
} from "firebase/firestore";

// 🔥 Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBM8mtKntpHHYOnXvI8S7L5suDS6_MyryM",
  authDomain: "nuestro-espacio-d341b.firebaseapp.com",
  projectId: "nuestro-espacio-d341b",
  storageBucket: "nuestro-espacio-d341b.firebasestorage.app",
  messagingSenderId: "891511057433",
  appId: "1:891511057433:web:72fc96837f613ee4c94e88"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const SECRET = "amor123";

export default function App() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [screen, setScreen] = useState("home");

  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");

  const [songs, setSongs] = useState([]);
  const [newSong, setNewSong] = useState("");

  // 💬 CHAT GLOBAL
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "chat"), orderBy("time"));
    return onSnapshot(q, snap => {
      setMsgs(snap.docs.map(d => d.data()));
    });
  }, [user]);

  // 🎵 cargar canciones
  useEffect(() => {
    if (!user) return;
    (async () => {
      const ref = doc(db, "data", "songs");
      const snap = await getDoc(ref);
      if (snap.exists()) setSongs(snap.data().value || []);
    })();
  }, [user]);

  async function addSong() {
    if (!newSong.trim()) return;
    const updated = [...songs, newSong];
    setSongs(updated);
    setNewSong("");
    await setDoc(doc(db, "data", "songs"), { value: updated });
  }

  async function send() {
    if (!text.trim()) return;
    await addDoc(collection(db, "chat"), {
      user,
      text,
      time: Date.now()
    });
    setText("");
  }

  function login() {
    if (code !== SECRET) return alert("Código incorrecto 💔");
    if (name.length < 2) return;
    setUser(name);
  }

  if (!user) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h1>💌 Nuestro Espacio</h1>
          <input style={styles.input} placeholder="Tu nombre" value={name} onChange={e => setName(e.target.value)} />
          <input style={styles.input} placeholder="Código secreto" value={code} onChange={e => setCode(e.target.value)} />
          <button style={styles.btn} onClick={login}>Entrar 💫</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      
      {/* NAV */}
      <div style={styles.nav}>
        <button onClick={() => setScreen("home")}>🏠</button>
        <button onClick={() => setScreen("about")}>💜</button>
        <button onClick={() => setScreen("songs")}>🎵</button>
        <button onClick={() => setScreen("ideas")}>🌸</button>
      </div>

      {/* SCREENS */}
      <div style={styles.card}>
        {screen === "home" && <h2>Hola {user} 💜</h2>}

        {screen === "about" && (
          <p>Este es nuestro espacio especial ✨</p>
        )}

        {screen === "songs" && (
          <>
            <h3>🎵 Nuestras canciones</h3>
            {songs.map((s, i) => <div key={i}>{s}</div>)}
            <input style={styles.input} value={newSong} onChange={e => setNewSong(e.target.value)} placeholder="Agregar canción..." />
            <button style={styles.btn} onClick={addSong}>Guardar</button>
          </>
        )}

        {screen === "ideas" && (
          <p>🌸 Aquí pueden poner ideas juntos</p>
        )}
      </div>

      {/* CHAT GLOBAL */}
      <div style={styles.chat}>
        <div style={styles.chatBox}>
          {msgs.map((m, i) => (
            <div key={i}><b>{m.user}:</b> {m.text}</div>
          ))}
        </div>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Mensaje..." />
        <button onClick={send}>Enviar</button>
      </div>

    </div>
  );
}

const styles = {
  center: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "linear-gradient(135deg,#f3eaff,#ffe4ec)"
  },
  app: {
    padding: 20,
    background: "linear-gradient(135deg,#f3eaff,#ffe4ec)",
    minHeight: "100vh"
  },
  card: {
    background: "white",
    padding: 20,
    borderRadius: 15,
    marginBottom: 10
  },
  input: {
    width: "100%",
    padding: 10,
    margin: "5px 0",
    borderRadius: 10,
    border: "1px solid #ccc"
  },
  btn: {
    width: "100%",
    padding: 10,
    background: "#9b7ec8",
    color: "white",
    border: "none",
    borderRadius: 10
  },
  nav: {
    display: "flex",
    justifyContent: "space-around",
    marginBottom: 10
  },
  chat: {
    background: "white",
    padding: 10,
    borderRadius: 15
  },
  chatBox: {
    maxHeight: 150,
    overflowY: "auto",
    marginBottom: 5
  }
};