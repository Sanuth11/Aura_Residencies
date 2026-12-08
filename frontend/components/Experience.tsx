'use client';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Compass, Home, Mail, Menu, MoveUpRight, Phone, Rotate3D, X } from 'lucide-react';

const DEFAULT_API_BASE_URL = 'https://aura-residencies.onrender.com';
const configuredApiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE_URL).trim();
const pointsToLocalApi = /^https?:\/\/(?:localhost|127(?:\.\d{1,3}){3}|\[::1\])(?::\d+)?(?:\/|$)/i.test(configuredApiBaseUrl);
if (process.env.NODE_ENV === 'production' && pointsToLocalApi) {
 console.warn('[config] NEXT_PUBLIC_API_URL points to localhost; using the deployed API instead.');
}
const API_BASE_URL = (
 process.env.NODE_ENV === 'production' && pointsToLocalApi
  ? DEFAULT_API_BASE_URL
  : configuredApiBaseUrl
).replace(/\/+$/, '');
const BuildingScene = dynamic(() => import('./BuildingScene'), { ssr: false, loading: () => <div className="scene-loading">Preparing the 3D residence…</div> });
type Apartment = { id:string; type:string; area:number; beds:number; baths:number; balconies:number; available:boolean; price:string };
const apartments: Apartment[] = [
 {id:'10A',type:'3 Bed Corner',area:1840,beds:3,baths:3,balconies:2,available:true,price:'₹ 2.45 Cr'},
 {id:'10B',type:'2 Bed Residence',area:1320,beds:2,baths:2,balconies:1,available:true,price:'₹ 1.78 Cr'},
 {id:'10C',type:'3 Bed Garden',area:1765,beds:3,baths:3,balconies:2,available:false,price:'Sold'},
 {id:'10D',type:'4 Bed Sky Home',area:2260,beds:4,baths:4,balconies:3,available:true,price:'₹ 3.10 Cr'},
];
const floorLabels = ['Level 16','Level 15','Level 14','Level 13','Level 12','Level 11','Level 10','Level 09','Level 08','Level 07','Level 06','Level 05','Level 04','Level 03','Level 02','Ground'];
const PanoramaViewer = dynamic(() => import('./PanoramaViewer'), { ssr: false });
function Panorama({ room }: {room:'living'|'bedroom'}) {
 const src = room === 'living' ? '/living-panorama.svg' : '/bedroom-panorama.svg';
 return <div className="panorama"><PanoramaViewer src={src}/><div className="pano-overlay"><span><Rotate3D size={15}/> DRAG TO LOOK AROUND</span><span>360° ROOM VIEW</span></div></div>;
}
function FloorPlan() {
 return <div className="plan-wrap"><img src="/apartment-plan.svg" alt="Schematic apartment floor plan with labelled living, kitchen, bedrooms and bathrooms" /></div>;
}
export default function Experience() {
 const [selectedFloor,setSelectedFloor]=useState<number|null>(null);
 const [activeApartment,setActiveApartment]=useState<Apartment>(apartments[0]);
 const [room,setRoom]=useState<'living'|'bedroom'>('living');
 const [showContact,setShowContact]=useState(false);
 const [menuOpen,setMenuOpen]=useState(false);
 const [status,setStatus]=useState<'idle'|'sending'|'success'|'error'>('idle');
 const [error,setError]=useState('');
 const floors = useMemo(()=>floorLabels.map((label,i)=>({label,level:16-i})),[]);
 const scrollTo=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
 async function submit(e:React.FormEvent<HTMLFormElement>) {
   e.preventDefault(); setStatus('sending');setError('');
   const formElement=e.currentTarget; const form=new FormData(formElement);
   const payload=Object.fromEntries(form.entries());
   try {
     const res=await fetch(`${API_BASE_URL}/api/viewings`,{
       method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
     });
     const data=await res.json();
     if(!res.ok || !data.ok) throw new Error(data.message || 'Unable to send request');
     setStatus('success');formElement.reset();
   } catch(err) {setStatus('error');setError(err instanceof Error?err.message:'Something went wrong.');}
 }
 return <main>
  <section className="hero" id="top">
   <div className="scene"><BuildingScene selectedFloor={selectedFloor} onSelect={n=>{setSelectedFloor(n);scrollTo('explore')}}/></div>
   <header className="topbar">
    <a className="brand" href="#top"><span className="brand-mark">A</span><span>AURA<small>RESIDENCES</small></span></a>
    <nav className={menuOpen?'nav nav-open':'nav'}><a href="#about">About</a><a href="#explore">Residences</a><a href="#contact">Contact</a></nav>
    <button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button>
    <button className="button button-dark nav-cta" onClick={()=>setShowContact(true)}>Book a viewing <MoveUpRight size={15}/></button>
   </header>
   <div className="hero-copy">
    <p className="eyebrow">A NEW PERSPECTIVE ON LIVING</p>
    <h1>Elevate your<br/><em>everyday.</em></h1>
    <p className="hero-sub">A considered collection of residences, shaped by light, space and the art of living well.</p>
    <div className="hero-actions"><button className="button button-dark" onClick={()=>scrollTo('explore')}>Explore residences <ArrowRight size={16}/></button><span className="scroll-note"><ArrowDown size={14}/> SCROLL TO DISCOVER</span></div>
   </div>
   <div className="hero-caption"><span>01 / 06</span><span>ARCHITECTURE IN HARMONY</span><span>HYDERABAD · INDIA</span></div>
   <div className="orbit-hint"><Compass size={14}/> DRAG TO ORBIT · SCROLL TO ZOOM</div>
  </section>

  <section className="intro section-pad" id="about">
   <div className="section-kicker">01 — THE VISION</div><div className="intro-content"><h2>Space to live.<br/><em>Room to become.</em></h2><div><p className="lead">Aura is a quieter kind of statement. Two sculpted towers set within a generous landscape, where thoughtful design makes room for the moments that matter.</p><p>From the first light of morning to the calm of evening, every detail is considered. Explore the building, discover your floor, and find the place that feels like yours.</p><button className="text-link" onClick={()=>scrollTo('explore')}>Discover the residences <ArrowRight size={16}/></button></div></div>
  </section>

  <section className="explore section-pad" id="explore">
   <div className="section-kicker">02 — FIND YOUR SPACE</div><div className="section-heading"><div><h2>Explore the <em>residences.</em></h2><p>Choose a level to see the homes and spaces within.</p></div><span className="muted-index">INTERACTIVE BUILDING MODEL</span></div>
   <div className="explorer">
    <aside className="floor-list"><div className="aside-title">SELECT A LEVEL <ChevronDown size={14}/></div><div className="floor-scroll">{floors.map(f=><button key={f.level} className={selectedFloor===f.level?'floor-choice selected':'floor-choice'} onClick={()=>setSelectedFloor(f.level)}><span>{f.label}</span><span>{selectedFloor===f.level?'●':'＋'}</span></button>)}</div><p className="aside-help">Select a level to illuminate it on the 3D model.</p></aside>
    <div className="model-panel"><div className="model-panel-top"><span>THE TOWERS</span><span>01 — 16</span></div><div className="model-stage"><BuildingScene selectedFloor={selectedFloor} onSelect={setSelectedFloor}/><div className="model-stage-label">{selectedFloor?`LEVEL ${selectedFloor}`:'AURA RESIDENCES'}</div></div><div className="model-bottom"><span>{selectedFloor?`Level ${selectedFloor} selected`:'Select any floor to begin'}</span><button className="button button-dark" onClick={()=>{if(!selectedFloor)setSelectedFloor(10);scrollTo('floor-detail')}}>View floor plan <ArrowRight size={15}/></button></div></div>
   </div>
  </section>

  <section className="floor-detail section-pad" id="floor-detail">
   <div className="section-kicker">03 — THE COLLECTION</div><div className="section-heading"><div><h2>{selectedFloor?`Level ${selectedFloor}.`:'A place to call home.'} <em>Find your fit.</em></h2><p>Explore the residences on this level. Select an apartment to see its details.</p></div><span className="muted-index">ILLUSTRATIVE INVENTORY</span></div>
   <div className="apartment-layout"><div className="apartment-visual"><div className="floorplate"><div className="floorplate-core">LIFT<br/>LOBBY</div>{apartments.map((a,i)=><button key={a.id} className={`unit unit-${i+1} ${activeApartment.id===a.id?'unit-active':''} ${!a.available?'unit-sold':''}`} onClick={()=>setActiveApartment(a)} aria-label={`Select apartment ${a.id}`}>{a.id}</button>)}</div><div className="plan-legend"><span><i className="legend-available"/> Available</span><span><i className="legend-sold"/> Sold</span><span><i className="legend-selected"/> Selected</span></div></div>
    <div className="apartment-info"><div className="apartment-topline"><span>RESIDENCE {activeApartment.id}</span><span className={activeApartment.available?'availability':'availability sold'}>{activeApartment.available?'AVAILABLE':'SOLD'}</span></div><h3>{activeApartment.type}</h3><p className="area-number">{activeApartment.area.toLocaleString()} <small>SQ. FT.</small></p><div className="metrics"><div><strong>{activeApartment.beds}</strong><span>Bedrooms</span></div><div><strong>{activeApartment.baths}</strong><span>Bathrooms</span></div><div><strong>{activeApartment.balconies}</strong><span>Balconies</span></div></div><div className="price-row"><span>INDICATIVE PRICE</span><strong>{activeApartment.price}</strong></div><button className="button button-dark full-button" onClick={()=>scrollTo('apartment-plan')}>Explore apartment plan <ArrowRight size={16}/></button><p className="fine-print">Illustrative information. Areas and availability are subject to confirmation.</p></div>
   </div>
  </section>

  <section className="apartment-plan section-pad" id="apartment-plan">
   <div className="section-kicker">04 — A CLOSER LOOK</div><div className="section-heading"><div><h2>Designed around <em>you.</em></h2><p>A considered layout with space for every part of your day.</p></div><span className="muted-index">RESIDENCE {activeApartment.id}</span></div>
   <div className="plan-detail-grid"><FloorPlan/><div className="plan-copy"><p className="eyebrow">THE {activeApartment.type.toUpperCase()}</p><h3>Every room<br/>has a <em>reason.</em></h3><p>Generous proportions, a natural flow between living spaces, and private corners to pause and recharge.</p><div className="plan-stats"><div><strong>{activeApartment.area.toLocaleString()}</strong><span>Sq. ft. approx.</span></div><div><strong>{activeApartment.beds}</strong><span>Bedrooms</span></div><div><strong>{activeApartment.baths}</strong><span>Bathrooms</span></div></div><button className="button button-dark" onClick={()=>setShowContact(true)}>Book a viewing <MoveUpRight size={15}/></button></div></div>
  </section>

  <section className="tour section-pad" id="tour">
   <div className="section-kicker">05 — STEP INSIDE</div><div className="section-heading"><div><h2>Feel the <em>atmosphere.</em></h2><p>Take a closer look at the spaces that make a residence feel like home.</p></div><span className="muted-index">360° ROOM EXPERIENCE</span></div>
   <div className="tour-tabs"><button className={room==='living'?'tour-tab active':'tour-tab'} onClick={()=>setRoom('living')}>01 <span>Living + Kitchen</span></button><button className={room==='bedroom'?'tour-tab active':'tour-tab'} onClick={()=>setRoom('bedroom')}>02 <span>Primary Bedroom</span></button></div>
   <Panorama room={room}/><p className="tour-caption">Conceptual interior visualisation · Drag horizontally to explore the room</p>
  </section>

  <section className="contact section-pad" id="contact"><div className="contact-copy"><div className="section-kicker">06 — YOUR NEXT CHAPTER</div><h2>Come see it<br/><em>for yourself.</em></h2><p>Some places are best experienced in person. Arrange a private viewing and discover the details that make Aura different.</p><div className="contact-detail"><Mail size={17}/> hello@auraresidences.example</div><div className="contact-detail"><Phone size={17}/> +91 40 0000 0000</div></div><ContactForm onSubmit={submit} status={status} error={error}/></section>
  <footer><a className="brand footer-brand" href="#top"><span className="brand-mark">A</span><span>AURA<small>RESIDENCES</small></span></a><span>© 2025 AURA RESIDENCES · CONCEPT PROJECT</span><button onClick={()=>scrollTo('top')}>BACK TO TOP ↑</button></footer>
  {showContact&&<div className="modal-backdrop" onClick={()=>setShowContact(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowContact(false)} aria-label="Close"><X/></button><p className="eyebrow">PRIVATE VIEWING</p><h3>Make time for <em>Aura.</em></h3><p>Share your details and our team will be in touch.</p><ContactForm onSubmit={submit} status={status} error={error}/></div></div>}
 </main>;
}
function ContactForm({onSubmit,status,error}:{onSubmit:(e:React.FormEvent<HTMLFormElement>)=>void;status:'idle'|'sending'|'success'|'error';error:string}) {
 return <form className="contact-form" onSubmit={onSubmit}>
  <div className="form-row"><label>YOUR NAME<input name="name" placeholder="Full name" minLength={2} maxLength={100} required/></label><label>EMAIL ADDRESS<input name="email" type="email" placeholder="you@example.com" maxLength={254} required/></label></div>
  <div className="form-row"><label>PHONE NUMBER<input name="phone" type="tel" placeholder="+91 98765 43210" minLength={7} maxLength={30} required/></label><label>PREFERRED DATE<input name="preferredDate" type="date"/></label></div>
  <label>MESSAGE<textarea name="message" rows={3} maxLength={2000} placeholder="Tell us a little about what you're looking for…"/></label>
  <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
  <button className="button button-dark full-button" disabled={status==='sending'}>{status==='sending'?'Sending request…':'Request a private viewing'} <ArrowRight size={16}/></button>
  {status==='success'&&<p className="form-success"><Check size={16}/> Your request has been sent. We'll be in touch soon.</p>}
  {status==='error'&&<p className="form-error">{error}</p>}
  <p className="form-note">By submitting, you agree to be contacted about Aura Residences.</p>
 </form>;
}
