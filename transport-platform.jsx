import React, { useState, useEffect, useCallback } from "react";
import {
  Truck, Package, MapPin, Phone, User, CheckCircle2, XCircle,
  Plus, Clock, Banknote, LogOut, ShieldCheck, X, RefreshCw, ArrowRight
} from "lucide-react";

// ---------- design tokens ----------
const C = {
  asphalt: "#1E2128",
  asphaltAlt: "#2A2E37",
  concrete: "#F1ECE2",
  paper: "#FBF8F2",
  amber: "#F2A93B",
  rust: "#C1421A",
  teal: "#2F6E5B",
  ink: "#2A2620",
  inkSoft: "#6B655A",
  line: "#DCD4C4",
};

const display = { fontFamily: "'Changa', sans-serif" };
const body = { fontFamily: "'Cairo', sans-serif" };

const TRUCK_TYPES = ["نصف نقل", "تريلا", "لوري 10 طن", "ربع نقل", "ثلاجة"];
const ADMIN_PASSWORD = "admin123";

const seedLoads = () => ([
  { id: "l1", from: "القاهرة", to: "الإسكندرية", distance: 220, cargo: "أجهزة كهربائية", weight: 8, price: 4500, deposit: 450, status: "متاحة", date: "اليوم" },
  { id: "l2", from: "المنصورة", to: "أسيوط", distance: 410, cargo: "مواد غذائية", weight: 12, price: 7200, deposit: 700, status: "متاحة", date: "اليوم" },
  { id: "l3", from: "بورسعيد", to: "السويس", distance: 95, cargo: "مواد بناء", weight: 20, price: 3100, deposit: 300, status: "محجوزة", date: "أمس" },
  { id: "l4", from: "طنطا", to: "الغردقة", distance: 530, cargo: "أثاث منزلي", weight: 6, price: 8900, deposit: 900, status: "متاحة", date: "أمس" },
  { id: "l5", from: "القاهرة", to: "أسوان", distance: 880, cargo: "خضروات وفاكهة", weight: 15, price: 12500, deposit: 1200, status: "مكتملة", date: "قبل يومين" },
]);

const statusStyle = (s) => {
  if (s === "متاحة") return { bg: "#EAF3EF", fg: C.teal, border: C.teal };
  if (s === "محجوزة") return { bg: "#FBEFE3", fg: C.amber, border: C.amber };
  return { bg: "#EFECE6", fg: C.inkSoft, border: C.inkSoft };
};

function StampBadge({ status }) {
  const s = statusStyle(status);
  return (
    <div
      style={{
        background: s.bg, color: s.fg, border: `1.5px solid ${s.border}`,
        transform: "rotate(-4deg)", ...body,
      }}
      className="absolute -top-3 -right-3 px-3 py-1 rounded-md text-xs font-bold shadow-sm select-none"
    >
      {status}
    </div>
  );
}

