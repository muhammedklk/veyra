import {useCallback, useEffect, useState, useRef} from 'react'
import {Link} from 'react-router-dom'
import {useLenis} from 'lenis/react'
import {ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, Pause, Play, Package} from './icons'
import {services, photo, servicePath} from './content'
import {Button} from './Layout'
import Traffic from './Traffic'
import './hero.css'

const scenes=services.slice(0,3)
export default function Hero(){
  const root=useRef()
  const startX=useRef(0)
  const [index,setIndex]=useState(0)
  const [paused,setPaused]=useState(()=>typeof window==='undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible,setVisible]=useState(true)
  const running=!paused && visible
  const {name,id,Icon}=scenes[index]
  const change=step=>setIndex(i=>(i+step+scenes.length)%scenes.length)
  const syncShift=useCallback(scrollY=>{
    const hero=root.current
    if(hero) hero.style.setProperty('--shift',Math.min(scrollY,hero.clientHeight)*.15+'px')
  },[])
  const handleLenis=useCallback(({scroll})=>syncShift(scroll),[syncShift])
  const lenis=useLenis(handleLenis)
  const scrollToSection=(event,target)=>{
    if(!lenis) return
    event.preventDefault()
    lenis.scrollTo(target)
  }

  useEffect(()=>{
    const hero=root.current
    const resize=()=>syncShift(window.scrollY)
    const inView=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    inView.observe(hero)
    const tab=()=>setVisible(!document.hidden && hero.getBoundingClientRect().bottom>0)
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const setting=()=>setPaused(motion.matches)
    motion.addEventListener('change',setting)
    document.addEventListener('visibilitychange',tab)
    window.addEventListener('scroll',resize,{passive:true})
    return ()=>{
      inView.disconnect()
      document.removeEventListener('visibilitychange',tab)
      window.removeEventListener('scroll',resize)
      motion.removeEventListener('change',setting)
    }
  },[])

  return <section className={'hero '+(running?'playing':'paused')} ref={root} aria-label="Freight services" aria-roledescription="carousel"
    onTouchStart={e=>{startX.current=[e.touches[0].clientX,e.touches[0].clientY]}}
    onTouchEnd={e=>{
      const [x,y]=startX.current
      const t=e.changedTouches[0]
      if(Math.abs(x-t.clientX)>Math.max(55,Math.abs(y-t.clientY)*1.3))change(x>t.clientX?1:-1)
    }}>
    <div className="scenery" aria-hidden>
      {scenes.map(({id:mode},i)=><div key={mode} className={'slide '+mode+(index===i?' shown':'')}>
        <div className="scene-photo">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={photo(mode+'-mobile')}/>
            <img src={photo(mode)} fetchPriority={i?'low':'high'} alt=""/>
          </picture>
          {mode==='road' && <Traffic running={running && index===0}/>}
        </div>
      </div>)}
    </div>
    <div className="hero-copy">
      <h1><span>Logistics</span>{' '}<span>in motion<span className="period">.</span></span></h1>
      <p>One partner for road, ocean and air freight.</p>
      <div className="hero-actions">
        <a className="btn orange" href="#services" onClick={e=>scrollToSection(e,'#services')}>Explore services <ArrowDown size={18} weight="bold"/></a>
        <Button to="/track" Icon={null} theme="glass"><Package size={20} weight="regular"/>Track shipment</Button>
      </div>
    </div>
    <div className="hero-base">
      <div className="scene-selector">
        <button className="pause" aria-label={paused?'Play slideshow':'Pause slideshow'} onClick={()=>setPaused(p=>!p)}>
          <span className="progress" key={index} onAnimationEnd={()=>change(1)}/>
          {paused?<Play weight="fill" size={15}/>:<Pause weight="fill" size={15}/>}
        </button>
        <span className="slide-count">0{index+1} <span>/ 03</span></span>
        <Link className="mode-link" key={id} to={servicePath(id)}><Icon size={23}/>{name}<ArrowUpRight size={15}/></Link>
      </div>
      <a href="#about" className="scroll-link" onClick={e=>scrollToSection(e,'#about')}><ArrowDown size={17}/>Scroll to explore</a>
      <div className="scene-arrows">
        <button aria-label="Previous scene" onClick={()=>change(-1)}><ArrowLeft/></button>
        <button aria-label="Next scene" onClick={()=>change(1)}><ArrowRight/></button>
      </div>
    </div>
  </section>
}
