import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { FaFileAlt, FaUtensils, FaCar, FaMapMarkedAlt, FaStar } from "react-icons/fa"

// Utilities
const uid = () => Math.random().toString(36).slice(2, 9);
const LS_KEY = "collegeBuddyData_v1";

const defaultState = {
  pastPapers: [],
  messFeedbacks: [],
  autoRides: [],
  courseFeedbacks: []
};

function useLocalStore() {
  const [state, setState] = useState(() => {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : defaultState;
  });

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }, [state]);

  return [state, setState];
}

// Banner Component
function Banner({ title, subtitle, imageUrl }) {
  return (
    <div
      className="relative w-full h-48 rounded-xl mb-6 overflow-hidden"
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center text-center text-white p-4">
        <h2 className="text-3xl font-bold">{title}</h2>
        {subtitle && <p className="mt-2 text-lg">{subtitle}</p>}
      </div>
    </div>
  );
}

// Navbar
function Nav() {
  return (
    <nav className="bg-slate-800 text-white p-4 flex flex-wrap gap-4 items-center sticky top-0 z-50">
      <h1 className="text-xl font-bold">CollegeBuddy</h1>
      <Link to="/" className="hover:text-yellow-300">Home</Link>
      <Link to="/pastpapers" className="hover:text-yellow-300">Past Papers</Link>
      <Link to="/mess" className="hover:text-yellow-300">Mess Feedback</Link>
      <Link to="/autorickshaw" className="hover:text-yellow-300">Auto Booking</Link>
      <Link to="/map" className="hover:text-yellow-300">ISM Map</Link>
      <Link to="/course-feedback" className="hover:text-yellow-300">Course Feedback</Link>
    </nav>
  );
}

// Container
function Container({ children }) {
  return <div className="p-6 max-w-5xl mx-auto">{children}</div>;
}

// Card
function Card({ children }) {
  return (
    <div className="bg-gray-800 text-white p-5 rounded-xl shadow-md hover:shadow-2xl hover:scale-105 transition-transform duration-300">
      {children}
    </div>
  );
}

