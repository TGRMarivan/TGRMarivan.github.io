/* One continuous surface; original artwork stays opaque, only outside colors fade. */
(() => {
  'use strict';
  const selector='#home .slide.slide--poster:is(:nth-child(4),:nth-child(5),:nth-child(6))';
  for(const slide of document.querySelectorAll(selector)){
    const link=slide.querySelector('.poster-open');
    const img=link?.querySelector('img');
    if(!img) continue;
    const canvas=document.createElement('canvas');
    canvas.className='tgr-continuous-poster';
    canvas.setAttribute('aria-hidden','true');
    let frame=0,last='';
    const render=()=>{
      frame=0;
      if(!img.complete||!img.naturalWidth)return;
      const box=link.getBoundingClientRect(),outer=slide.getBoundingClientRect();
      if(box.width<1||box.height<1||outer.width<1)return;
      const rtl=document.documentElement.dir!=='ltr';
      const ratio=Math.min(2,window.devicePixelRatio||1,1600/outer.width);
      const w=Math.round(outer.width*ratio),h=Math.round(box.height*ratio);
      const art=Math.min(w,Math.round(box.width*ratio)),ext=w-art;
      if(ext<2||h<2)return;
      const key=[w,h,art,rtl,img.currentSrc].join('|');
      if(last===key)return;
      try{
        const work=document.createElement('canvas');
        work.width=w;work.height=h;
        const c=work.getContext('2d',{willReadFrequently:true});
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        c.drawImage(img,rtl?0:ext,0,art,h);
        const edge=c.getImageData(rtl?art-1:ext,0,1,h).data;
        const sum=new Float64Array((h+1)*3);
        for(let y=0;y<h;y++)for(let k=0;k<3;k++)sum[(y+1)*3+k]=sum[y*3+k]+edge[y*4+k];
        const gradient=c.createImageData(ext,h);
        for(let d=0;d<ext;d++){
          const t=d/(ext-1),radius=Math.round(Math.pow(t,.8)*h*.045);
          const alpha=Math.pow(1-t*t*(3-2*t),1.5),x=rtl?d:ext-1-d;
          for(let y=0;y<h;y++){
            const lo=Math.max(0,y-radius),hi=Math.min(h,y+radius+1),p=(y*ext+x)*4;
            for(let k=0;k<3;k++)gradient.data[p+k]=(sum[hi*3+k]-sum[lo*3+k])/(hi-lo);
            gradient.data[p+3]=Math.round(255*alpha);
          }
        }
        c.putImageData(gradient,rtl?art:0,0);
        canvas.width=w;canvas.height=h;
        canvas.getContext('2d').drawImage(work,0,0);
        if(!canvas.isConnected)slide.append(canvas);
        canvas.dataset.edge='continuous';
        last=key;
      }catch(error){canvas.remove();last='';console.warn('Poster edge fallback',error);}
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(render);};
    img.addEventListener('load',schedule);
    if('ResizeObserver' in window)new ResizeObserver(schedule).observe(slide);
    else window.addEventListener('resize',schedule,{passive:true});
    new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['dir']});
    new MutationObserver(schedule).observe(slide,{attributes:true,attributeFilter:['class']});
    schedule();
  }
})();
