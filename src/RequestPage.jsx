import {useEffect, useRef, useState} from 'react'
import {Link, useLocation} from 'react-router-dom'
import {ArrowRight, CaretDown, CheckCircle, LockSimple} from './icons'
import {Button, Label, TextLink} from './Layout'
import {services} from './content'
import './requests.css'

function RequestForm({type, search}){
  const quote = type === 'quote'
  const params = new URLSearchParams(search)
  const service = services.find(item=>item.id === params.get('service'))
  const [pending,setPending] = useState(false)
  const [error,setError] = useState('')
  const [reference,setReference] = useState('')
  const panel = useRef(null)

  useEffect(()=>{
    if(reference) panel.current.focus()
  },[reference])

  async function submit(event){
    event.preventDefault()
    if(pending) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    for(const field of form.elements){
      if(field.required && !field.value.trim()){
        field.setCustomValidity('Please fill in this field.')
        field.reportValidity()
        return
      }
    }
    setError('')
    setPending(true)
    try{
      const response = await fetch('/api/requests',{
        method:'POST',
        headers:{'Content-Type':'application/json', Accept:'application/json'},
        body:JSON.stringify({type,...fields})
      })
      const result = await response.json()
      if(response.ok && result.id) setReference(result.id)
      else setError(result.error || 'We couldn’t save your request. Please try again.')
    }catch{
      setError('The local inbox is unavailable. Your details are still in this form. Please try again.')
    }finally{
      setPending(false)
    }
  }

  if(reference) return <div className="request-confirmation" tabIndex={-1} ref={panel} role="status">
    <CheckCircle size={52} weight="duotone" aria-hidden/>
    <h2>{quote?'Quote request':'Message'} saved<span className="period">.</span></h2>
    <p>Your {quote?'request':'message'} is in the local inbox. No email was sent.{quote?' This enquiry doesn’t reserve a shipment.':''}</p>
    <p className="request-id">Reference number <strong>{reference}</strong></p>
    <Button theme="line" Icon={ArrowRight} onClick={()=>setReference('')}>{quote?'Request another quote':'Write another message'}</Button>
  </div>

  return <form className="request-form" onSubmit={submit} onInput={event=>{
    event.target.setCustomValidity('')
    if(error) setError('')
  }} aria-busy={pending} aria-labelledby="request-title">
    <h2 id="request-title">{quote?'Shipment details':'Leave a message'}</h2>
    <fieldset disabled={pending}>
      <label>Full name
        <input name="name" autoComplete="name" maxLength={100} placeholder="Your name" required/>
      </label>
      <label>Email address
        <input name="email" autoComplete="email" maxLength={180} type="email" placeholder="you@company.com" required/>
      </label>
      {quote && <>
        <label>Origin
          <input name="origin" defaultValue={params.get('origin')?.slice(0,120)} maxLength={120} placeholder="Pickup city or port" required/>
        </label>
        <label>Destination
          <input name="destination" defaultValue={params.get('destination')?.slice(0,120)} maxLength={120} placeholder="Delivery city or port" required/>
        </label>
        <label>Service
          <select name="service" defaultValue={service?.id || 'unsure'} required>
            {services.map(({id,name})=><option key={id} value={id}>{name}</option>)}
            <option value="unsure">Help me choose</option>
          </select>
          <CaretDown size={16} weight="bold" aria-hidden/>
        </label>
        <label>Weight <span>(optional)</span>
          <input name="weight" maxLength={60} placeholder="e.g. 850 kg"/>
        </label>
      </>}
      <label className="request-note">{quote?<>Cargo details <span>(optional)</span></>:'Message'}
        <textarea name="message" rows={quote?3:6} maxLength={2000} required={!quote}
          placeholder={quote?'What are you shipping? Include the size, dates and any handling needs.':'Tell us what you need help with.'}/>
      </label>
    </fieldset>
    {error && <p className="request-error" role="alert">{error}</p>}
    <div className="request-submit">
      <Button type="submit" disabled={pending}>{pending?'Saving…':quote?'Request a quote':'Submit enquiry'}</Button>
      <p><LockSimple size={17} aria-hidden/><span>Saved on this local server. No email is sent. <Link to="/privacy">Privacy</Link></span></p>
    </div>
  </form>
}

export default function RequestPage({type}){
  const quote = type === 'quote'
  const {search} = useLocation()
  return <section className="request-page">
    <div className="wrap request-layout">
      <div className="request-intro">
        <Label>{quote?'Get a quote':'Contact us'}</Label>
        <h1>{quote?<>Plan your <br/>shipment<span className="period">.</span></>:<>How can <br/>we help<span className="period">?</span></>}</h1>
        <p className="lead">{quote?
          'Share your route and cargo details. If you’re unsure which service fits, select “Help me choose”.':
          'Ask about a route, storage or an existing delivery. For a shipment enquiry, include your tracking number.'}</p>
        <div className="request-links">
          <TextLink to={quote?'/services':'/quote'}>{quote?'Compare services':'Get a quote'}</TextLink>
          <TextLink to={quote?'/contact':'/track'}>{quote?'Contact us':'Track shipment'}</TextLink>
        </div>
      </div>
      <div className="request-panel">
        <RequestForm key={type+search} type={type} search={search}/>
      </div>
    </div>
  </section>
}
