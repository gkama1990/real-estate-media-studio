import React from "react";
import {createRoot} from "react-dom/client";
import {HardDrive,Film,ImagePlus} from "lucide-react";
import "./style.css";
function App(){return <main className="wrap"><section className="card"><div className="logo">RE</div><p className="eyebrow">REAL ESTATE WORKSPACE</p><h1>Media Studio</h1><p>Η Windows έκδοση είναι αρχικό desktop shell. Στο επόμενο στάδιο θα συνδεθεί με την τοπική βάση SQLite και τη διαχείριση αρχείων.</p><div className="features"><span><HardDrive/> Local-first storage</span><span><ImagePlus/> Photo workspace</span><span><Film/> Video rendering</span></div><small>Desktop foundation · Tauri 2</small></section></main>}
createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
