import {useEffect,useRef} from 'react'

// Camera tracks the cab. Project lane dashes along the road's vanishing line,
// while reflections travel around the hubs at the rolling speed of the wheels.
const wheels=[[592,786,23,29],[831,784,24,26],[1171,778,17,25],[1222,776,16,25],[1272,774,15,24]]
const roadStart=740
export default function Traffic({running}){
  const ref=useRef()
  const elapsed=useRef(0)
  useEffect(()=>{
    const canvas=ref.current
    if(!running || !canvas) return
    const c=canvas.getContext('2d')
    if(!c) return
    const road=c.createLinearGradient(0,850,1672,850)
    ;['#57525a','#635a59','#98877d','#98857c','#d5ba9f'].forEach((color,i)=>road.addColorStop(i/4,color))
    const shade=c.createLinearGradient(0,856,0,1020)
    shade.addColorStop(0,'#1e2430a0')
    shade.addColorStop(0.45,'#1e243000')
    shade.addColorStop(1,'#221d2015')
    const noise=Array.from({length:260},()=>[Math.random()*2200,856+Math.random()*174,30+Math.random()*350,Math.random()*1.5,Math.random()<.5?'#ffe6cf15':'#1a192520'])
    let id,then=performance.now()
    function frame(now){
      id=requestAnimationFrame(frame)
      if(now-then<1000/45) return
      elapsed.current+=Math.min(0.06,(now-then)/1000)
      then=now
      const time=elapsed.current
      c.setTransform(1,0,0,1,0,-roadStart)
      c.clearRect(0,roadStart,1672,201)
      c.save()
      c.transform(1,-.039,0,1,0,0)
      c.fillStyle=road
      c.fillRect(0,855,1672,164)
      c.fillStyle=shade
      c.fillRect(0,855,1672,164)
      for(const [x,y,len,w,color] of noise){
        c.fillStyle=color
        c.fillRect((x+time*1350*(y-670)/220)%2200-430,y,len,w)
      }
      const dash=c.createLinearGradient(0,0,820,0)
      dash.addColorStop(0,'#ffffff00')
      dash.addColorStop(.09,'#f5efe2df')
      dash.addColorStop(.88,'#fff9eddf')
      dash.addColorStop(1,'#ffffff00')
      for(let i=-1; i<2; i++){
        const x=(time*1360)%1570+1570*i
        c.save()
        c.translate(x,905)
        c.fillStyle=dash
        c.fillRect(0,0,820,7.5)
        c.restore()
      }
      c.restore()
      for(const [x,y,rx,ry] of wheels){
        c.save()
        c.translate(x,y)
        c.scale(rx,ry)
        c.rotate(-time*28)
        c.lineWidth=.16
        c.strokeStyle='rgba(255,245,228,0.2)'
        for(let j=0;j<3;j++){
          c.beginPath()
          c.arc(0,0,.91,j*2.094,j*2.094+1.2)
          c.stroke()
        }
        c.restore()
      }
    }
    frame(then+25)
    return ()=>cancelAnimationFrame(id)
  },[running])
  return <canvas className="traffic" ref={ref} width="1672" height="201" aria-hidden/>
}
