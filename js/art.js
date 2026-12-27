const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
function art(seed,col,cat){const r=rnd(seed*97+13),P=PAL[col]||PAL['رمادي'],c=()=>P[r()*P.length|0];
 let s=`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><filter id="b${seed}"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="400" height="300" fill="${cat=='فحم ورصاص'?'#e8e6e1':P[cat=='ألوان مائية'?3:0]}"/>`;
 const n={'ألوان مائية':14,'رسم رقمي':22,'فن تجريدي':18}[cat]||40;
 for(let i=0;i<n;i++){const x=r()*400,y=r()*300,k=c();
  if(cat=='ألوان مائية')s+=`<circle cx="${x}" cy="${y}" r="${40+r()*60}" fill="${k}" opacity=".45" filter="url(#b${seed})"/>`;
  else if(cat=='رسم رقمي')s+=`<polygon points="${x},${y} ${x+r()*120},${y+r()*60} ${x+r()*60-30},${y+r()*120}" fill="${k}" opacity=".8"/>`;
  else if(cat=='فن تجريدي')s+=r()<.5?`<rect x="${x}" y="${y}" width="${20+r()*120}" height="${20+r()*90}" fill="${k}" opacity=".85"/>`:`<circle cx="${x}" cy="${y}" r="${10+r()*50}" fill="${k}" opacity=".85"/>`;
  else if(cat=='فحم ورصاص')s+=`<path d="M${x} ${y}q${r()*80-40} ${r()*80-40} ${r()*120-60} ${r()*60-30}" stroke="#333" stroke-width="${.5+r()*3}" fill="none" opacity=".5"/>`;
  else s+=`<path d="M${x} ${y}q${r()*60} ${r()*40-20} ${r()*90} ${r()*30-15}" stroke="${k}" stroke-width="${6+r()*10}" stroke-linecap="round" fill="none" opacity=".9"/>`;}
 return s+'</svg>'}
