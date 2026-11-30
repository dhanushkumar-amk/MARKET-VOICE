import React from "react";
import { createRoot } from "react-dom/client";
import "./react-ui.css";
import "./green-overrides.css";

function BentoSurface({ children, className = "" }) {
  return <section className={`mv-surface ${className}`}>{children}</section>;
}

function CounterShell() {
  return (
    <div className="mv-react-shell">
      <aside className="mv-react-sidebar">
        <div className="mv-react-brand"><span>〽</span><strong>MarketVoice</strong><small>Voice commerce</small></div>
        <nav><a className="active">● &nbsp; Counter</a><a>□ &nbsp; Inventory</a><a>≡ &nbsp; Orders</a><a>○ &nbsp; Settings</a></nav>
        <div className="mv-react-foot"><i /> Local prototype<small>SQLite database</small></div>
      </aside>
      <main className="mv-react-main">
        <header className="mv-react-top"><div className="mv-react-avatar">SM</div><div><strong>Sri Murugan Store</strong><small>Chennai · Tamil Nadu</small></div><div className="mv-react-actions"><span>● Saved to SQLite</span><button>?</button></div></header>
        <div className="mv-react-content">
          <p className="mv-kicker">MULTILINGUAL COUNTER</p><h1>Listen. Translate. Sell.</h1><p className="mv-subtitle">Help customers in their language and turn confirmed requests into a bill.</p>
          <div className="mv-react-grid">
            <BentoSurface className="mv-counter-card"><div className="mv-languages"><label>MERCHANT UNDERSTANDS<select><option>Tamil · தமிழ்</option></select></label><b>⇄</b><label>CUSTOMER SPEAKS<select><option>English · English</option></select></label></div><div className="mv-speakers"><button className="mv-speaker active"><em>C</em><span><strong>Customer speaks</strong><small>English (English)</small></span><i>♩</i></button><button className="mv-speaker"><em>M</em><span><strong>Merchant replies</strong><small>Tamil (தமிழ்)</small></span><i>♩</i></button></div><div className="mv-speak"><strong>◉ &nbsp; Tap either speaker to begin</strong><small>Tap again to finish · maximum 20 seconds</small></div><div className="mv-ready"><b>“</b><div><strong>Ready for the next customer</strong><p>MarketVoice translates both sides. Products are added only after you confirm the exact match.</p></div></div></BentoSurface>
            <BentoSurface className="mv-bill"><div className="mv-bill-head"><strong>Current Bill</strong><span>0 items</span></div><div className="mv-empty"><b>—</b><strong>Bill is empty</strong><p>Speak items into the mic or click the quick action chips.</p></div><div className="mv-total"><span>Subtotal <b>₹0.00</b></span><strong>Total <b>₹0.00</b></strong><button>Complete cash sale</button><div><button>UPI request</button><button>Credit sale</button></div></div></BentoSurface>
          </div>
        </div>
      </main>
    </div>
  );
}

const root = document.getElementById("react-root");
if (root) createRoot(root).render(<CounterShell />);
