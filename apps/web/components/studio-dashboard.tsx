"use client";
import { useEffect, useState } from "react";
import { createProject, type PropertyProject } from "@rems/core";

type Project = PropertyProject & { photoCount: number };
const DB = "rems-local";
const DB_VERSION = 3;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("projects")) db.createObjectStore("projects", { keyPath: "id" });
      const assets = db.objectStoreNames.contains("assets")
        ? request.transaction!.objectStore("assets")
        : db.createObjectStore("assets", { keyPath: "id" });
      if (!assets.indexNames.contains("projectId")) {
        assets.createIndex("projectId", "projectId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Δεν ήταν δυνατό το άνοιγμα της τοπικής βάσης."));
    request.onblocked = () => reject(new Error("Η αναβάθμιση της τοπικής βάσης μπλοκαρίστηκε. Κλείσε τις άλλες καρτέλες της εφαρμογής και κάνε ανανέωση."));
  });
}

async function getProjects(): Promise<Project[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("projects", "readonly").objectStore("projects").getAll();
    request.onsuccess = () => { resolve(request.result as Project[]); db.close(); };
    request.onerror = () => { reject(request.error); db.close(); };
  });
}

async function putProject(project: Project): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("projects", "readwrite");
    tx.objectStore("projects").put(project);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { const error = tx.error; db.close(); reject(error); };
    tx.onabort = () => { const error = tx.error; db.close(); reject(error ?? new Error("Η αποθήκευση ακυρώθηκε.")); };
  });
}

export function StudioDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState("");
  const [show, setShow] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [notice, setNotice] = useState("Τα projects αποθηκεύονται τοπικά σε αυτόν τον browser.");

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch((error: unknown) => setNotice(error instanceof Error ? error.message : "Δεν ήταν δυνατή η ανάγνωση της τοπικής βάσης."));
  }, []);

  async function create() {
    if (!title.trim()) return;
    try {
      const project: Project = { ...createProject(title), photoCount: 0 };
      await putProject(project);
      setProjects((current) => [project, ...current]);
      setActive(project.id);
      setTitle("");
      setShow(false);
      setNotice("Το project δημιουργήθηκε και αποθηκεύτηκε σε αυτόν τον browser.");
    } catch (error) {
      setNotice(error instanceof Error ? `Δεν δημιουργήθηκε το project: ${error.message}` : "Δεν δημιουργήθηκε το project. Έλεγξε τις ρυθμίσεις αποθήκευσης του browser.");
    }
  }

  async function add() {
    const project = projects.find((item) => item.id === active);
    if (!project || !files.length) return;
    try {
      const next: Project = {
        ...project,
        photoCount: project.photoCount + files.filter((file) => file.type.startsWith("image/")).length,
        status: "in-progress",
        updatedAt: new Date().toISOString(),
      };
      await putProject(next);
      setProjects((current) => current.map((item) => item.id === project.id ? next : item));
      setFiles([]);
      setNotice("Καταχωρήθηκε ο αριθμός φωτογραφιών. Η μόνιμη αποθήκευση των αρχείων και η δημιουργία βίντεο δεν έχουν υλοποιηθεί ακόμη.");
    } catch {
      setNotice("Δεν ήταν δυνατή η ενημέρωση του project.");
    }
  }

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">RE · MEDIA STUDIO<small>REAL ESTATE WORKSPACE</small></div>
        <p>Projects<br/><br/>Media Library<br/><br/>Video Studio<br/><br/>Templates</p>
      </aside>
      <main className="main">
        <div className="top">
          <div><div className="eyebrow">PROPERTY CONTENT PRODUCTION</div><h1>Τα projects σου</h1></div>
          <button className="button" onClick={() => setShow(true)}>+ Νέο project</button>
        </div>
        <section className="hero">
          <div className="eyebrow">YOUR PROPERTY MEDIA WORKSPACE</div>
          <h2>Από τις φωτογραφίες στο έτοιμο βίντεο.</h2>
          <p>Οργάνωσε το υλικό κάθε ακινήτου και δημιούργησε επαγγελματικό περιεχόμενο. Αυτή είναι η αρχική έκδοση του workspace.</p>
        </section>
        <h2>Πρόσφατα projects</h2>
        {projects.length === 0 ? (
          <div className="empty"><h3>Δεν έχεις δημιουργήσει project ακόμα</h3><p className="muted">Ξεκίνα με το πρώτο σου ακίνητο.</p><button className="button" onClick={() => setShow(true)}>Δημιουργία project</button></div>
        ) : (
          <div className="projects">{projects.map((project) => <a className="project" key={project.id} href={`/studio/${project.id}`} style={{textDecoration:"none",color:"inherit"}}><h3>{project.title}</h3><div className="muted">{project.photoCount} φωτογραφίες · {project.syncStatus}</div><div className="muted" style={{marginTop:12}}>Άνοιγμα Photo Studio →</div></a>)}</div>
        )}
        {active && <section className="project" style={{marginTop:20}}><h3>{projects.find((project) => project.id === active)?.title}</h3><input type="file" accept="image/*" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))}/><p className="muted">{files.length} αρχεία επιλέχθηκαν</p><button className="button" onClick={() => void add()} disabled={!files.length}>Προσθήκη φωτογραφιών</button></section>}
        <p className="notice" role="status">{notice}</p>
      </main>
      {show && <div className="modal"><div className="dialog"><h2>Νέο project</h2><label>Όνομα ακινήτου ή project</label><input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => {if (event.key === "Enter") void create();}} placeholder="π.χ. Διαμέρισμα Μαρούσι 120 τ.μ."/><div className="dialog-actions"><button className="button secondary" onClick={() => setShow(false)}>Ακύρωση</button><button className="button" onClick={() => void create()} disabled={!title.trim()}>Δημιουργία</button></div></div></div>}
    </div>
  );
}
