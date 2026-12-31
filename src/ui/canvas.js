const $=id=>document.getElementById(id),cv=document.querySelector('canvas'),g=cv.getContext('2d'),mode=$('mode'),dark='#110e24',white='#fff9ed',floor=466
g.scale(2,2)
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function poly(color,...p){g.fillStyle=color;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function oval(x,y,w,h,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
function stroke(color,w,...p){g.strokeStyle=color;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function txt(s,x,y,size,color=white,align='center',italic=true){
 g.fillStyle=color;g.textAlign=align;g.font=size+'px Arc,Microsoft YaHei,sans-serif';g.fillText(s,x,y)
}
function gradient(y,h,...colors){let a=g.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
const gold='#ffda52',ink='#090c20',red='#ff435b',blue='#43d9ff'
const side=i=>i?blue:red
const label=i=>i?dual()?'2P':lab()?'木桩':'CPU':'1P'
function small(s,x,y,size,c=white,align='center'){
 g.font=size+'px Press,monospace';g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y)
}
function panel(x,y,w,h,c,cut=9){
 poly(c,x+cut,y,x+w,y,x+w-cut,y+h,x,y+h)
}
function clip(x,y,w,h){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
}
function glow(x,y,r,c){
 const a=g.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,a)
}
