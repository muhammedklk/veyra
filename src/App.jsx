import {useLayoutEffect, useRef} from 'react'
import {Route, Routes, useLocation} from 'react-router-dom'
import {ReactLenis, useLenis} from 'lenis/react'
import Hero from './Hero'
import {Header, Footer, Callout} from './Layout'
import {Intro, ServicesSection, ProcessSection, IndustriesSection, GreenSection} from './Sections'
import Crane from './Crane'
import Network from './Network'
import {AllServices, ServiceDetail, OurNetwork, Industries, About, Process, Sustainability, Privacy, Missing} from './Pages'
import RequestPage from './RequestPage'
import Track from './Track'
import {services,companyLinks,servicePath} from './content'

function Home(){
  return <>
    <Hero/>
    <Intro/>
    <ServicesSection/>
    <Network/>
    <ProcessSection/>
    <div className="inset"><Crane/></div>
    <IndustriesSection/>
    <GreenSection/>
    <Callout/>
  </>
}

export const titles = {
  '/':'Logistics in motion', '/services':'Services', '/network':'Our network', '/industries':'Industries',
  '/quote':'Get a quote','/track':'Track shipment','/privacy':'Privacy',
  ...Object.fromEntries(companyLinks.map(([title,path])=>[path,title])),
  ...Object.fromEntries(services.map(s=>[servicePath(s.id),s.name]))
}

const lenisOptions = {
  lerp: 0.09,
  smoothWheel: true,
  allowNestedScroll: true,
  stopInertiaOnNavigate: true,
  autoRaf: true,
  respectReducedMotion: true,
}

function AppShell() {
  const {pathname,search,key}=useLocation()
  const lenis=useLenis()
  const lenisRef=useRef(lenis)
  lenisRef.current=lenis

  useLayoutEffect(()=>{
    document.title='Veyra — '+(titles[pathname]||'Page not found')
    const activeLenis=lenisRef.current
    activeLenis?.reset()
    const target=window.location.hash && document.getElementById(window.location.hash.slice(1))
    if(target){
      if(activeLenis) activeLenis.scrollTo(target,{immediate:true})
      else target.scrollIntoView({behavior:'instant'})
    }else{
      if(activeLenis) activeLenis.scrollTo(0,{immediate:true})
      else window.scrollTo({top:0,behavior:'instant'})
    }
    activeLenis?.resize()
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.classList.remove('waiting')
        observer.unobserve(entry.target)
      }
    },{rootMargin:'0px 0px -4% 0px'})
    document.querySelectorAll('[data-reveal]').forEach(el=>{
      if(el.getBoundingClientRect().top>window.innerHeight*.99){
        el.classList.add('waiting')
        observer.observe(el)
      }
    })
    return ()=>observer.disconnect()
  },[pathname,search,key])
  return <>
    <a className="skip" href="#content">Skip to content</a>
    <Header/>
    <main id="content" key={pathname}>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/services" element={<AllServices/>}/>
        <Route path="/services/:id" element={<ServiceDetail/>}/>
        <Route path="/network" element={<OurNetwork/>}/>
        <Route path="/industries" element={<Industries/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/process" element={<Process/>}/>
        <Route path="/sustainability" element={<Sustainability/>}/>
        <Route path="/quote" element={<RequestPage type="quote"/>}/>
        <Route path="/contact" element={<RequestPage type="contact"/>}/>
        <Route path="/track" element={<Track/>}/>
        <Route path="/privacy" element={<Privacy/>}/>
        <Route path="*" element={<Missing/>}/>
      </Routes>
    </main>
    <Footer/>
  </>
}

export function App() {
  return <ReactLenis root options={lenisOptions}><AppShell/></ReactLenis>
}
