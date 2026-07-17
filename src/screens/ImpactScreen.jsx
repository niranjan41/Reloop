import { useApp } from '../context/AppContext.jsx'
import { useRouter } from '../App.jsx'

const COL={Donation:'#3B82F6',Recycling:'#16A34A',Sell:'#F59E0B',Rent:'#8B5CF6'}
const BG={Donation:'#EFF6FF',Recycling:'#F0FDF4',Sell:'#FFFBEB',Rent:'#F5F3FF'}
const CO2={Donation:2.7,Recycling:3.6,Sell:2.2,Rent:1.5}
const H2O={Donation:2700,Recycling:1800,Sell:2000,Rent:1500}

export default function ImpactScreen() {
  const {disposals} = useApp()
  const {push} = useRouter()
  const total=disposals.length
  const co2=disposals.reduce((s,d)=>s+(CO2[d.channel?.category]||2.7),0)
  const water=disposals.reduce((s,d)=>s+(H2O[d.channel?.category]||2700),0)
  const counts={}
  disposals.forEach(d=>{const c=d.channel?.category||'Donation';counts[c]=(counts[c]||0)+1})
  const maxN=Math.max(...Object.values(counts),1)

  return (
    <div className="screen">
      <div className="scroll">
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'center',
          padding:'48px 20px 32px', background:'linear-gradient(160deg, #eef4ea 0%, #f5f1eb 100%)'
        }}>
          <div style={{
            width:180, height:180, borderRadius:'50%',
            background:'#3a6351', display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 20px 60px -12px rgba(43,69,48,0.4)'
          }}>
            <svg width="100" height="100" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <div className="impact-body">
          <div className="impact-count" style={{marginTop:-8}}>
            {total===0?'Start reloooping':`${total} garment${total!==1?'s':''} reloooped`}
          </div>

          {total>0&&(
            <div className="impact-stats-grid">
              <div className="istat"><div className="istat-v">{co2.toFixed(1)}</div><div className="istat-l">kg CO₂<br/>avoided</div></div>
              <div className="istat"><div className="istat-v">{water>=1000?`${(water/1000).toFixed(1)}K`:water}</div><div className="istat-l">litres water<br/>saved</div></div>
              <div className="istat"><div className="istat-v">{total}</div><div className="istat-l">items from<br/>landfill</div></div>
            </div>
          )}

          {total===0?(
            <div className="empty-state">
              <img src="https://cdn.undraw.co/illustration/happy-news_6lg3.svg" alt="" className="empty-il"/>
              <div className="empty-title">No disposals yet</div>
              <div className="empty-body">Scan your first garment to start tracking impact.</div>
              <button className="btn btn-green" style={{marginTop:16}} onClick={()=>push('Upload')}>Scan now →</button>
            </div>
          ):(
            <>
              <div className="bar-wrap">
                <div className="sect-label">By category</div>
                {Object.entries(counts).map(([cat,n])=>(
                  <div key={cat} className="bar-row">
                    <div className="bar-cat">{cat}</div>
                    <div className="bar-track"><div className="bar-fill" style={{width:`${(n/maxN)*100}%`,background:COL[cat]}}/></div>
                    <div className="bar-n" style={{color:COL[cat]}}>{n}</div>
                  </div>
                ))}
              </div>

              <div className="hist-wrap">
                <div className="sect-label">History</div>
                {disposals.map(d=>{
                  const cat=d.channel?.category||'Donation'
                  const date=new Date(d.completedAt).toLocaleDateString('en-IN',{day:'numeric',month:'short'})
                  return(
                    <div key={d.id} className="hist-row">
                      <div className="hist-dot" style={{background:COL[cat]}}/>
                      <div style={{flex:1}}>
                        <div className="hist-name">{d.analysis?.type||'Garment'} → {d.channel?.name}</div>
                        <div className="hist-meta">{d.analysis?.brand} · {d.analysis?.condition} · {date}</div>
                      </div>
                      <div className="hist-tag" style={{background:BG[cat],color:COL[cat]}}>{cat}</div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          <div className="context-card">
            <div className="context-title">India's textile problem</div>
            <div className="context-body">India generates <strong>4.8 million tonnes</strong> of textile waste per year — less than <strong>1%</strong> is recycled or reused. Reloop connects individuals to the existing but invisible disposal infrastructure.</div>
          </div>
        </div>
        <div style={{height:24}}/>
      </div>
    </div>
  )
}
