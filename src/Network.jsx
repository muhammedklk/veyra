import {useState} from 'react'
import {ArrowRight} from './icons'
import {geoMercator, geoPath, geoGraticule10} from 'd3-geo'
import {feature} from 'topojson-client'
import land from 'world-atlas/land-110m.json'
import {Label, TextLink} from './Layout'
import {services} from './content'
import './network.css'

const corridors = [
  {
    from:'Mumbai', to:'Dubai', service:'air',
    start:[72.88,19.08], end:[55.27,25.2], zoom:2,
    detail:'For urgent spares and retail samples, we match collection in Mumbai with a flight to Dubai and arrange delivery to the receiving team.'
  },
  {
    from:'Kochi', to:'Singapore', service:'ocean',
    start:[76.27,9.93], end:[103.82,1.35], zoom:1.5,
    detail:'Ship a full container or share space from Kochi. We coordinate the terminal handover and arrange onward delivery in Singapore.'
  },
  {
    from:'Delhi', to:'Bengaluru', service:'road',
    start:[77.21,28.61], end:[77.59,12.97], zoom:1.85,
    detail:'Move pallets or a full truckload from Delhi to Bengaluru. We agree loading times with your supplier and book a delivery slot at the warehouse.'
  },
  {
    from:'Chennai', to:'Rotterdam', service:'ocean',
    start:[80.27,13.08], end:[4.48,51.92], zoom:.65,
    detail:'For regular shipments to Europe, we plan container collection in Chennai around sailing dates and coordinate the transfer to road freight in Rotterdam.'
  }
]

// Keep the coastline fixed in projection space. Only the camera moves between routes.
const project = geoMercator().scale(8 * 180 / Math.PI).translate([0,0])
const path = geoPath(project)
const coast = path(feature(land,land.objects.land))
const grid = path(geoGraticule10())

function RouteMap({route}){
  const {from, to, start, end, zoom} = route
  const [x1,y1] = project(start)
  const [x2,y2] = project(end)
  const tx = 400 - (x1+x2)*zoom/2
  const ty = 310 - (y1+y2)*zoom/2
  const a = [x1*zoom+tx,y1*zoom+ty]
  const b = [x2*zoom+tx,y2*zoom+ty]
  const control = route.service==='road' ? [315,310] : [400,150]
  const arc = `M${a} Q${control} ${b}`

  return <div className="net-chart">
    <svg className="net-map" viewBox="0 0 800 620" role="img" aria-label={`Illustrative route from ${from} to ${to}`}>
      <g className="net-geography" style={{transform:`translate(${tx}px,${ty}px) scale(${zoom})`}}>
        <path className="net-land" d={coast}/>
        <path className="net-grid" d={grid} vectorEffect="non-scaling-stroke"/>
      </g>
      <g key={from} className="net-journey">
        <path className="net-arc" d={arc} pathLength="1"/>
        <path className="net-traveller" d={arc} pathLength="1"/>
        {[[a,from],[b,to]].map(([[x,y],name])=>
          <g key={name} transform={`translate(${x},${y})`}>
            <circle className="net-halo" r="23"/>
            <circle className="net-stop" r="11"/>
            <text className="net-name" textAnchor="middle" y={y<310 ? -36 : 58}>{name}</text>
          </g>
        )}
      </g>
    </svg>
  </div>
}

export default function Network({detailed=false}){
  const [selected,setSelected] = useState(corridors[0])
  return <section className="net-section inset" aria-label="Our freight network">
    <div className="net-heading" data-reveal>
      <Label number={detailed?null:'03'}>{detailed?'Freight routes':'Our network'}</Label>
      <h2>Across India<br/><em>and beyond.</em></h2>
    </div>
    <RouteMap route={selected}/>
    <div className="net-options">
      <div className="net-routes" role="group" aria-label="Choose a route">
        {corridors.map(route=>{
          const {name,Icon} = services.find(item=>item.id===route.service)
          return <button type="button" className="net-route" key={route.from}
            aria-pressed={selected===route} onClick={()=>setSelected(route)}>
            <Icon className="net-icon" size={23} aria-hidden/>
            <span>{route.from} <ArrowRight size={16} aria-label="to"/> {route.to}</span>
            <small>{name}</small>
          </button>
        })}
      </div>
      {detailed
        ? <>
            <p className="net-detail" aria-live="polite">{selected.detail}</p>
            <TextLink to={`/quote?service=${selected.service}&origin=${selected.from}&destination=${selected.to}`}>Get a quote</TextLink>
          </>
        : <TextLink to="/network">Explore network</TextLink>
      }
    </div>
  </section>
}