// Home Component
function Home() {
  const features = [
    { title: "Past Papers", icon: <FaFileAlt size={24} />, link: "/pastpapers", desc: "Upload and access previous exam papers." },
    { title: "Mess Feedback", icon: <FaUtensils size={24} />, link: "/mess", desc: "Rate and view feedback for mess food." },
    { title: "Auto Booking", icon: <FaCar size={24} />, link: "/autorickshaw", desc: "Book autorickshaws across campus." },
    { title: "Campus Map", icon: <FaMapMarkedAlt size={24} />, link: "/map", desc: "View interactive map of ISM campus." },
    { title: "Course Feedback", icon: <FaStar size={24} />, link: "/course-feedback", desc: "Give and see feedback for courses." },
  ];

  return (
    <Container>
      <Banner
        title="Welcome to CollegeBuddy"
        subtitle="Your all-in-one college companion!"
        imageUrl="/images/home-banner.jpg"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((f, idx) => (
          <Link to={f.link} key={idx} className="transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gray-800 text-white p-6 rounded-xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-4 text-center">
              <div className="text-blue-400">{f.icon}</div>
              <h3 className="text-xl font-semibold">{f.title}</h3>
              <p className="text-gray-400">{f.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}

// Past Papers Component
function PastPapers({ state, setState }) {
  const fileRef = useRef();
  const [meta, setMeta] = useState({ course: "", year: new Date().getFullYear() });

  function upload(e) {
    e.preventDefault();
    const file = fileRef.current.files[0];
    if (!file) return alert("Choose a file to upload");
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result;
      const newPaper = { id: uid(), filename: file.name, course: meta.course || "Unknown", year: meta.year, uploadedAt: new Date().toISOString(), content };
      setState(prev => ({ ...prev, pastPapers: [newPaper, ...prev.pastPapers] }));
      fileRef.current.value = null;
      setMeta({ course: "", year: new Date().getFullYear() });
    };
    reader.readAsDataURL(file);
  }

  function remove(id) {
    if (!confirm("Delete this paper?")) return;
    setState(prev => ({ ...prev, pastPapers: prev.pastPapers.filter(p => p.id !== id) }));
  }

  return (
    <Container>
      <Banner
        title="Past Papers"
        subtitle="Upload or download previous exam papers"
        imageUrl="/images/pastpapers-banner.jpg"
      />
      <form onSubmit={upload} className="space-y-3">
        <input ref={fileRef} type="file" className="w-full p-2 rounded border" />
        <input placeholder="Course (e.g., EC101)" value={meta.course} onChange={e => setMeta(m => ({ ...m, course: e.target.value }))} className="w-full p-2 rounded border" />
        <input type="number" value={meta.year} onChange={e => setMeta(m => ({ ...m, year: +e.target.value }))} className="w-full p-2 rounded border" />
        <button className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition-colors">Upload</button>
      </form>

      <hr className="my-6 border-gray-600" />
      <h3 className="text-xl font-semibold mb-3">Available Past Papers</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.pastPapers.length === 0 && <p>No past papers yet — upload one!</p>}
        {state.pastPapers.map(p => (
          <Card key={p.id}>
            <div className="flex items-center gap-2 font-semibold text-lg"><FaFileAlt /> {p.filename}</div>
            <div className="text-sm text-gray-400">{p.course} • {p.year} • {new Date(p.uploadedAt).toLocaleString()}</div>
            <div className="flex gap-2 mt-2">
              <a href={p.content} download={p.filename} className="underline flex items-center gap-1"><FaFileAlt /> Download</a>
              <button className="text-red-500 flex items-center gap-1" onClick={() => remove(p.id)}>Delete</button>
            </div>
          </Card>
        ))}
      </div>
    </Container>
  );
}

// Mess Feedback Component
function MessFeedback({ state, setState }) {
  const [form, setForm] = useState({ rating: 5, comment: "" });
  function submit(e) {
    e.preventDefault();
    const item = { id: uid(), rating: +form.rating, comment: form.comment, at: new Date().toISOString() };
    setState(prev => ({ ...prev, messFeedbacks: [item, ...prev.messFeedbacks] }));
    setForm({ rating: 5, comment: "" });
  }
  const avg = state.messFeedbacks.length ? (state.messFeedbacks.reduce((s, f) => s + f.rating, 0) / state.messFeedbacks.length).toFixed(2) : "—";

  return (
    <Container>
      <Banner
        title="Mess Feedback"
        subtitle="Rate and review the mess food"
        imageUrl="/images/mess-banner.jpg"
      />
      <p className="text-sm mb-4">Average rating: <strong>{avg}</strong></p>
      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          Rating (1-5)
          <input type="range" min="1" max="5" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} className="w-full mt-1" /> 
          <span className="ml-2">{form.rating}</span>
        </label>
        <textarea placeholder="Comment (optional)" value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} className="w-full p-2 rounded border" />
        <button className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition-colors">Submit Feedback</button>
      </form>

      <hr className="my-6 border-gray-600" />
      <h3 className="text-xl font-semibold mb-3">Recent Reviews</h3>
      <div className="space-y-3">
        {state.messFeedbacks.length === 0 && <p>No reviews yet.</p>}
        {state.messFeedbacks.map(r => (
          <Card key={r.id}>
            <div className="flex items-center gap-2 font-semibold"><FaUtensils /> Rating: {r.rating}/5</div>
            <div className="text-sm text-gray-400">{new Date(r.at).toLocaleString()}</div>
            {r.comment && <div className="mt-1">{r.comment}</div>}
            <div className="mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                r.rating >= 4 ? "bg-green-600" : r.rating >= 2 ? "bg-yellow-600" : "bg-red-600"
              }`}>Rating Badge</span>
            </div>
          </Card>
        ))}
      </div>
    </Container>
  );
}

// Autorickshaw Component
function Autorickshaw({ state, setState }) {
  const [form, setForm] = useState({ from: "Hostel Gate", to: "Main Gate", time: "" });
  function book(e) {
    e.preventDefault();
    const ride = { id: uid(), ...form, status: "Pending", createdAt: new Date().toISOString() };
    setState(prev => ({ ...prev, autoRides: [ride, ...prev.autoRides] }));
    setForm({ from: "Hostel Gate", to: "Main Gate", time: "" });
  }
  function cancel(id) {
    setState(prev => ({ ...prev, autoRides: prev.autoRides.map(r => r.id === id ? { ...r, status: "Cancelled" } : r) }));
  }

  return (
    <Container>
      <Banner
        title="Autorickshaw Booking"
        subtitle="Book rides across campus"
        imageUrl="/images/autorickshaw-banner.jpg"
      />
      <form onSubmit={book} className="space-y-3">
        <input className="w-full p-2 rounded border" value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} />
        <input className="w-full p-2 rounded border" value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} />
        <input type="datetime-local" className="w-full p-2 rounded border" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
        <button className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition-colors">Book</button>
      </form>

      <hr className="my-6 border-gray-600" />
      <h3 className="text-xl font-semibold mb-3">Your Bookings</h3>
      <div className="space-y-3">
        {state.autoRides.length === 0 && <p>No bookings yet.</p>}
        {state.autoRides.map(r => (
          <Card key={r.id}>
            <div className="flex items-center gap-2 font-semibold"><FaCar /> {r.from} → {r.to}</div>
            <div className="text-sm text-gray-400">When: {r.time || "ASAP"} • Status: 
              <span className={`ml-1 px-2 py-1 rounded-full text-xs font-semibold ${
                r.status === "Pending" ? "bg-yellow-600" : r.status === "Cancelled" ? "bg-red-600" : "bg-green-600"
              }`}>{r.status}</span>
            </div>
            {r.status !== "Cancelled" && <button className="text-red-500 mt-2 flex items-center gap-1" onClick={() => cancel(r.id)}>Cancel</button>}
          </Card>
        ))}
      </div>
    </Container>
  );
}



function MapView() {
  const [selected, setSelected] = useState(null);

  // ISM Places with images
  const places = [
    { name: "Heritage Building", img: "/images/heritage.jpg" },
    { name: "NAC", img: "/images/nac.webp" },
    { name: "Lecture Hall", img: "/images/lecturehall.jpg" },
    { name: "Rosaline Hostel", img: "/images/rosaline.jpg" },
    { name: "Aquamarine Hostel", img: "/images/aquamarine.jpg" },
    { name: "Library", img: "/images/library.jpg" },
    { name: "OAT", img: "/images/oat.jpg" },
    { name: "Jasper Hostel", img: "/images/jasper.jpg" },
    { name: "Main Canteen", img: "/images/canteen.jpg" },
    { name: "Penman Auditorium", img: "/images/penman.jpg" },
    { name: "GJLT", img: "/images/gjlt.jpg" },
  ];

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* Banner */}
      <div
        className="relative w-full h-48 rounded-xl mb-6 overflow-hidden"
        style={{
          backgroundImage: `url("/images/map-banner.jpg")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center text-center text-white p-4">
          <h2 className="text-3xl font-bold">Campus Map</h2>
          <p className="mt-2 text-lg">Click a place to view its photo</p>
        </div>
      </div>

      {/* Vertical list of places */}
      <div className="flex flex-col gap-4">
        {places.map((p) => (
          <button
            key={p.name}
            className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-left"
            onClick={() => setSelected(p)}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Lightbox for selected place */}
      {selected && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setSelected(null)}
        >
          <div className="relative max-w-4xl w-full">
            <img
              src={selected.img}
              alt={selected.name}
              className="w-full max-h-[80vh] object-contain rounded-lg"
            />
            <p className="text-center text-white mt-3 text-xl font-semibold">
              {selected.name}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}


// Course Feedback Component
function CourseFeedback({ state, setState }) {
  const [form, setForm] = useState({ course: "", rating: 5, comment: "" });
  function submit(e) {
    e.preventDefault();
    const item = { id: uid(), ...form, at: new Date().toISOString() };
    setState(prev => ({ ...prev, courseFeedbacks: [item, ...prev.courseFeedbacks] }));
    setForm({ course: "", rating: 5, comment: "" });
  }

  return (
    <Container>
      <Banner
        title="Course Feedback"
        subtitle="Rate and review your courses"
        imageUrl="/images/course-feedback-banner.jpg"
      />
      <form onSubmit={submit} className="space-y-3">
        <input placeholder="Course code" value={form.course} onChange={e => setForm(f => ({ ...f, course: e.target.value }))} className="w-full p-2 rounded border" />
        <label className="block">
          Rating
          <input type="range" min="1" max="5" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} className="w-full mt-1" /> 
          <span className="ml-2">{form.rating}</span>
        </label>
        <textarea placeholder="Comment (optional)" value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} className="w-full p-2 rounded border" />
        <button className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition-colors">Submit Feedback</button>
      </form>

      <hr className="my-6 border-gray-600" />
      <h3 className="text-xl font-semibold mb-3">All Feedbacks</h3>
      <div className="space-y-3">
        {state.courseFeedbacks.length === 0 && <p>No feedback yet.</p>}
        {state.courseFeedbacks.map(f => (
          <Card key={f.id}>
            <div className="flex items-center gap-2 font-semibold"><FaStar /> {f.course}</div>
            <div className="text-sm text-gray-400">Rating: <span className="ml-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-600">{f.rating}/5</span> • {new Date(f.at).toLocaleString()}</div>
            {f.comment && <div className="mt-1">{f.comment}</div>}
          </Card>
        ))}
      </div>
    </Container>
  );
}

// Main App
export default function App() {
  const [state, setState] = useLocalStore();

  return (
    <Router>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pastpapers" element={<PastPapers state={state} setState={setState} />} />
        <Route path="/mess" element={<MessFeedback state={state} setState={setState} />} />
        <Route path="/autorickshaw" element={<Autorickshaw state={state} setState={setState} />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/course-feedback" element={<CourseFeedback state={state} setState={setState} />} />
      </Routes>
    </Router>
  );
}
