"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { PropertyProject } from "@rems/core";

type StoredPhoto = { id: string; projectId: string; name: string; type: string; size: number; blob: Blob; order: number; createdAt: string };
const DB_NAME = "rems-local";
const DB_VERSION = 3;
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("projects")) db.createObjectStore("projects", {keyPath:"id"});
      const store = db.objectStoreNames.contains("assets")
        ? req.transaction!.objectStore("assets")
        : db.createObjectStore("assets", {keyPath:"id"});
      if (!store.indexNames.contains("projectId")) {
        store.createIndex("projectId", "projectId", {unique:false});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function loadProject(id:string):Promise<PropertyProject|null>{
  const db=await openDb(); return new Promise((resolve,reject)=>{const r=db.transaction("projects","readonly").objectStore("projects").get(id);r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>reject(r.error);});
}
async function loadPhotos(id:string):Promise<StoredPhoto[]>{
  const db=await openDb();return new Promise((resolve,reject)=>{const r=db.transaction("assets","readonly").objectStore("assets").index("projectId").getAll(id);r.onsuccess=()=>resolve((r.result as StoredPhoto[]).sort((a,b)=>a.order-b.order));r.onerror=()=>reject(r.error);});
}
async function savePhoto(photo:StoredPhoto):Promise<void>{
  const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").put(photo);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});
}
async function deletePhoto(id:string):Promise<void>{
  const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});
}
export function PhotoWorkspace({projectId}:{projectId:string}){
 const [project,setProject]=useState<PropertyProject|null>(null),[photos,setPhotos]=useState<StoredPhoto[]>([]),[selected,setSelected]=useState<string|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState("Οι φωτογραφίες αποθηκεύονται τοπικά στον browser σου."),[mode,setMode]=useState("enhance"),[duration,setDuration]=useState(3);
 const selectedPhoto=photos.find(p=>p.id===selected)??photos[0]??null;
 const previewUrls=useMemo(()=>new Map(photos.map(p=>[p.id,URL.createObjectURL(p.blob)])),[photos]);
 useEffect(()=>()=>{previewUrls.forEach(url=>URL.revokeObjectURL(url));},[previewUrls]);
 const refresh=useCallback(async()=>{const [p,items]=await Promise.all([loadProject(projectId),loadPhotos(projectId)]);setProject(p);setPhotos(items);if(!selected&&items[0])setSelected(items[0].id);},[projectId,selected]);
 useEffect(()=>{void refresh().catch(()=>setNotice("Δεν ήταν δυνατή η φόρτωση του project."));},[refresh]);
 async function importFiles(list:FileList|null){if(!list)return;const images=Array.from(list).filter(f=>f.type.startsWith("image/"));if(!images.length){setNotice("Επίλεξε αρχεία εικόνας.");return;}setBusy(true);try{let order=photos.length;for(const file of images){const item:StoredPhoto={id:crypto.randomUUID(),projectId,name:file.name,type:file.type,size:file.size,blob:file,order:order++,createdAt:new Date().toISOString()};await savePhoto(item);}await refresh();setNotice(`Αποθηκεύτηκαν ${images.length} φωτογραφίες τοπικά.`);}catch{setNotice("Αποτυχία αποθήκευσης. Έλεγξε τον διαθέσιμο χώρο του browser.");}finally{setBusy(false);}}
 async function move(index:number,delta:number){const next=[...photos];const target=index+delta;if(target<0||target>=next.length)return;[next[index],next[target]]=[next[target],next[index]];const ordered=next.map((p,i)=>({...p,order:i}));for(const p of ordered)await savePhoto(p);setPhotos(ordered);}
 async function remove(id:string){await deletePhoto(id);const remaining=photos.filter(p=>p.id!==id).map((p,i)=>({...p,order:i}));for(const p of remaining)await savePhoto(p);setPhotos(remaining);setSelected(remaining[0]?.id??null);setNotice("Η φωτογραφία αφαιρέθηκε από το project.");}
 async function createSlideshow(){if(!photos.length||busy)return;setBusy(true);setNotice("Δημιουργείται το βίντεο από τις φωτογραφίες…");try{
   const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=720;const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas unavailable");
   const stream=canvas.captureStream(30);const mime=MediaRecorder.isTypeSupported("video/mp4")?"video/mp4":"video/webm";const recorder=new MediaRecorder(stream,{mimeType:mime});const chunks:BlobPart[]=[];
   const finished=new Promise<Blob>((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onerror=()=>reject(new Error("Recording failed"));recorder.onstop=()=>resolve(new Blob(chunks,{type:mime}));});
   recorder.start();for(const photo of photos){const url=URL.createObjectURL(photo.blob);const img=new Image();await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error("Image load failed"));img.src=url;});ctx.fillStyle="#101820";ctx.fillRect(0,0,canvas.width,canvas.height);const scale=Math.min(canvas.width/img.width,canvas.height/img.height);const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);ctx.fillStyle="rgba(0,0,0,.42)";ctx.fillRect(0,canvas.height-62,canvas.width,62);ctx.fillStyle="#fff";ctx.font="24px Arial";ctx.fillText(project?.title??"Property presentation",34,canvas.height-24);URL.revokeObjectURL(url);await new Promise(r=>setTimeout(r,duration*1000));}
   recorder.stop();const blob=await finished;stream.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`${(project?.title??"property").replace(/[^a-z0-9-_]+/gi,"-")}-slideshow.${mime==="video/mp4"?"mp4":"webm"}`;a.click();URL.revokeObjectURL(url);setNotice(`Το βίντεο δημιουργήθηκε (${mime==="video/mp4"?"MP4":"WebM"}). Για MP4 συμβατότητα σε κάθε browser και πιο προχωρημένα εφέ θα συνδέσουμε το FFmpeg.`);
 }catch{setNotice("Δεν ήταν δυνατή η δημιουργία βίντεο σε αυτόν τον browser. Θα χρησιμοποιήσουμε τον FFmpeg renderer της desktop έκδοσης.");}finally{setBusy(false);}}
 if(!project)return <main className="main"><Link href="/">← Πίσω στα projects</Link><h2>Δεν βρέθηκε το project</h2><p className="muted">Δημιούργησε πρώτα ένα project από το dashboard στον ίδιο browser.</p></main>;
 return <main className="main"><Link href="/" style={{color:"#7b8794",textDecoration:"none"}}>← Όλα τα projects</Link><div className="top" style={{marginTop:18}}><div><div className="eyebrow">PROPERTY PHOTO WORKSPACE</div><h1>{project.title}</h1></div><label className="button" style={{cursor:"pointer"}}>+ Προσθήκη φωτογραφιών<input type="file" accept="image/*" multiple hidden onChange={e=>void importFiles(e.target.files)}/></label></div>
 <div className="studio-grid"><section><div className="studio-panel"><div className="panel-head"><h2>Βιβλιοθήκη φωτογραφιών</h2><span className="muted">{photos.length} φωτογραφίες</span></div>{photos.length===0?<div className="empty"><h3>Ανέβασε φωτογραφίες ακινήτου</h3><p className="muted">Μπορείς να επιλέξεις πολλές φωτογραφίες μαζί. Θα αποθηκευτούν τοπικά.</p></div>:<div className="photo-grid">{photos.map((p,i)=><div key={p.id} className={selectedPhoto?.id===p.id?"photo-tile active":"photo-tile"}><button className="photo-select" onClick={()=>setSelected(p.id)}><img src={previewUrls.get(p.id)} alt={p.name}/><span>{i+1}. {p.name}</span></button><div className="photo-tools"><button onClick={()=>void move(i,-1)} disabled={i===0} aria-label="Μετακίνηση αριστερά">←</button><button onClick={()=>void move(i,1)} disabled={i===photos.length-1} aria-label="Μετακίνηση δεξιά">→</button><button onClick={()=>void remove(p.id)} aria-label="Διαγραφή">×</button></div></div>)}</div>}</div>
 <div className="studio-panel"><div className="panel-head"><h2>Photo-to-Video</h2><span className="badge-soft">Χωρίς βίντεο; Κανένα πρόβλημα.</span></div><p className="muted">Δημιούργησε παρουσίαση ακινήτου χρησιμοποιώντας τη σειρά των φωτογραφιών παραπάνω.</p><div className="video-controls"><label>Διάρκεια ανά φωτογραφία<select value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value={2}>2 δευτερόλεπτα</option><option value={3}>3 δευτερόλεπτα</option><option value={4}>4 δευτερόλεπτα</option><option value={5}>5 δευτερόλεπτα</option></select></label><button className="button" onClick={()=>void createSlideshow()} disabled={!photos.length||busy}>{busy?"Επεξεργασία…":"Δημιουργία βίντεο"}</button></div><p className="muted">Πρώτη έκδοση: απλή παρουσίαση με τίτλο ακινήτου. Επόμενο στάδιο: μεταβάσεις, μουσική, λογότυπο Golden Home, voice-over και εξαγωγή 9:16 / 16:9.</p></div></section>
 <aside className="studio-panel ai-panel"><div className="eyebrow">AI PHOTO STUDIO</div><h2>Πριν και Μετά</h2><p className="muted">Κράτησε την αρχική φωτογραφία και δημιούργησε ξεχωριστή AI επεξεργασμένη εκδοχή.</p>{selectedPhoto?<div className="compare-grid"><div><img src={previewUrls.get(selectedPhoto.id)} alt="Αρχική φωτογραφία"/><small>ΠΡΙΝ · ORIGINAL</small></div><div className="after-placeholder"><div>AI</div><small>ΜΕΤΑ · AI VERSION</small></div></div>:<div className="empty">Επίλεξε φωτογραφία για σύγκριση.</div>}<label className="muted" style={{display:"block",marginTop:18}}>Τύπος επεξεργασίας<select value={mode} onChange={e=>setMode(e.target.value)}><option value="enhance">Βελτίωση φωτισμού και χρωμάτων</option><option value="declutter">Αφαίρεση αντικειμένων</option><option value="virtual-staging">Virtual staging / επίπλωση</option><option value="renovation">Πρόταση ανακαίνισης</option></select></label><button className="button" style={{width:"100%",marginTop:14}} disabled>Σύνδεση AI για επεξεργασία</button><p className="ai-note">Η λειτουργία έχει προβλεφθεί στο περιβάλλον. Για πραγματική δημιουργία εικόνων χρειάζεται να συνδεθεί AI provider και να οριστούν οι κανόνες διατήρησης της αρχικής φωτογραφίας. Δεν εμφανίζουμε ψεύτικο αποτέλεσμα.</p></aside></div><p className="notice">{notice}</p></main>;
}