function LoadCard({ load, onBook, canBook }) {
  const disabled = load.status !== "متاحة";
  return (
    <div
      className="relative rounded-xl overflow-hidden shadow-md"
      style={{ background: C.paper, border: `1px solid ${C.line}` }}
    >
      <StampBadge status={load.status} />
      <div className="p-5">
        <div className="flex items-center gap-2 mb-1" style={{ color: C.inkSoft, ...body }}>
          <Package size={15} />
          <span className="text-xs">{load.cargo} · {load.weight} طن</span>
        </div>

        <div className="flex items-center gap-2 my-3" style={{ ...display, color: C.ink }}>
          <span className="text-lg font-bold">{load.from}</span>
          <span className="flex-1 border-t border-dashed mx-1" style={{ borderColor: C.line }} />
          <Truck size={18} style={{ color: C.rust }} />
          <span className="flex-1 border-t border-dashed mx-1" style={{ borderColor: C.line }} />
          <span className="text-lg font-bold">{load.to}</span>
        </div>

        <div className="flex items-center justify-between text-xs mb-4" style={{ color: C.inkSoft, ...body }}>
          <span className="flex items-center gap-1"><MapPin size={13} /> {load.distance} كم</span>
          <span className="flex items-center gap-1"><Clock size={13} /> {load.date}</span>
        </div>

        <div
          className="flex items-center justify-between rounded-lg px-3 py-2 mb-4"
          style={{ background: C.concrete, ...body }}
        >
          <div>
            <div className="text-[11px]" style={{ color: C.inkSoft }}>السعر المعروض</div>
            <div className="font-bold" style={{ color: C.ink, ...display }}>{load.price.toLocaleString()} ج.م</div>
          </div>
          <div className="text-left">
            <div className="text-[11px]" style={{ color: C.inkSoft }}>العربون المطلوب</div>
            <div className="font-bold" style={{ color: C.rust, ...display }}>{load.deposit.toLocaleString()} ج.م</div>
          </div>
        </div>

        <button
          disabled={disabled}
          onClick={() => onBook(load)}
          className="w-full py-2.5 rounded-lg font-bold text-sm transition"
          style={{
            ...body,
            background: disabled ? "#E4DFD4" : C.asphalt,
            color: disabled ? C.inkSoft : C.amber,
            cursor: disabled ? "not-allowed" : "pointer",
          }}
        >
          {disabled ? (load.status === "محجوزة" ? "الحمولة محجوزة" : "تم التنفيذ") : (canBook ? "احجز الحمولة" : "سجّل دخولك للحجز")}
        </button>
      </div>
    </div>
  );
}

