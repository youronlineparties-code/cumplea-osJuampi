import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, query, where, onSnapshot, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBw43Uz2Xnfojodux5ReXBZleGr9b0eOZk",
  authDomain: "cumple-15---giovanna.firebaseapp.com",
  projectId: "cumple-15---giovanna",
  storageBucket: "cumple-15---giovanna.firebasestorage.app",
  messagingSenderId: "920596558722",
  appId: "1:920596558722:web:34e248f646bfa50164159b",
  measurementId: "G-DLC3R5PWY2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const eventoId = "evento-15";

// Contenedores
const contenedorPendientes = document.getElementById('fotosPendientes');
const contenedorAprobadas = document.getElementById('fotosAprobadas');

// Consultas
const qPendientes = query(
  collection(db, "fotos2"),
  where("estado", "==", "pendiente"),
  where("eventoId", "==", eventoId)
);
const qAprobadas = query(
  collection(db, "fotos2"),
  where("estado", "==", "aprobado"),
  where("eventoId", "==", eventoId)
);

// Crear elemento multimedia (video o imagen) con texto negro debajo
function crearElementoMedia(data) {
  const container = document.createElement("div");
  container.className = "foto-item";
  container.style.textAlign = "center"; // Centrar todo

  // Media (imagen o video)
  let media;
  if (data.tipo === "video") {
    media = document.createElement("video");
    media.width = 150;
    media.controls = true;
    media.autoplay = false;
    media.playsInline = true;
    media.style.background = "#000";

    const source = document.createElement("source");
    source.src = data.urlFoto;
    source.type = `video/${data.extension || 'mp4'}`;
    media.appendChild(source);

    media.load();
    media.muted = false;
    media.addEventListener('click', () => media.play().catch(err => console.warn("Error video:", err)));
  } else {
    media = document.createElement("img");
    media.src = data.urlFoto.split('?')[0];
    media.width = 150;
    media.alt = `${data.nombre} ${data.apellido}`;
  }

  container.appendChild(media);

  // Texto debajo de la media
  const pNombre = document.createElement("p");
  pNombre.textContent = `${data.nombre} ${data.apellido}`;
  pNombre.style.color = "black";
  pNombre.style.margin = "5px 0 0 0";
  pNombre.style.fontWeight = "bold";
  container.appendChild(pNombre);

  const pMicrotexto = document.createElement("p");
  pMicrotexto.textContent = data.microtexto || "";
  pMicrotexto.style.color = "black";
  pMicrotexto.style.margin = "0 0 5px 0";
  container.appendChild(pMicrotexto);

  return container;
}

// Render pendientes
onSnapshot(qPendientes, snapshot => {
  contenedorPendientes.innerHTML = "";
  if (snapshot.empty) {
    contenedorPendientes.textContent = "No hay archivos pendientes.";
    return;
  }

  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const div = crearElementoMedia(data);

    // Botones
    const btnAprobar = document.createElement("button");
    btnAprobar.textContent = "Aprobar";
    btnAprobar.dataset.id = docSnap.id;
    btnAprobar.className = "aprobar";

    const btnRechazar = document.createElement("button");
    btnRechazar.textContent = "Rechazar";
    btnRechazar.dataset.id = docSnap.id;
    btnRechazar.className = "rechazar";

    div.appendChild(btnAprobar);
    div.appendChild(btnRechazar);

    contenedorPendientes.appendChild(div);
  });
});

// Render aprobadas
onSnapshot(qAprobadas, snapshot => {
  contenedorAprobadas.innerHTML = "";
  if (snapshot.empty) {
    contenedorAprobadas.textContent = "No hay fotos aprobadas.";
    return;
  }

  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const div = crearElementoMedia(data);

    // Botón eliminar
    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "Eliminar";
    btnEliminar.dataset.id = docSnap.id;
    btnEliminar.className = "eliminar";

    div.appendChild(btnEliminar);
    contenedorAprobadas.appendChild(div);
  });
});

// Manejo de botones
document.body.addEventListener('click', async e => {
  if (e.target.tagName === 'BUTTON') {
    const id = e.target.dataset.id;
    try {
      if (e.target.classList.contains('aprobar')) {
        await updateDoc(doc(db, "fotos2", id), { estado: "aprobado" });
      } else if (e.target.classList.contains('rechazar') || e.target.classList.contains('eliminar')) {
        await deleteDoc(doc(db, "fotos2", id));
      }
    } catch (error) {
      console.error("Error al actualizar/eliminar:", error);
    }
  }
});
