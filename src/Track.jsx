import {useState} from 'react'
import {ArrowRight, Check, MagnifyingGlass} from './icons'
import {Button, TextLink, Label} from './Layout'
import {Questions} from './Pages'
import {services} from './content'
import './track.css'

const samples={
  'VY10248':{mode:'road',from:'Delhi',to:'Bengaluru',place:'Nagpur hub',status:2,load:'6 pallets'},
  'VY50712':{mode:'ocean',from:'Kochi',to:'Singapore',place:'Singapore warehouse',status:3,load:'1 container'},
  'VY31064':{mode:'air',from:'Mumbai',to:'Dubai',place:'Mumbai airport',status:1,load:'12 cartons'}
}
const stages=['Booked','Collected','In transit','Delivered']

function Result({reference}){
  const shipment=samples[reference]
  if(!shipment) return <p className="track-error" role="alert">No matching sample shipment. Try one of the example numbers above.</p>
  const {mode,from,to,place,status,load}=shipment
  const {Icon,name}=services.find(service=>service.id===mode)
  return <div className="tracking-result">
    <div className="result-head"><span><Icon size={25}/>{name}</span><span>{reference} · {load}</span></div>
    <h2>{from} <ArrowRight size="0.85em" weight="light"/> {to}</h2>
    <p>Last scan at {place}</p>
    <ol className="track-steps">
      {stages.map((stage,i)=><li key={stage} className={i<=status?'completed':''} aria-current={status===i?'step':undefined}>
        <span>{i<=status?<Check size={16} weight="bold"/>:i+1}</span>{stage}
      </li>)}
    </ol>
  </div>
}

export default function Track(){
  const [input,setInput]=useState('')
  const [reference,setReference]=useState('')
  function find(value){
    const normalized=value.toUpperCase().replace(/[-\s]/g,'')
    setInput(normalized)
    setReference(normalized)
  }
  return <>
    <section className="track-page">
      <div className="wrap">
        <Label>Shipment tracking</Label>
        <h1>Track your shipment<span className="period">.</span></h1>
        <p className="lead">Explore a delivery timeline using a sample tracking number. Live carrier updates aren’t connected.</p>
        <div className="tracking-box">
          <form onSubmit={e=>{e.preventDefault();find(input)}}>
            <input type="text" aria-label="Tracking number" placeholder="Enter tracking number" value={input} required pattern=".*[a-zA-Z0-9].*" maxLength="36"
              onChange={e=>{setInput(e.target.value);setReference('')}}/>
            <Button type="submit" Icon={MagnifyingGlass}>Track</Button>
          </form>
          <div className="sample-list"><span>Try a sample</span>{Object.keys(samples).map(key=><button onClick={()=>find(key)} key={key}>{key}</button>)}</div>
          <div aria-live="polite">{reference && <Result key={reference} reference={reference}/>}</div>
        </div>
        <TextLink to="/contact">Get shipment support</TextLink>
      </div>
    </section>
    <Questions questions={[
      ['Where can I find my tracking number?', 'Look for the shipment reference in your booking confirmation. A quote request reference identifies an enquiry and cannot be used to track cargo.'],
      ['What does “In transit” mean?', 'Your goods have left the collection point. A transfer at a hub or cargo terminal may be part of the journey.'],
      ['Why isn’t my number recognised?', 'This preview contains only the three sample shipments above. For an active shipment, contact your carrier with your booking details.']
    ]}/>
  </>
}
