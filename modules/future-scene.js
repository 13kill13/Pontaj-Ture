/* A small, deterministic landscape. All layers are drawn locally at the display resolution. */
(() => {
  const cache=new Map();
  window.drawHorizon=(canvas,night=true)=>{
    if(!canvas)return;
    const w=1040,h=840,key=night?'night':'dawn';
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');
    if(cache.has(key)){c.drawImage(cache.get(key),0,0);return;}
    let seed=594931;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const gradient=(y0,y1,colors)=>{
      const g=c.createLinearGradient(0,y0,0,y1);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    };
    function circle(x,y,r,col){
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffffff00');
      circle(x,y,r,g);
    }
    function line(x,y,a,b,col,l=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=l;c.stroke();
    }
    function ridge(points,rough){
      const list=[];
      function split(x,y,a,b,k){
        if(a-x<2){list.push([x,y]);return;}
        const mx=(x+a)/2, my=(y+b)/2+(rnd()-.5)*k;
        split(x,y,mx,my,k*.63);split(mx,my,a,b,k*.63);
      }
      for(let i=1;i<points.length;i++)split(...points[i-1],...points[i],rough);
      list.push(points.at(-1));return list;
    }
    function fillPath(path,col){
      c.beginPath();for(const [x,y] of path)c.lineTo(x,y);
      c.closePath();c.fillStyle=col;c.fill();
    }
    c.fillStyle=gradient(0,525,night?['#131837','#363678','#7755c0','#bd83ce','#f4ac99']:['#222350','#554899','#cb779d','#ffa375','#ffce8c']);
    c.fillRect(0,0,w,h);
    const mx=665,my=201,R=night?93:106;
    glow(mx,my,355,night?'#c2b9ff85':'#ffe98894');
    for(let i=0;i<600;i++){
      const x=rnd()*w,y=rnd()*390,t=rnd();
      c.globalAlpha=rnd()*(1-y/410);
      circle(x,y,.4+t*1.65,'#fff9ec');
      if(t>.965){glow(x,y,11,'#e1ddff88');line(x-6,y,x+6,y,'#ffffff99');line(x,y-7,x,y+7,'#fff');}
    }
    c.globalAlpha=1;
    for(const rad of [153,232,315]){
      c.strokeStyle='#ffecff38';c.lineWidth=1;c.beginPath();c.arc(mx,my,rad,0,2*Math.PI);c.stroke();
    }
    for(const [ang,rad] of [[3.5,232],[5.98,153],[.4,315],[2.65,153]]){
      const x=mx+Math.cos(ang)*rad,y=my+Math.sin(ang)*rad;
      circle(x,y,4,'#fff3df');glow(x,y,15,'#ffd7bc8c');
    }
    glow(mx,my,R*1.9,'#feebff93');
    circle(mx,my,R,gradient(my-R,my+R,night?['#fff9ea','#eee2fd','#d8befb']:['#fffdda','#ffe69f','#ffcf98']));
    c.save();c.clip();
    for(let i=0;i<1400;i++){
      const x=rnd()*2-1,y=rnd()*2-1;
      circle(mx+x*R,my+y*R,rnd()**3*16,night?'#67468b0a':'#fffbe509');
    }
    c.restore();
    // Wisps of backlit cloud.
    for(let i=0;i<41;i++){
      const x=rnd()*1160-90,y=222+rnd()*185,b=rnd()*245;
      for(let j=0;j<20;j++){
        c.fillStyle=night?'#ffd3e414':'#ffeba01c';
        c.beginPath();c.ellipse(x+rnd()*b,y+rnd()*11,b*rnd()*.65,1+rnd()*4,-.052,0,7);c.fill();
      }
    }
    const mountain=(points,rough,top,bottom,ice)=>{
      const path=ridge(points,rough);
      fillPath([...path,[w,h],[0,h]],gradient(Math.min(...points.map(p=>p[1])),548,[top,bottom]));
      if(ice)for(let i=2;i<path.length-1;i++){
        const [x,y]=path[i],a=path[i-1];
        if(y<a[1])fillPath([a,[x,y],[x-rnd()*82,y+6+rnd()*82]],ice);
      }
      return path;
    };
    mountain([[0,299],[172,352],[327,288],[459,383],[515,351],[652,416],[765,367],[831,390],[953,290],[1040,360]],35,night?'#8069b0':'#b26892','#be83b0','#ffe3e123');
    mountain([[0,292],[108,337],[191,261],[246,325],[326,374],[349,361],[493,440],[551,422],[664,465],[750,417],[834,438],[965,341],[1040,353]],44,'#4e4b91','#a274ae','#ffc8ed25');
    mountain([[0,376],[124,347],[225,412],[321,432],[495,483],[633,506],[766,478],[945,397],[1040,385]],22,'#363674','#7362a1');
    function pine(x,y,len,color){
      c.fillStyle=color;c.fillRect(x-len*.014,y-len,len*.028,len*1.08);
      for(let i=1;i<16;i++){
        const mid=y-len+(i/16)*len,r=len*(.012+i*.009)*(.74+.46*rnd());
        fillPath([[x,mid-len*.21],[x-r,mid],[x-r*.28,mid-3],[x-r*.48,mid+4],[x,mid],[x+.6*r,mid+3],[x+.25*r,mid-3],[x+r,mid]],color);
      }
    }
    function wood(points,col,height){
      const path=ridge(points,12);
      fillPath([...path,[w,h],[0,h]],col);
      for(const [x,y] of path)if(rnd()<.48)pine(x,y+3,height*(.15+.88*rnd()),col);
    }
    wood([[0,433],[192,462],[345,502],[574,528],[731,509],[912,467],[1040,442]],'#37346b',31);
    // Water takes its colour from the sky.
    c.fillStyle=gradient(529,732,['#c486be','#6a5798','#292853']);c.fillRect(0,529,w,312);
    for(let i=0;i<1350;i++){
      const x=rnd()*w,y=530+rnd()*185;
      c.fillStyle=Math.abs(x-mx)<18+rnd()*(y-500)*1.25?'#ffdead67':'#473f7d49';
      c.fillRect(x,y,2+rnd()*54,1+rnd()*2);
    }
    wood([[0,424],[125,463],[354,574],[509,621],[674,706],[860,566],[1040,468]],'#23234e',75);
    wood([[0,441],[154,519],[237,562],[575,753],[763,679],[952,576],[1040,490]],'#151933',141);
    for(const x of [841,918,991,1020,87,17])pine(x,593,136+180*rnd(),'#0f142d');
    // Cabin with warm windows, tucked into the near bank.
    const bx=254,by=539;
    c.fillStyle='#14152c';c.fillRect(bx,by,91,50);
    fillPath([[bx-14,by],[bx+16,by-32],[bx+72,by-32],[bx+106,by+3]],'#14152c');
    c.fillRect(bx+57,by-49,8,24);
    for(let i=0;i<4;i++){const x=bx+9+i*19;c.fillStyle='#ffc085';c.fillRect(x,by+6,10,14);glow(x+5,by+10,26,'#ff934955');}
    wood([[0,498],[179,563],[425,630],[570,746],[780,705],[1040,545]],'#101426',46);
    const pixels=c.getImageData(0,0,w,h);
    for(let p=0;p<pixels.data.length;p+=4){
      const n=(rnd()-.5)*11;for(let j=0;j<3;j++)pixels.data[p+j]+=n;
    }
    c.putImageData(pixels,0,0);
    const copy=document.createElement('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(canvas,0,0);
    cache.set(key,copy);
  };
})();
