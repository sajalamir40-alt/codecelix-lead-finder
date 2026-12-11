 "use client";
import { useState, useEffect, useMemo } from "react";
const COUNTRIES: any = {
  "Pakistan": ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Hyderabad", "Faisalabad", "Multan", "Peshawar"],
  "India": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Pune"],
  "USA": ["New York", "Los Angeles", "Chicago", "Houston", "Miami", "Dallas"],
  "UK": ["London", "Manchester", "Birmingham", "Leeds", "Glasgow"],
  "UAE": ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"],
  "Canada": ["Toronto", "Vancouver", "Montreal", "Calgary"],
  "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth"],
};

const NICHES = ["Dental Clinic", "Marketing Agency", "Restaurant", "Gym & Fitness", "Beauty Salon", "Real Estate", "IT Company", "Law Firm", "Hotel", "Pharmacy"];




export default function Dashboard() {
  const [theme, setTheme] = useState("purple");
  const [dark, setDark] = useState(false);
const pageBg = dark ? "bg-[#0F1115] text-white" : theme === "blue" ? "bg-red-100 text-slate-800" : theme === "purple" ? "bg-red-100 text-slate-800" : "bg-red-100 text-slate-800";
const cardBg = dark ? "bg-[#17191F] border-slate-800 text-white" : theme === "red" ? "bg-red-50 border-red-100" : theme === "purple" ? "bg-red-50 border-red-100" : "bg-emerald-50 border-emerald-100";
const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [country, setCountry] = useState("Pakistan");
  const [city, setCity] = useState("Karachi");
  const [niche, setNiche] = useState("Dental Clinic");
  const [searchText, setSearchText] = useState("");
const [leads, setLeads] = useState([]);
 const [loading, setLoading] = useState(false);

  const colors: any = {
   red: "bg-red-600 hover:bg-red-700"
  
  };
  const accent: any = { red: "text-red-600 bg-red-50" };

  const filtered = useMemo(() => leads.filter((l: any) => ((l.business || l.name || "") + " " + (l.person || l.name || "") + " " + (l.city || l.address?.city || "")).toLowerCase().includes(searchText.toLowerCase())), [leads, searchText]);



const handleSearch = async () => {
  setLoading(true);
  try {
    const res = await fetch(`/api/leads?query=${niche} in ${city}`);
    const data = await res.json();
    setLeads(data.leads || []);
  } catch (e) {
    console.log(e);
  }
  setLoading(false);
};

  return (
   <div className={`min-h-screen flex font-sans ${pageBg}`}>
      {/* SIDEBAR */}
      <div className="w-[250px] shrink-0 bg-black border-r border-black p-5 hidden lg:flex flex-col sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-8">
          <div className={`w-10 h-10 ${colors[theme]} rounded-xl flex items-center justify-center text-white font-black text-xl`}>L</div>
       <div><p className="font-bold text-[17px] leading-none text-white">LeadFlow <span className="text-red-500">360</span></p><div className="text-[12px] text-white mt-1">Business Growth Suite</div></div>
        </div>
        <p className="text-[11px] font-bold tracking-wider text-white mb-3">MAIN MENU</p>
        <div className="space-y-1 text-[14px] text white">
<p onClick={() => setActiveMenu("Dashboard")} className={`px-3 py-2.5 rounded-xl cursor-pointer font-semibold ${activeMenu==="Dashboard" ? accent[theme] : "text-slate-600 hover:bg-slate-50"}`}> Dashboard</p>
<p onClick={() => setActiveMenu("Lead Scoring")} className={`px-3 py-2.5 rounded-xl cursor-pointer ${activeMenu==="Lead Scoring" ? accent[theme] : "text-slate-600 hover:bg-slate-50"}`}> Lead Scoring</p>
<p onClick={() => setActiveMenu("Lead Management")} className={`px-3 py-2.5 rounded-xl cursor-pointer ${activeMenu==="Lead Management" ? accent[theme] : "text-slate-600 hover:bg-slate-50"}`}> Lead Management</p>
<p onClick={() => setActiveMenu("WhatsApp Campaign")} className={`px-3 py-2.5 rounded-xl cursor-pointer ${activeMenu==="WhatsApp Campaign" ? accent[theme] : "text-slate-600 hover:bg-slate-50"}`}> WhatsApp Campaign</p>
<p onClick={() => setActiveMenu("Follow-ups")} className={`px-3 py-2.5 rounded-xl cursor-pointer ${activeMenu==="Follow-ups" ? accent[theme] : "text-slate-600 hover:bg-slate-50"}`}> Follow-ups</p>
        <div onClick={() => setActiveMenu("Analytics")} className={`px-3 py-2.5 rounded-xl cursor-pointer font-semibold ${activeMenu==="Analytics" ? "bg-red-100 text-violet-700" : ""}`}> Analytics</div> 
        </div>
        <p className="text-[11px] font-bold tracking-wider text-white mt-7 mb-3">SYSTEM</p>
        <div className="space-y-1 text-[14px] text-white">
      <div onClick={() => setActiveMenu("Settings")} className={`px-3 py-2.5 rounded-xl cursor-pointer font-semibold ${activeMenu==="Settings" ? "bg-red-100 text-violet-700" : ""}`}> Settings</div>
          <div onClick={() => setActiveMenu("Profile")} className={`px-3 py-2.5 rounded-xl cursor-pointer font-semibold ${activeMenu==="Profile" ? "bg-red-100 text-violet-700" : ""}`}> Profile</div>
        </div>
     
        <div className="flex items-center gap-3 mt-5">
          <div className="w-10 h-10 bg-red-600 text-white-700 rounded-full flex items-center justify-center font-bold">S</div>
          <div><p className="text-[14px] font-bold leading-none">Sajal</p><p className="text-[12px] text-white mt-1">Admin • LeadFlow</p></div>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 min-w-0 flex flex-col gap-4 p-4 sm:p-6 lg:p-7 overflow-auto bg-black">
      {activeMenu === "Lead Scoring" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <h1 className="text-2xl font-bold">Lead Scoring</h1>
    <p className="text-black mt-1">80+ = Hot, 50-79 = Warm, 50 se neeche = Cold</p>
    <div className="mt-5 flex flex-col gap-3">
      {leads.map((lead: any) => (
        <div key={lead.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/5">
          <div>
            <p className="font-semibold">{lead.name}</p>
            <p className="text-[12px] text-black">{lead.business} • {lead.phone}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold">{lead.score}</span>
            <span className="px-3 py-1 rounded-full text-[12px] font-normal bg-red-100 text-red-600">
              {lead.score >= 80 ? 'HOT' : lead.score >= 50 ? 'WARM' : 'COLD'}
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

{activeMenu === "Lead Management" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold">Lead Management</h1>
        <p className="text-slate-500 mt-1">Total {leads.length} leads • manage from here</p>
      </div>
      <button className="bg-red-600 text-white px-4 py-2 rounded-xl font-semibold">+ Add Lead</button>
    </div>
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-left text-[14px]">
        <thead>
          <tr className="text-slate-500 border-b">
            <th className="py-3">Name</th>
            <th className="py-3">Business</th>
            <th className="py-3">Phone</th>
            <th className="py-3">Score</th>
            <th className="py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead: any) => (
            <tr key={lead.id} className="border-b">
              <td className="py-3 font-semibold">{lead.name}</td>
              <td className="py-3 text-slate-500">{lead.business}</td>
              <td className="py-3">{lead.phone}</td>
              <td className="py-3 font-normal">{lead.score}</td>
              <td className="py-3">
                <span className={`px-3 py-1 rounded-full text-[12px] font-normal ${lead.score >= 80 ? 'bg-red-100 text-red-600' : lead.score >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-200 text-slate-600'}`}>
                  {lead.score >= 80 ? 'HOT' : lead.score >= 50 ? 'WARM' : 'COLD'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}
{activeMenu === "WhatsApp Campaign" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <h1 className="text-2xl font-bold">WhatsApp Campaign</h1>
    <p className="text-slate-500 mt-1">wrte msg send to all leaders</p>

    <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
      <div>
        <label className="text-[13px] font-semibold">Message Template</label>
        <textarea 
          defaultValue="Assalam-o-Alaikum {name}! Hum LeadFlow se baat kar rahe hain. Aapke business {business} ke liye ek special offer hai. Reply karein for details."
          className="w-full mt-2 p-3 rounded-xl border border-slate-200 dark:bg-white/5 dark:border-white/10 h-[140px] text-[14px]"
        />
        <button className="mt-3 w-full bg-red-600 text-white py-3 rounded-xl font-bold">Send to All {leads.length} Leads via WhatsApp</button>
        <p className="text-[12px] text-slate-400 mt-2 text-center">whattsapp open</p>
      </div>

      <div>
        <label className="text-[13px] font-semibold">Select Leads ({leads.length})</label>
        <div className="mt-2 flex flex-col gap-2 max-h-[220px] overflow-y-auto">
        {leads.map((lead: any, index: number) => (
  <label
    key={lead.id ?? `${lead.email}-${index}`}
    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/5 cursor-pointer"
  >
    <span className="flex items-center gap-3">
      <input type="checkbox" defaultChecked className="w-4 h-4" />
      <span>
        {/* Keep your existing lead details here */}
      </span>
    </span>
  </label>
))}
         
        </div>
      </div>
    </div>
  </div>
)}
{activeMenu === "Follow-ups" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold">Follow-ups</h1>
        <p className="text-slate-500 mt-1">Jin leads ko dobara call / message karna hai</p>
      </div>
      <button className="bg-red-600 text-white px-4 py-2 rounded-xl font-semibold">+ Add Follow-up</button>
    </div>

    <div className="mt-5 flex flex-col gap-3">
      {leads.slice(0, 5).map((lead: any, i: number) => (
        <div key={lead.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 text-blue-600 flex items-center justify-center font-bold">{(lead.name || "?")[0]}</div>
            <div>
              <p className="font-semibold text-[15px]">{lead.name || "No Name"} - {lead.business || ""}</p>
              <p className="text-[13px] text-slate-500">{i === 0 ? 'Today, 11:00 AM - Call karni hai' : i === 1 ? 'Today, 2:00 PM - WhatsApp karna hai' : 'Tomorrow - Follow-up call'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 rounded-lg bg-green-500 text-white text-[13px] font-semibold">Done</button>
            <button className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-white/10 text-[13px] font-semibold">Reschedule</button>
          </div>
        </div>
      ))}
    </div>
  </div>
)}
{activeMenu === "Analytics" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <div>
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-slate-500 mt-1">Tumhare business ki performance</p>
    </div>
    <div className="grid grid-cols-3 gap-4 mt-6">
      <div className="p-5 rounded-2xl bg-red-50 text-center">
        <p className="text-3xl font-normal text-red-600">{leads.length}</p>
        <p className="text-sm text-slate-500 mt-1">Total Leads</p>
      </div>
      <div className="p-5 rounded-2xl bg-red-50 text-center">
        <p className="text-3xl font-normal text-red-600">{leads.filter((l: any) => l.status === 'New').length}</p>
        <p className="text-sm font-normal text-black mt-1">New Leads</p>
      </div>
      <div className="p-5 rounded-2xl bg-red-50 text-center">
        <p className="text-3xl font-bold text-red-600">{leads.filter((l: any) => l.status === 'Converted' || l.status === 'Won').length}</p>
        <p className="text-sm text-slate-500 mt-1">Converted</p>
      </div>
    </div>
    <div className="mt-6 p-5 rounded-2xl bg-slate-50 dark:bg-white/5">
      <h3 className="font-bold">Recent Activity</h3>
      <p className="text-sm text-slate-500 mt-2">Aaj {leads.length} leads active hain. Follow-ups se conversion badhao!</p>
    </div>
  </div>
)}
{activeMenu === "Settings" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <h1 className="text-2xl font-bold">Settings</h1>
    <p className="text-slate-500 mt-1">Apni app ki settings yahan se badlo</p>
    <div className="mt-6 space-y-4">
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 flex justify-between items-center">
        <div><p className="font-semibold">Dark Mode</p><p className="text-sm text-slate-500">App ko dark me karo</p></div>
        <button onClick={() => setDark(!dark)} className="px-4 py-2 rounded-full bg-red-600 text-white text-sm">{dark ? "On" : "Off"}</button>
      </div>
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5">
        <p className="font-semibold">Business Name</p>
        <p className="text-sm text-slate-500 mt-1">LeadFlow - Pakistan</p>
      </div>
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5">
        <p className="font-semibold">Notifications</p>
        <p className="text-sm text-slate-500 mt-1">New leads pe notification milegi</p>
      </div>f
    </div>
  </div>
)}
{activeMenu === "Profile" && (
  <div className={`${cardBg} p-6 rounded-2xl`}>
    <h1 className="text-2xl font-bold">Profile</h1>
    <p className="text-slate-500 mt-1">Tumhari profile details</p>
    <div className="flex items-center gap-4 mt-6">
      <div className="w-20 h-20 rounded-full bg-red-600 text-white flex items-center justify-center text-3xl font-bold">S</div>
      <div>
        <p className="text-xl font-bold">Sajal</p>
        <p className="text-slate-500">Admin • LeadFlow</p>
        <p className="text-sm text-slate-500">sarah@leadflow.com</p>
      </div>
    </div>
    <div className="mt-6 grid grid-cols-2 gap-4">
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5"><p className="text-sm text-slate-500">Total Leads</p><p className="text-xl font-bold">{leads.length}</p></div>
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5"><p className="text-sm text-slate-500">Plan</p><p className="text-xl font-bold">Pro Plan</p></div>
    </div>
  </div>
)}
{activeMenu === "Dashboard" && (
<>
        {/* TOPBAR */}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2 bg-white border px-4 py-2.5 rounded-full text-[13px] font-medium shadow-sm"><span></span> {country} • {city} <span className="text-slate-300">|</span> <span className="text-green-600">● Live</span></div>
          <div className="flex items-center gap-2">
   
            <div className="w-9 h-9 bg-red-600 rounded-full flex items-center justify-center font-bold text-black">S</div>
          </div>
        </div>

        {/* WELCOME */}
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div><h1 className="text-[26px] font-bold tracking-tight">Welcome Back, sajal! </h1><p className="text-[13px] text-white mt-1"> • Here&apos;s what&apos;s happening with your leads today.</p></div>
          <div className="flex gap-2"><button className="bg-white border px-4 py-2.5 rounded-full shadow-sm text-[13px] font-medium">⬇ Import</button><button className="bg-white border px-4 py-2.5 rounded-full shadow-sm text-[13px] font-medium">⬆ Export CSV</button><button className={`text-white px-5 py-2.5 rounded-full shadow-sm text-[13px] font-semibold ${colors[theme]}`}>+ Add New Lead</button></div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Leads", val: leads.length, sub: "▲ 18% from last month", green: true },
            { label: "High Potential", val: Math.floor(leads.length / 5), sub: "Hot leads ready to close", green: false },
            { label: "With WhatsApp", val: leads.filter(l => l.hasWhatsapp).length, sub: "82% coverage", green: false },
            { label: "Today's Follow-ups", val: 8, sub: "3 overdue", green: false },
          ].map((s, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex justify-between"><p className="text-[13px] text-slate-500 font-medium">{s.label}</p><span className="text-slate-300">↗</span></div>
              <p className="text-[32px] font-bold mt-1 leading-none">{s.val}</p>
              <p className={`text-[12px] mt-2 ${s.green ? "text-emerald-600" : "text-slate-400"}`}>{s.sub}</p>
            </div>
          ))}
        </div>

        {/* FINDER */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between flex-wrap gap-2"><div><h2 className="font-bold text-[17px]"> Smart Lead Finder</h2><p className="text-[13px] text-slate-500">Find verified business leads from any country, city & industry.</p></div><span className="text-[12px] bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full h-fit font-medium">● 2,48,000+ Businesses Indexed</span></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-5">
            <div><label className="text-[12px] font-semibold text-slate-500">COUNTRY</label><select value={country} onChange={(e) => { setCountry(e.target.value); setCity(COUNTRIES[e.target.value][0]); }} className="w-full mt-1 border border-slate-200 p-3 rounded-xl text-[14px] bg-slate-50 outline-none">{Object.keys(COUNTRIES).map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="text-[12px] font-semibold text-slate-500">CITY</label><select value={city} onChange={(e) => setCity(e.target.value)} className="w-full mt-1 border border-slate-200 p-3 rounded-xl text-[14px] bg-slate-50 outline-none">{COUNTRIES[country].map((c: string) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="text-[12px] font-semibold text-slate-500">BUSINESS TYPE / NICHE</label><select value={niche} onChange={(e) => setNiche(e.target.value)} className="w-full mt-1 border border-slate-200 p-3 rounded-xl text-[14px] bg-slate-50 outline-none">{NICHES.map(n => <option key={n}>{n}</option>)}</select></div>
           <button onClick={handleSearch} className="w-full mt-1 border border-slate-200 p-3 rounded-xl text-[14px] bg-slate-50 outline-none text-left font-semibold text-black">Search Leads →</button>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-bold text-[17px]">Lead List</h2><p className="text-[13px] text-slate-500">Showing <b>{filtered.length} results</b> for {niche} in {city}, {country}</p></div><input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="🔍 Search business, person, city..." className="border border-slate-200 p-2.5 px-4 rounded-xl text-[13px] w-[280px] bg-slate-50 outline-none" /></div>
          <div className="overflow-x-auto mt-5">
            <table className="w-full text-[13px] text-left">
              <thead><tr className="text-slate-400 border-b border-slate-100"><th className="py-3 pr-3 font-semibold">BUSINESS</th><th className="py-3 pr-3 font-semibold">CONTACT PERSON</th><th className="py-3 pr-3 font-semibold">PHONE</th><th className="py-3 pr-3 font-semibold">LOCATION</th><th className="py-3 pr-3 font-semibold">WEBSITE</th><th className="py-3 font-semibold">SCORE</th><th className="py-3 font-semibold">ACTION</th></tr></thead>
              <tbody>
               {filtered.map((l, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-3.5 pr-3"><p className="font-semibold">{l.business}</p><p className="text-[12px] text-slate-400">{niche}</p></td>
                    <td className="py-3.5 pr-3">{l.person}</td>
                    <td className="py-3.5 pr-3">{l.phone}</td>
                    <td className="py-3.5 pr-3">{l.city}, {l.country}</td>
                    <td className={`py-3.5 pr-3 font-medium ${theme === "purple" ? "text-violet-600" : theme === "blue" ? "text-blue-600" : "text-emerald-600"}`}>{l.website}</td>
                    <td className="py-3.5 pr-3"><span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${l.score === "Hot" ? "bg-red-50 text-red-600" : l.score === "Warm" ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-600"}`}>{l.score}</span></td>
                    <td className="py-3.5"><span className="cursor-pointer"></span> <span className="cursor-pointer ml-2"></span> <span className="cursor-pointer ml-2">⋮</span></td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <p className="text-center text-[12px] text-slate-400 mt-4">Showing 60 verified leads • Data updated today</p>
    </div>
  </>
  )}
    </div>
  </div>
  );
}