function BookingModal({ load, driver, onClose, onConfirm, busy }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(20,18,14,0.55)" }}>
      <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl" style={{ background: C.paper }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ background: C.asphalt }}>
          <span className="font-bold" style={{ color: C.amber, ...display }}>تأكيد حجز الحمولة</span>
          <button onClick={onClose}><X size={18} color="#fff" /></button>
        </div>
        <div className="p-5" style={body}>
          <div className="flex items-center gap-2 mb-4" style={{ ...display, color: C.ink }}>
            <span className="font-bold">{load.from}</span>
            <ArrowRight size={16} style={{ color: C.rust }} />
            <span className="font-bold">{load.to}</span>
          </div>
          <div className="text-sm mb-1" style={{ color: C.inkSoft }}>السائق: <b style={{ color: C.ink }}>{driver.name}</b></div>
          <div className="text-sm mb-4" style={{ color: C.inkSoft }}>رقم الهاتف: {driver.phone}</div>

          <div className="rounded-lg p-3 mb-4" style={{ background: C.concrete }}>
            <div className="flex justify-between text-sm mb-1">
              <span style={{ color: C.inkSoft }}>سعر النقلة</span>
              <span style={{ color: C.ink, fontWeight: 700 }}>{load.price.toLocaleString()} ج.م</span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: C.inkSoft }}>عربون تأكيد الحجز (يُدفع الآن)</span>
              <span style={{ color: C.rust, fontWeight: 800 }}>{load.deposit.toLocaleString()} ج.م</span>
            </div>
          </div>

          <p className="text-xs mb-4" style={{ color: C.inkSoft }}>
            هذا نموذج تجريبي — لا يتم خصم أي مبلغ حقيقي. في النسخة الفعلية سيتم الدفع عبر بوابة دفع إلكتروني معتمدة.
          </p>

          <button
            disabled={busy}
            onClick={onConfirm}
            className="w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2"
            style={{ background: C.rust, color: "#fff" }}
          >
            <Banknote size={17} />
            {busy ? "جارٍ التأكيد..." : "تأكيد الحجز ودفع العربون (تجريبي)"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("loads");
  const [loads, setLoads] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [driver, setDriver] = useState(null);
  const [bookingLoad, setBookingLoad] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPwInput, setAdminPwInput] = useState("");
  const [showAdminGate, setShowAdminGate] = useState(false);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2800); };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const l = await window.storage.get("loads-list", true);
      setLoads(l ? JSON.parse(l.value) : seedLoads());
      if (!l) await window.storage.set("loads-list", JSON.stringify(seedLoads()), true);
    } catch { setLoads(seedLoads()); await window.storage.set("loads-list", JSON.stringify(seedLoads()), true).catch(() => {}); }

    try {
      const d = await window.storage.get("drivers-list", true);
      setDrivers(d ? JSON.parse(d.value) : []);
    } catch { setDrivers([]); }

    try {
      const b = await window.storage.get("bookings-list", true);
      setBookings(b ? JSON.parse(b.value) : []);
    } catch { setBookings([]); }

    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const persistLoads = async (next) => {
    setLoads(next);
    try { await window.storage.set("loads-list", JSON.stringify(next), true); } catch {}
  };
  const persistDrivers = async (next) => {
    setDrivers(next);
    try { await window.storage.set("drivers-list", JSON.stringify(next), true); } catch {}
  };
  const persistBookings = async (next) => {
    setBookings(next);
    try { await window.storage.set("bookings-list", JSON.stringify(next), true); } catch {}
  };

  const handleRegister = async (form) => {
    if (drivers.some((d) => d.phone === form.phone)) {
      showToast("يوجد حساب مسجل بهذا الرقم بالفعل، جرّب تسجيل الدخول.");
      return;
    }
    const next = [...drivers, form];
    await persistDrivers(next);
    setDriver(form);
    showToast(`أهلاً بيك يا ${form.name} 👋`);
    setTab("loads");
  };

  const handleLogin = (phone) => {
    const found = drivers.find((d) => d.phone === phone);
    if (found) { setDriver(found); showToast(`أهلاً بعودتك يا ${found.name}`); setTab("loads"); }
    else showToast("لا يوجد حساب بهذا الرقم، سجّل حساب جديد.");
  };

  const confirmBooking = async () => {
    setBookingBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    const b = {
      id: "b" + Date.now(),
      loadId: bookingLoad.id,
      driverName: driver.name,
      driverPhone: driver.phone,
      truck: driver.vehicle,
      deposit: bookingLoad.deposit,
      date: "اليوم",
      status: "مؤكد",
    };
    await persistBookings([...bookings, b]);
    await persistLoads(loads.map((l) => (l.id === bookingLoad.id ? { ...l, status: "محجوزة" } : l)));
    setBookingBusy(false);
    setBookingLoad(null);
    showToast("تم تأكيد الحجز ودفع العربون ✅");
  };

  const addLoad = async (form) => {
    const next = [{ ...form, id: "l" + Date.now(), status: "متاحة", date: "اليوم" }, ...loads];
    await persistLoads(next);
    showToast("تمت إضافة الحمولة");
  };

  const resetDemo = async () => {
    await persistLoads(seedLoads());
    await persistDrivers([]);
    await persistBookings([]);
    setDriver(null);
    showToast("تم إعادة تعيين بيانات النسخة التجريبية");
  };

  const myBookings = driver ? bookings.filter((b) => b.driverPhone === driver.phone) : [];

  return (
    <div dir="rtl" style={{ ...body, background: C.concrete, minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Changa:wght@500;700;800&family=Cairo:wght@400;600;700;800&display=swap');
      `}</style>

      {/* header */}
      <header style={{ background: C.asphalt }} className="px-4 sm:px-8 py-4">
        <div className="flex items-center justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: C.amber }}>
              <Truck size={20} color={C.asphalt} />
            </div>
            <span style={{ ...display, color: "#fff" }} className="text-lg font-bold">وصّالة</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            {driver && (
              <span className="hidden sm:flex items-center gap-1 text-xs px-2 py-1 rounded-md" style={{ color: C.amber, border: `1px solid ${C.amber}` }}>
                <User size={13} /> {driver.name}
              </span>
            )}
            {isAdmin && (
              <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-md" style={{ color: "#fff", background: C.rust }}>
                <ShieldCheck size={13} /> وضع الإدارة
              </span>
            )}
          </div>
        </div>
        <nav className="max-w-5xl mx-auto flex gap-1 mt-4 overflow-x-auto text-sm">
          {[
            ["loads", "الحمولات المتاحة"],
            ["driver", driver ? "حسابي" : "تسجيل السائقين"],
            ...(driver ? [["bookings", "حجوزاتي"]] : []),
            ["admin", "لوحة التحكم"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => { if (key === "admin" && !isAdmin) { setShowAdminGate(true); return; } setTab(key); }}
              className="px-3 py-2 rounded-t-lg whitespace-nowrap font-bold"
              style={{
                color: tab === key ? C.asphalt : "#C9C4B8",
                background: tab === key ? C.concrete : "transparent",
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {/* toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg shadow-lg text-sm font-bold" style={{ background: C.asphalt, color: C.amber }}>
          {toast}
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-6">
        {loading ? (
          <div className="text-center py-20" style={{ color: C.inkSoft }}>جارٍ تحميل البيانات...</div>
        ) : tab === "loads" ? (
          <LoadsTab loads={loads} driver={driver} onBook={setBookingLoad} setTab={setTab} />
        ) : tab === "driver" ? (
          <DriverTab driver={driver} onRegister={handleRegister} onLogin={handleLogin} onLogout={() => setDriver(null)} />
        ) : tab === "bookings" ? (
          <BookingsTab bookings={myBookings} loads={loads} />
        ) : tab === "admin" ? (
          <AdminTab loads={loads} bookings={bookings} onAdd={addLoad} onReset={resetDemo} />
        ) : null}
      </main>

      {bookingLoad && driver && (
        <BookingModal
          load={bookingLoad}
          driver={driver}
          busy={bookingBusy}
          onClose={() => setBookingLoad(null)}
          onConfirm={confirmBooking}
        />
      )}

      {showAdminGate && (
        <AdminGate
          onClose={() => setShowAdminGate(false)}
          onSubmit={(pw) => {
            if (pw === ADMIN_PASSWORD) { setIsAdmin(true); setTab("admin"); setShowAdminGate(false); }
            else showToast("كلمة السر غير صحيحة");
          }}
        />
      )}
    </div>
  );
}

function AdminGate({ onClose, onSubmit }) {
  const [pw, setPw] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(20,18,14,0.55)" }}>
      <div className="w-full max-w-xs rounded-2xl p-5" style={{ background: C.paper, ...body }}>
        <div className="flex justify-between items-center mb-3">
          <span style={{ ...display, color: C.ink }} className="font-bold">دخول لوحة التحكم</span>
          <button onClick={onClose}><X size={18} color={C.inkSoft} /></button>
        </div>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="كلمة السر"
          className="w-full mb-1 px-3 py-2 rounded-lg border outline-none"
          style={{ borderColor: C.line }}
        />
        <p className="text-xs mb-3" style={{ color: C.inkSoft }}>كلمة السر التجريبية: admin123</p>
        <button onClick={() => onSubmit(pw)} className="w-full py-2 rounded-lg font-bold" style={{ background: C.asphalt, color: C.amber }}>
          دخول
        </button>
      </div>
    </div>
  );
}

function LoadsTab({ loads, driver, onBook, setTab }) {
  return (
    <div>
      <div className="rounded-2xl p-6 mb-6" style={{ background: C.asphalt }}>
        <h1 style={{ ...display, color: "#fff" }} className="text-2xl sm:text-3xl font-extrabold mb-1">شايل حمولة ولا سايق؟</h1>
        <p style={{ color: "#C9C4B8" }} className="text-sm">اعرض حمولتك بسعرك، والسائقين يحجزوها بعربون يضمن الاتفاق للطرفين.</p>
        {!driver && (
          <button onClick={() => setTab("driver")} className="mt-4 px-4 py-2 rounded-lg font-bold text-sm" style={{ background: C.amber, color: C.asphalt }}>
            سجّل كسائق وابدأ الحجز
          </button>
        )}
      </div>
      {loads.length === 0 ? (
        <p style={{ color: C.inkSoft }}>لا توجد حمولات معروضة حاليًا.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {loads.map((l) => (
            <LoadCard key={l.id} load={l} canBook={!!driver} onBook={(ld) => (driver ? onBook(ld) : setTab("driver"))} />
          ))}
        </div>
      )}
    </div>
  );
}

function DriverTab({ driver, onRegister, onLogin, onLogout }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", phone: "", vehicle: TRUCK_TYPES[0], city: "" });
  const [loginPhone, setLoginPhone] = useState("");

  if (driver) {
    return (
      <div className="max-w-md mx-auto rounded-2xl p-6" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: C.amber }}>
            <User size={22} color={C.asphalt} />
          </div>
          <div>
            <div style={{ ...display, color: C.ink }} className="font-bold text-lg">{driver.name}</div>
            <div style={{ color: C.inkSoft }} className="text-sm">{driver.vehicle} · {driver.city}</div>
          </div>
        </div>
        <div className="text-sm mb-4 flex items-center gap-2" style={{ color: C.inkSoft }}><Phone size={14} /> {driver.phone}</div>
        <button onClick={onLogout} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-lg" style={{ background: C.concrete, color: C.rust }}>
          <LogOut size={15} /> تسجيل الخروج
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto rounded-2xl p-6" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
      <div className="flex gap-2 mb-5">
        {[["login", "تسجيل الدخول"], ["register", "حساب جديد"]].map(([k, l]) => (
          <button key={k} onClick={() => setMode(k)} className="flex-1 py-2 rounded-lg text-sm font-bold"
            style={{ background: mode === k ? C.asphalt : C.concrete, color: mode === k ? C.amber : C.inkSoft }}>
            {l}
          </button>
        ))}
      </div>

      {mode === "login" ? (
        <div className="space-y-3">
          <input placeholder="رقم الهاتف" value={loginPhone} onChange={(e) => setLoginPhone(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border outline-none" style={{ borderColor: C.line }} />
          <button onClick={() => onLogin(loginPhone)} className="w-full py-2.5 rounded-lg font-bold" style={{ background: C.asphalt, color: C.amber }}>
            دخول
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <input placeholder="الاسم بالكامل" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border outline-none" style={{ borderColor: C.line }} />
          <input placeholder="رقم الهاتف" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border outline-none" style={{ borderColor: C.line }} />
          <input placeholder="المدينة" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border outline-none" style={{ borderColor: C.line }} />
          <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border outline-none" style={{ borderColor: C.line }}>
            {TRUCK_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <button
            onClick={() => form.name && form.phone && form.city ? onRegister(form) : null}
            className="w-full py-2.5 rounded-lg font-bold" style={{ background: C.amber, color: C.asphalt }}>
            تسجيل الحساب
          </button>
        </div>
      )}
    </div>
  );
}

function BookingsTab({ bookings, loads }) {
  if (bookings.length === 0) return <p style={{ color: C.inkSoft }}>لسه معملتش أي حجز.</p>;
  return (
    <div className="space-y-3">
      {bookings.map((b) => {
        const l = loads.find((x) => x.id === b.loadId);
        return (
          <div key={b.id} className="rounded-xl p-4 flex items-center justify-between" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
            <div>
              <div style={{ ...display, color: C.ink }} className="font-bold">{l ? `${l.from} → ${l.to}` : "حمولة محذوفة"}</div>
              <div className="text-xs" style={{ color: C.inkSoft }}>عربون مدفوع: {b.deposit.toLocaleString()} ج.م · {b.date}</div>
            </div>
            <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md" style={{ color: C.teal, border: `1px solid ${C.teal}` }}>
              <CheckCircle2 size={13} /> {b.status}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function AdminTab({ loads, bookings, onAdd, onReset }) {
  const [form, setForm] = useState({ from: "", to: "", distance: "", cargo: "", weight: "", price: "", deposit: "" });
  const valid = form.from && form.to && form.price && form.deposit;

  const submit = () => {
    onAdd({
      from: form.from, to: form.to,
      distance: Number(form.distance) || 0,
      cargo: form.cargo || "بضائع عامة",
      weight: Number(form.weight) || 0,
      price: Number(form.price), deposit: Number(form.deposit),
    });
    setForm({ from: "", to: "", distance: "", cargo: "", weight: "", price: "", deposit: "" });
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl p-5" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ ...display, color: C.ink }} className="font-bold flex items-center gap-2"><Plus size={18} /> إضافة حمولة جديدة</h2>
          <button onClick={onReset} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg" style={{ color: C.rust, border: `1px solid ${C.rust}` }}>
            <RefreshCw size={12} /> إعادة تعيين البيانات
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input placeholder="من (مدينة الانطلاق)" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} className="px-3 py-2 rounded-lg border" style={{ borderColor: C.line }} />
          <input placeholder="إلى (مدينة الوصول)" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} className="px-3 py-2 rounded-lg border" style={{ borderColor: C.line }} />
          <input placeholder="المسافة (كم)" value={form.distance} onChange={(e) => setForm({ ...form, distance: e.target.value })} className="px-3 py-2 rounded-lg border" style={{ borderColor: C.line }} />
          <input placeholder="نوع البضاعة" value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} className="px-3 py-2 rounded-lg border" style={{ borderColor: C.line }} />
          <input placeholder="الوزن (طن)" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="px-3 py-2 rounded-lg border" style={{ borderColor: C.line }} />
          <input placeholder="السعر المعروض (ج.م)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="px-3 py-2 rounded-lg border" style={{ borderColor: C.line }} />
          <input placeholder="مبلغ العربون (ج.م)" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} className="px-3 py-2 rounded-lg border sm:col-span-2" style={{ borderColor: C.line }} />
        </div>
        <button disabled={!valid} onClick={submit} className="mt-4 w-full sm:w-auto px-6 py-2.5 rounded-lg font-bold"
          style={{ background: valid ? C.asphalt : "#E4DFD4", color: valid ? C.amber : C.inkSoft }}>
          حفظ الحمولة
        </button>
      </div>

      <div>
        <h2 style={{ ...display, color: C.ink }} className="font-bold mb-3">كل الحمولات ({loads.length})</h2>
        <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${C.line}` }}>
          <table className="w-full text-sm" style={{ background: C.paper }}>
            <thead><tr style={{ background: C.concrete, color: C.inkSoft }}>
              <th className="p-2 text-right">الرحلة</th><th className="p-2">السعر</th><th className="p-2">العربون</th><th className="p-2">الحالة</th>
            </tr></thead>
            <tbody>
              {loads.map((l) => (
                <tr key={l.id} style={{ borderTop: `1px solid ${C.line}` }}>
                  <td className="p-2">{l.from} → {l.to}</td>
                  <td className="p-2 text-center">{l.price.toLocaleString()}</td>
                  <td className="p-2 text-center">{l.deposit.toLocaleString()}</td>
                  <td className="p-2 text-center" style={{ color: statusStyle(l.status).fg, fontWeight: 700 }}>{l.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 style={{ ...display, color: C.ink }} className="font-bold mb-3">الحجوزات والعربونات ({bookings.length})</h2>
        {bookings.length === 0 ? <p style={{ color: C.inkSoft }} className="text-sm">لا توجد حجوزات بعد.</p> : (
          <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${C.line}` }}>
            <table className="w-full text-sm" style={{ background: C.paper }}>
              <thead><tr style={{ background: C.concrete, color: C.inkSoft }}>
                <th className="p-2 text-right">السائق</th><th className="p-2">الهاتف</th><th className="p-2">العربون</th><th className="p-2">الحالة</th>
              </tr></thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} style={{ borderTop: `1px solid ${C.line}` }}>
                    <td className="p-2">{b.driverName}</td>
                    <td className="p-2 text-center">{b.driverPhone}</td>
                    <td className="p-2 text-center">{b.deposit.toLocaleString()} ج.م</td>
                    <td className="p-2 text-center" style={{ color: C.teal, fontWeight: 700 }}>{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
