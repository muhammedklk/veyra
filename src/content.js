import {TruckTrailer, Boat, AirplaneTilt, Warehouse, Storefront, Factory, Circuitry, TShirt} from './icons'

export const services = [
  {
    id:'road', name:'Road freight', Icon:TruckTrailer, homeImage:'forest', detailAlt:'A white truck with an orange trailer rounding a coastal bend',
    summary:'Full trucks and shared loads, from the loading dock to your customer’s door.',
    intro:'Book a dedicated vehicle for a full load or share trailer space for a few pallets. We plan around your loading hours, site access and delivery window.',
    options:[
      ['Full truckload','Reserve an entire trailer for a direct journey with fewer handling points.'],
      ['Shared truckload','Combine palletised goods with other consignments on the same route.'],
      ['Local distribution','Schedule collections, multi-stop deliveries and the final leg from a port or warehouse.']
    ],
    prepare:'Tell us how many pallets you have, how high they can stack and whether either site needs a tail lift.',
    faq:['Can I send a single pallet?', 'Yes. Choose road freight and include the pallet dimensions and collection postcode. We’ll check shared capacity on your route.']
  },
  {
    id:'ocean', name:'Ocean freight', Icon:Boat, homeImage:'sea-deck', detailAlt:'A container ship alongside orange gantry cranes at the port',
    summary:'Full or shared containers with coordinated port transfers and inland delivery.',
    intro:'Move large or regular shipments across oceans. We connect sailing schedules with collection, port handling and onward road transport.',
    options:[
      ['Full container load','Keep a container dedicated to your goods from stuffing through to arrival.'],
      ['Less than container load','Share space and pay for the volume your cargo occupies on a consolidated sailing.'],
      ['Port transfers','Coordinate container pickup, terminal cut-offs and delivery to the receiving warehouse.']
    ],
    prepare:'Send the cargo volume, gross weight, pickup address and preferred sailing date, plus your destination port or delivery address.',
    faq:['When should I book a sailing?', 'Share your cargo-ready date as soon as you have it. We can compare departures and confirm the terminal cut-off before you commit.']
  },
  {
    id:'air', name:'Air freight', Icon:AirplaneTilt, homeImage:'airport', detailAlt:'A cargo loader raised to the door of a freighter',
    summary:'Priority shipments and scheduled air cargo for time-sensitive deliveries.',
    intro:'When a production line needs a part or a launch date is fixed, we work back from the deadline to find the right flight and ground connections.',
    options:[
      ['Priority uplift','Book available space on the earliest suitable flight for urgent shipments.'],
      ['Consolidated air cargo','Group routine consignments on scheduled flights to balance cost and transit time.'],
      ['Airport to door','Link flight arrival with airport collection and a booked delivery appointment.']
    ],
    prepare:'Provide the number of pieces, packed dimensions, weight per piece, contents and latest acceptable arrival date.',
    faq:['What if my cargo contains batteries?', 'Mention batteries and other restricted items before booking. We’ll review the shipment with the carrier and confirm what documentation it requires.']
  },
  {
    id:'warehouse', name:'Warehousing', Icon:Warehouse, homeImage:'warehouse', detailAlt:'A forklift moving goods in a distribution centre',
    summary:'Storage, inventory checks and order fulfilment close to your customers.',
    intro:'Hold stock between journeys or use a distribution hub for regular orders. Our team organises receiving, storage and dispatch around your sales cycle.',
    options:[
      ['Inbound checks','Match incoming quantities to your packing list and record exceptions before shelving.'],
      ['Flexible storage','Reserve racking or floor space to suit your inventory and seasonal demand.'],
      ['Pick and pack','Prepare orders, apply labels and group cartons by carrier and dispatch time.']
    ],
    prepare:'Include preferred storage location, pallet count, storage period, expected order volume and any special handling requirements.',
    faq:['Can storage be combined with freight?', 'Yes. Add the incoming route and outbound destinations to your request so that storage and transport can be planned together.']
  }
]

export const industries = [
  { id:'retail', name:'Retail & e-commerce', Icon:Storefront, service:'warehouse', text:'Replenish stores, dispatch online orders and handle returns from the same pool of stock.', details:['Inventory by SKU','Store delivery slots','Returns consolidation'] },
  { id:'manufacturing', name:'Manufacturing', Icon:Factory, service:'road', text:'Schedule raw materials and finished goods around production shifts and receiving hours.', details:['Supplier collections','Line-side deliveries','Oversize load planning'] },
  { id:'technology', name:'Technology', Icon:Circuitry, service:'air', text:'Move electronics, components and urgent replacements with a clear record of each handover.', details:['Priority flight options','Serial number checks','Secure handovers'] },
  { id:'fashion', name:'Fashion & apparel', Icon:TShirt, service:'ocean', text:'Combine seasonal ocean shipments with smaller replenishment orders for launches and peak weeks.', details:['Seasonal stock planning','Carton labelling','Split shipments'] }
]

export const steps = [
  {
    title:'Plan the route', backdrop:'terminal', image:'route-planning',
    text:'Share the pickup point, destination and cargo details. We compare routes and confirm the cost and timing with you.',
    to:'/quote', action:'Request a quote'
  },
  {
    title:'Collect the cargo', backdrop:'pickup', image:'cargo-check',
    text:'Your driver checks the load against the booking and records the condition of the goods at pickup.',
    to:'/services', action:'Compare services'
  },
  {
    title:'Follow the journey', backdrop:'transit', image:'journey-tracking',
    text:'A shipment reference connects the milestones from departure through each terminal and transfer.',
    to:'/track', action:'Track shipment'
  },
  {
    title:'Confirm delivery', backdrop:'handover', image:'delivery-confirmed',
    text:'The receiving team checks the cargo and signs for it. You get a record of the final handover.',
    to:'/contact', action:'Contact us'
  }
]

export const environmental = [
  ['Combine smaller loads','Group compatible shipments together so fewer vehicles travel with unused space.'],
  ['Plan the return trip','Match inbound freight with outbound pickups to reduce empty kilometres.'],
  ['Choose the right mode','Where delivery windows allow, compare sea and road routes with priority air freight.'],
  ['Reuse packaging','Work with receivers to recover pallets and reusable transit crates on repeat routes.']
]

export const companyLinks = [['About Veyra','/about'],['How it works','/process'],['Sustainability','/sustainability'],['Contact us','/contact']]
export const servicePath = id => '/services/' + id
export const photo = id => '/images/' + id + '.webp'
