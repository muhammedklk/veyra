import {useState, useRef, useEffect} from 'react'
import {Link} from 'react-router-dom'
import {useLenis} from 'lenis/react'
import {ArrowRight, ArrowLeft, ArrowUpRight, Plus, Minus, Leaf} from './icons'
import {Label, TextLink} from './Layout'
import {services, servicePath, photo, industries, steps, environmental} from './content'
import './sections.css'

export function Intro(){
  return <section id="about" className="wrap section story">
    <figure data-reveal><img loading="lazy" alt="Three intermodal containers stacked against an open sky" src={photo('stack')}/></figure>
    <div data-reveal>
      <Label number="01">About Veyra</Label>
      <h2>From the first mile to the last, <em>one team stays with your cargo.</em></h2>
      <p className="lead">We coordinate trucks, vessels, flights and storage through a single point of contact. You know where your shipment is and who to call.</p>
      <TextLink to="/about">More about us</TextLink>
    </div>
  </section>
}
export function ServiceCard({service, image}){
  const {id,Icon,name,summary}=service
  return <Link className="service-card" to={servicePath(id)}>
    <div className="card-img"><img src={photo(image)} loading="lazy" alt=""/><span><Icon size={25}/></span></div>
    <h3>{name}<ArrowUpRight size={23}/></h3>
    <p>{summary}</p>
  </Link>
}
export function ServicesSection(){
  const list=useRef()
  const advance=forward=>{
    const el=list.current
    const end=el.scrollWidth-el.clientWidth
    if(forward && el.scrollLeft>=end-2)el.scrollLeft=0
    else if(!forward && el.scrollLeft<=2) el.scrollLeft=end
    else el.scrollBy({left:(el.children[1].offsetLeft-el.children[0].offsetLeft)*(forward?1:-1)})
  }
  return <section id="services" className="services-section section">
    <div className="wrap services-title" data-reveal>
      <div><Label number="02">Our services</Label>
      <h2>Four ways to <em>move freight.</em></h2></div>
      <div className="card-controls">
        <button onClick={()=>advance(false)} aria-label="Previous services"><ArrowLeft/></button>
        <button onClick={()=>advance(true)} aria-label="Next services"><ArrowRight/></button>
      </div>
    </div>
    <div ref={list} className="services-scroll">{services.map(s=><ServiceCard key={s.id} service={s} image={s.homeImage}/>)}</div>
    <div className="wrap"><TextLink to="/services">Compare services</TextLink></div>
  </section>
}

export function ProcessSection(){
  const [active,setActive]=useState(0)
  const track=useRef()
  const lenis=useLenis()
  useEffect(()=>{
    const el=track.current
    function update(){
      if(getComputedStyle(el.firstElementChild).position!=='sticky')return
      const {top,height}=el.getBoundingClientRect()
      if(height<=window.innerHeight+10)return
      const progress=Math.max(0, Math.min(1, -top/(height-window.innerHeight)))
      setActive(Math.min(steps.length-1,Math.floor(progress*steps.length)))
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
  },[])
  function select(i){
    const el=track.current
    const range=el.offsetHeight-window.innerHeight
    if(range<10 || getComputedStyle(el.firstElementChild).position!=='sticky'){setActive(i);return}
    const top=el.getBoundingClientRect().top+window.scrollY+range*((i+.5)/steps.length)
    if(lenis) lenis.scrollTo(top,{immediate:true})
    else window.scrollTo({top,behavior:'instant'})
  }
  return <section className="process-track" ref={track} aria-label="Shipping process">
    <div className="process-anchor">
      <div className="inset process-inner">
        {steps.map(({backdrop},i)=><img key={backdrop} className={backdrop+(i===active?' current':'')} src={photo(backdrop)} alt="" loading="lazy"/>)}
        <div className="process-content">
          <Label number="04">How it works</Label>
          <h2>From dock to door.</h2>
          <div className="process-panel">
            {steps.map(({title,text},i)=><div className={'step '+(active===i?'selected':'')} key={title}>
              <button onClick={()=>select(i)} aria-expanded={active===i}><span>0{i+1}</span>{title}</button>
              <div aria-hidden={i!==active}><p>{text}</p></div>
            </div>)}
          </div>
          <TextLink to="/process">See the full process</TextLink>
        </div>
      </div>
    </div>
  </section>
}

export function IndustriesSection({detailed=false}){
  const [active,setActive]=useState(0)
  return <section className="section wrap industries">
    <div data-reveal>
      {!detailed && <><Label number="05">Industries</Label><h2>What we move<span className="period">.</span></h2></>}
      <div className="rows">{industries.map(({name,Icon,id,text,details,service},i)=>
        <div key={id} className={'industry-row '+(active===i?'selected':'')}>
          <button aria-expanded={active===i} onClick={()=>setActive(i===active?-1:i)}>
            <Icon size={27}/>{name}{active===i?<Minus size={20}/>:<Plus size={20}/>}
          </button>
          {active===i && <div className="industry-copy"><p>{text}</p>
            {detailed && <><ul>{details.map(detail=><li key={detail}>{detail}</li>)}</ul><TextLink to={servicePath(service)}>Explore {services.find(s=>s.id===service).name.toLowerCase()}</TextLink></>}
          </div>}
        </div>
      )}</div>
      {!detailed && <TextLink to="/industries">All industries</TextLink>}
    </div>
    <figure className="industry-photo" data-reveal>
      {industries.map(({id},i)=><img key={id} loading="lazy" src={photo((detailed?'industry-':'home-')+id)} alt="" className={i===Math.max(0,active)?'current':''}/>)}
    </figure>
  </section>
}

export function GreenSection(){
  return <section className="wrap green section" data-reveal>
    <div><Label number="06">Sustainability</Label>
      <h2>Fewer empty miles<span className="period">.</span></h2>
      <TextLink to="/sustainability">Our approach</TextLink>
    </div>
    <div>{environmental.slice(0,3).map(([title,desc])=><div className="green-item" key={title}><Leaf size={24}/><div><h3>{title}</h3><p>{desc}</p></div></div>)}</div>
  </section>
}
