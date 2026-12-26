import {Link, useParams} from 'react-router-dom'
import {ArrowRight, ArrowUpRight, Plus, CaretRight} from './icons'
import {Label, Button, TextLink, Callout} from './Layout'
import {services, photo, servicePath, steps, environmental} from './content'
import {ServiceCard, IndustriesSection} from './Sections'
import Network from './Network'
import './pages.css'

function PageTitle({category, title, children, image, alt='', service}){
  return <section className={'page-intro '+(image?'with-photo':'')}>
    <div className="wrap page-head">
      <div>
        <div className="breadcrumb"><Link to="/">Home</Link><CaretRight size={12}/>{service?<Link to="/services">Services</Link>:category}</div>
        <h1>{title}<span className="period">.</span></h1>
        <p className="lead">{children}</p>
        {service && <Button theme="orange" to={'/quote?service='+service.id}>Get a quote</Button>}
      </div>
      {image && <figure><img src={photo(image)} alt={alt}/></figure>}
    </div>
  </section>
}

function InfoRows({items,title,tag,children}){
  return <section className="wrap section info-rows">
    <div data-reveal><Label>{tag}</Label><h2>{title}<span className="period">.</span></h2>{children}</div>
    <div>{items.map(([name,text],i)=><article data-reveal key={name}>
      <span>0{i+1}</span><div><h3>{name}</h3><p>{text}</p></div></article>)}</div>
  </section>
}

export function Questions({questions}){
  return <section className="wrap section info-rows faq">
    <div><Label>FAQ</Label><h2>Common questions<span className="period">.</span></h2><TextLink to="/contact">Ask our team</TextLink></div>
    <div>{questions.map(([q,a])=><details key={q}><summary>{q}<Plus size={22}/></summary><p>{a}</p></details>)}</div>
  </section>
}

export function AllServices(){
  return <>
    <PageTitle title="Freight services" category="Services">Choose dedicated trucks for direct routes, sea freight for volume or air freight for speed. Add storage at either end.</PageTitle>
    <section className="wrap service-grid">{services.map(s=><ServiceCard key={s.id} service={s} image={'catalog-'+s.id}/>)}</section>
    <Questions questions={[
      ['Can one booking cover several modes?','Yes. Tell us your pickup and delivery locations and select “Help me choose” on the quote form. We can plan the connections between road, air and ocean.'],
      ['What determines the price?','Weight, space, route, timing and handling needs all affect a quote. Add the packed dimensions and any delivery constraints to help us compare options.'],
      ['Can you collect at a supplier’s address?','Yes. Include the supplier’s pickup city and the time the goods will be ready. The exact loading instructions can be confirmed at booking.']
    ]}/>
    <Callout/>
  </>
}
export function ServiceDetail(){
  const {id}=useParams()
  const service=services.find(item=>item.id===id)
  if(!service) return <Missing/>
  const next=services[(services.indexOf(service)+1)%services.length]
  return <>
    <PageTitle title={service.name} service={service} image={'detail-'+id} alt={service.detailAlt}>{service.intro}</PageTitle>
    <InfoRows items={service.options} title="What we offer" tag={service.name}>
      <TextLink to="/services">All services</TextLink>
    </InfoRows>
    <section className="inset ready-row" data-reveal>
      <div><Label>Before you book</Label><h2>What we’ll need<span className="period">.</span></h2></div>
      <div><p className="lead">{service.prepare}</p>
        <Button to={'/quote?service='+id}>Request a quote</Button>
      </div>
    </section>
    <Questions questions={[service.faq,
      ['Can I change the booking details?', 'Contact the team with your reference and the new details. Changes to timing, dimensions or quantities may affect the cost and available space.'],
      ['How do I follow a shipment?', 'Use the shipment reference on the tracking page. The quote request number identifies your enquiry and is separate from a shipment reference.']
    ]}/>
    <Link className="next-service inset" to={servicePath(next.id)}>
      <div><Label>Next service</Label><h2>{next.name}</h2></div><ArrowUpRight weight="light"/>
    </Link>
  </>
}

