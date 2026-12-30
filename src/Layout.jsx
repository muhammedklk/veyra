import {useState, useEffect, useRef} from 'react'
import {Link, NavLink, useLocation} from 'react-router-dom'
import {useLenis} from 'lenis/react'
import {ArrowUpRight, ArrowUp, CaretDown, List, X, Package, FastForward, ArrowRight} from './icons'
import {services, companyLinks, servicePath} from './content'

export function Brand(){
  return <Link className="brand" to="/" aria-label="Veyra home"><FastForward weight="fill" aria-hidden/>Veyra</Link>
}

export function Button({to, children, Icon=ArrowUpRight, theme='', className='', ...props}){
  const Tag = to ? Link : 'button'
  return <Tag {...(to ? {to} : {})} className={['btn',theme,className].join(' ')} {...props}>
    {children}{Icon && <Icon size={18} weight="bold" aria-hidden/>}
  </Tag>
}

export function Header(){
  const [menu,setMenu]=useState('')
  const [mobile,setMobile]=useState(false)
  const [small,setSmall]=useState(false)
  const header=useRef()
  const location=useLocation()
  const close=()=>{setMobile(false);setMenu('')}
  useEffect(close,[location])
  useEffect(()=>{
    const scroll=()=>setSmall(window.scrollY>35)
    const outside=e=>{if(!header.current?.contains(e.target))close()}
    const key=e=>{
      if(e.key==='Escape'){
        header.current.querySelector('.has-menu > [aria-expanded=true],.mobile-switch[aria-expanded=true]')?.focus()
        close()
      }
    }
    scroll()
    window.addEventListener('scroll',scroll,{passive:true})
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',key)
    return ()=>{window.removeEventListener('scroll',scroll);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)}
  },[])
  function group(title,items,active){
    const opened=menu===title
    return <div className="has-menu">
      <button type="button" className={'nav-item '+(active?'active':'')} onClick={()=>setMenu(opened?'':title)} aria-expanded={opened}>
        {title}<CaretDown weight="bold" size={13}/>
      </button>
      {opened && <div className="submenu">{items.map(([label,path,Icon])=>
        <Link to={path} key={path}>{Icon && <Icon size={20} />} {label} <ArrowUpRight className="menu-arrow" size={16}/></Link>
      )}</div>}
    </div>
  }
  const {pathname}=location
  return <header className={'mast '+(small?'compact ':'')+(mobile?'expanded':'')} ref={header} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget)close()}}>
    <div className="mast-inner">
      <Brand/>
      <nav aria-label="Main menu" className="nav" id="navigation" data-lenis-prevent>
        <NavLink className="nav-item" to="/">Home</NavLink>
        {group('Services',[['All services','/services'],...services.map(s=>[s.name,servicePath(s.id),s.Icon])],pathname.startsWith('/services'))}
        <NavLink className="nav-item" to="/network">Network</NavLink>
        <NavLink className="nav-item" to="/industries">Industries</NavLink>
        {group('Company',companyLinks.slice(0,3),companyLinks.slice(0,3).some(([,url])=>url===pathname))}
        <NavLink className="nav-item" to="/contact">Contact</NavLink>
        <Link className="nav-item mobile-track" to="/track"><Package size={18}/> Track shipment</Link>
      </nav>
      <div className="nav-actions">
        <Button to="/quote" theme="dark">Get a quote</Button>
        <button type="button" className="mobile-switch" aria-controls="navigation" aria-expanded={mobile} aria-label={mobile?'Close menu':'Open menu'} onClick={()=>{setMobile(!mobile);setMenu('')}}>{mobile?<X/>:<List/>}</button>
      </div>
    </div>
  </header>
}

export function Label({children, number}){return <p className="label">{number && <span>{number}</span>}{children}</p>}

export function Callout(){
  return <section className="callout inset" data-reveal>
    <div><Label>Get a quote</Label><h2>Where to next<span>?</span></h2></div>
    <Button to="/quote" theme="orange">Plan your shipment</Button>
  </section>
}

export function Footer(){
  const lenis=useLenis()
  const links=[['Services',services.map(s=>[s.name,servicePath(s.id)])],['Company',companyLinks],['Shipping',[['Our network','/network'],['Industries','/industries'],['Track shipment','/track'],['Get a quote','/quote']]]]
  const scrollTop=()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    if(lenis) lenis.scrollTo(0,{immediate:reduced})
    else window.scrollTo({top:0,behavior:reduced?'instant':'smooth'})
  }
  return <footer className="footer wrap">
    <div className="footer-grid">
      <div><Brand/><p>Road, ocean and air freight<br/>with storage between stops.</p></div>
      {links.map(([section,items])=><div className="footer-links" key={section}><h3>{section}</h3>{items.map(([label,url])=><Link key={url} to={url}>{label}</Link>)}</div>)}
    </div>
    <div className="foot-end"><span>© {new Date().getFullYear()} Veyra Logistics</span><Link to="/privacy">Privacy</Link><button onClick={scrollTop}>Back to top <ArrowUp/></button></div>
  </footer>
}

export function TextLink({to,children}){
  return <Link to={to} className="text-link">{children} <ArrowRight weight="bold" size={17}/></Link>
}
