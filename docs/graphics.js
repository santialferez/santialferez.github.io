// Responsive line work. The three illustrations are decorative and remain still.
(() => {
  const {sin,cos,PI,exp,sqrt}=Math;
  const sq=x=>x*x;
  function paint(id,draw){
    const c=document.getElementById(id);
    const observer=new ResizeObserver(()=>{
      const {width:w,height:h}=c.getBoundingClientRect();
      if(!w||!h) return;
      const scale=Math.min(2.5,Math.max(1.5,devicePixelRatio));
      c.width=Math.floor(w*scale);
      c.height=Math.floor(h*scale);
      const g=c.getContext('2d');
      g.scale(scale,scale);
      let seed=412;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      const dot=(x,y,r,color)=>{
        g.fillStyle=color;
        g.beginPath();
        g.arc(x,y,r,0,2*PI);
        g.fill();
      };
      draw(g,w,h,rand,dot);
    });
    observer.observe(c);
  }

  paint('wave',(g,w,h,rand,dot)=>{
    const image=document.querySelector('.portrait-image');
    const scale=image.offsetWidth/2752;
    const pos=image.getBoundingClientRect().left;
    const center=pos+scale*1400;
    const narrow=w<761;
    const start=narrow?-h*.35:Math.max(w*.495,center-.67*h);
    const fade=x=>Math.min(1,Math.max(0,(x-start)/(h*.42)));
    const crimson=(a)=>'rgba(163,48,73,'+a+')';
    const line=(x,u)=>{
      const t=(x-center)/h;
      const slope=.48+.19*sin(4.95*t-.7+1.6*u)+.34*u*cos(4.2*t+.42)+.05*cos(7*t+u);
      return h*(slope+.06-.085*t);
    };
    // Two families of intersecting contours, sampled in screen coordinates.
    for(let i=0;i<58;i++){
      const u=i/57-.5;
      const grad=g.createLinearGradient(start,0,start+h*.48,0);
      grad.addColorStop(0,crimson(0));
      grad.addColorStop(1,crimson(.21+.125*cos(i*.145)));
      g.beginPath();
      for(let x=start;x<w+4;x+=3)g.lineTo(x,line(x,u));
      g.lineWidth=.72;g.strokeStyle=grad;g.stroke();
    }
    for(let i=0;i<58;i++){
      const u=i/57-.5;
      for(let x=start;x<w+4;x+=5.8){
        const t=(x-center)/h;
        const y=h*(.575+.165*sin(5.1*t+.6+u*1.5)-.415*u+.055*cos(5.1*t+u*2)-.08*t);
        dot(x,y,.74,crimson(.52*fade(x)*(.74+.25*cos(i*.12))));
      }
    }
    for(let i=0;i<1950;i++){
      const x=start+(w-start)*rand(),y=line(x,rand()-.5)+(rand()-.5)*h*.86;
      dot(x,y,rand()**3*1.52+.22,crimson((.15+.34*rand())*fade(x)));
    }
    // Keep the decorative strands behind the silhouette of the portrait.
    g.globalCompositeOperation='destination-out';
    g.translate(pos,image.getBoundingClientRect().top-image.parentNode.getBoundingClientRect().top);g.scale(scale,scale);
    const outline=new Path2D('M716 2450 L735 1990 Q746 1620 840 1500 Q872 1420 1071 1345 L1076 1390 L1113 1390 L1140 1245 Q1009 1180 950 948 Q846 758 914 761 Q739 263 1168 235 Q1565 192 1584 623 Q1673 659 1574 900 L1577 980 Q1632 1063 1728 1134 C1870 1256 2072 1190 2256 1399 Q2436 1560 2396 1786 Q2436 2070 2407 2450Z');
    g.lineWidth=15;g.strokeStyle='#000';g.stroke(outline);g.fillStyle='#000';g.fill(outline);
  });

  paint('model-art',(g,w,h,rand,dot)=>{
    const cx=w*.855,cy=h*.54,r=Math.min(w*.276,h*.52);
    const points=[];
    for(let i=0;i<160;i++){
      const t=i*2.39996, z=1-(2*i+1)/160, radius=sqrt(1-z*z)*(.82+.21*rand());
      points.push([cx+r*radius*cos(t),cy+r*radius*sin(t),z]);
    }
    points.sort((a,b)=>a[2]-b[2]);
    for(const [x,y,z] of points){
      for(const [nx,ny,nz] of points){
        if(z<nz || sq(nx-x)+sq(ny-y)+sq((z-nz)*r)>.26*r*r) continue;
        g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);
        g.strokeStyle='rgba(99,70,168,'+(.34+z*.22)+')';
        g.lineWidth=.75;g.stroke();
      }
      const m=(1+z)*.5;
      dot(x,y,1.3+m*(1.3+rand()*2.2),'rgba(95,65,161,'+(.25+.7*m)+')');
    }
    for(let i=0;i<90;i++)dot(cx+r*(rand()-.5)*2.65,rand()*h,rand()*1.25,'#7760ac75');
  });

  paint('ocean-art',(g,w,h,rand,dot)=>{
    const fade=g.createLinearGradient(w*.34,0,w,0);
    fade.addColorStop(0,'#378fa900');fade.addColorStop(.6,'#2283a5bb');fade.addColorStop(1,'#196083');
    for(let i=0;i<70;i++){
      const u=i/70; const drops=[];
      g.beginPath();
      for(let x=w*.29;x<w+3;x+=1.2){
        const v=x/w;
        const y=h*(1.19-.53*u-.48*v+.21*sin(v*9+1.5*u+1.9)-.31*exp(-sq((v-.95+u*.16)*10))+.07*cos(v*19+u*2));
        g.lineTo(x,y);
        if(i%4===0&&rand()<.11)drops.push([x,y-rand()**2*.42*h,.35+rand()**3*1.15]);
      }
      g.strokeStyle=fade;g.lineWidth=.9;g.stroke();
      for(const [x,y,r] of drops)dot(x,y,r,fade);
    }
    for(let i=0;i<50;i++){
      const u=i/50;
      g.beginPath();
      for(let x=w*.36;x<w+3;x+=1.8){
        const v=x/w;
        const y=h*(1.3-.43*u-.46*v+.19*cos(v*11+u*1.85+1));
        g.lineTo(x,y);
      }
      g.lineWidth=.83;g.strokeStyle=fade;g.stroke();
    }
  });
})();