export function OurNetwork(){
  return <>
    <PageTitle title="Our network" category="Network">Explore sample routes from India to regional hubs and international ports. Select a route for the transport mode and handover details.</PageTitle>
    <Network detailed/>
    <InfoRows title="Planning a new route" tag="Route planning" items={[
      ['Start with two addresses','Send us the origin, destination and the dates your goods can move. Include opening times at both ends.'],
      ['Compare connections','We check road access, port or flight schedules and storage needs for the journey.'],
      ['Confirm handovers','Before departure we agree on who will meet the cargo at each transfer and how you’ll receive updates.']
    ]}/>
    <Callout/>
  </>
}

export function Industries(){
  return <>
    <PageTitle title="Industries we serve" category="Industries">A spare part, a fashion collection and a store restock all need a different plan. Find the right services for your business.</PageTitle>
    <IndustriesSection detailed/>
    <Callout/>
  </>
}

export function About(){
  return <>
    <PageTitle title="About Veyra" category="Company" image="team" alt="Two freight coordinators overlooking a container port">We bring road, sea, air and warehouse teams together for businesses shipping across India and overseas.</PageTitle>
    <InfoRows tag="Our approach" title="One point of contact" items={[
      ['A plan built around your cargo','We start with your delivery window and the characteristics of your goods. The route, vehicle and handling plan follow from there.'],
      ['Someone to call','Your coordinator keeps the shipper, carriers and receiver working to the same plan and flags changes along the route.'],
      ['Clear delivery records','A handover record closes each journey. For repeat shipments, we review the route and adjust the next booking together.']
    ]}><TextLink to="/network">Explore our network</TextLink></InfoRows>
    <figure className="inset fleet" data-reveal>
      <img src={photo('fleet')} alt="A line of trucks at the loading bays of a distribution centre" loading="lazy"/>
    </figure>
    <section className="wrap about-closing section" data-reveal><Label>Sustainability</Label><h2>Use the space we have. <em>Make the return trip count.</em></h2><TextLink to="/sustainability">See how we plan loads</TextLink></section>
    <Callout/>
  </>
}

export function Process(){
  return <>
    <PageTitle title="How freight moves" category="How it works">From an initial route plan to the signed delivery record, here’s what happens to your goods and when you’ll hear from us.</PageTitle>
    <div className="wrap timeline">
      {steps.map(({title,text,image,to,action},i)=><article key={title} data-reveal>
        <img src={photo(image)} alt="" loading="lazy"/>
        <div><Label>Step 0{i+1} / 04</Label><h2>{title}</h2><p className="lead">{text}</p>
          <TextLink to={to}>{action}</TextLink>
        </div>
      </article>)}
    </div>
    <Callout/>
  </>
}

export function Sustainability(){
  return <>
    <PageTitle category="Sustainability" title="Fewer empty miles" image="solar-hub" alt="Solar panels cover the warehouse roof above the loading bays">We look for ways to use trailer space, reduce empty trips and keep packaging in circulation. Each decision starts with the route and the load.</PageTitle>
    <InfoRows title="How we plan" tag="Sustainability" items={environmental}><TextLink to="/network">See our network</TextLink></InfoRows>
    <Callout/>
  </>
}

export function Privacy(){
  return <>
    <PageTitle title="Privacy" category="Website information">How this local Veyra website handles the information you enter.</PageTitle>
    <InfoRows tag="Local preview" title="Your information" items={[
      ['Quote and contact requests','Submitting a form saves your name, email address, message and any shipment details on the computer running the local server. Each record includes the date and a reference. Use example details when testing.'],
      ['Who can see requests','Anyone with access to the local request file can read its contents. Records remain until the operator removes them. The website does not forward these submissions by email.'],
      ['Shipment tracking','The tracker matches references against example shipments in your browser. Searches stay on your device.'],
      ['Analytics and media','Fonts, images and animation assets are served with the site. This preview uses no advertising trackers or third-party analytics.']
    ]}/>
  </>
}
export function Missing(){
  return <div className="wrap missing"><Label>404</Label><h1>Off route<span className="period">.</span></h1>
    <p className="lead">We couldn’t find that page. Start again from the homepage.</p><Button to="/" Icon={ArrowRight}>Back to home</Button></div>
}
