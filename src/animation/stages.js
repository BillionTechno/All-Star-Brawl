function field(n,t=elapsed,pan=0){
 g.save();g.imageSmoothingEnabled=false
 rect(0,0,1120,560,ink)
 const data=land[n]
 if(!data){
 if(maps[n])g.drawImage(maps[n],0,0,1120,560)
 g.restore();return
 }
 const {layers,waterfall}=data
 for(let j=0;j<layers.length;j++){
 let im=n===3&&j===2?waterfall[Math.floor(t*10)%waterfall.length]:layers[j]
 if(n===5&&j===4){
 for(let x=-24;x<1150;x+=48)g.drawImage(im,x,436,48,138)
 continue
 }
 let h=catalog.stages[n].height,w=Math.round(im.width*h/im.height)
 let y=catalog.stages[n].y
 if(n===0&&j===2){w=1192;h=529;y=-4}
 let x=Math.round((1120-w)/2+Math.sin(t*.24+j*.54)*(j+1)*2.3-pan*j*7)
 if(n===4&&j===1)x+=Math.round(Math.sin(t*.16)*55)
 if(n===5&&j===1)g.globalAlpha=.91+.09*Math.sin(t*3.4)
 if(n===4&&j===3)g.globalAlpha=.74+.24*Math.sin(t*1.3)
 if(n===5&&j===3)y-=30
 if(n===3&&j===2)x-=285
 if(n===0&&j<2)x-=Math.round(t*(2+j*3)%w)
 while(x>0)x-=w
 for(let u=x;u<1120;u+=w)g.drawImage(im,u,y,w,h)
 g.globalAlpha=1
 if(j===layers.length-1&&h+y<560){
 const edge=h+y
 for(let row=edge;row<560;row+=18)for(let u=x;u<1120;u+=w)g.drawImage(im,0,im.height-8,im.width,8,u,row,w,18)
 }
 }
 rect(0,0,1120,560,catalog.stages[n].tint)
 rect(0,390,1120,170,gradient(390,170,'#10082200','#08092032','#04051cc9'))
 for(let i=0;i<(n===0?18:39);i++){
 const u=t*(.6+i%7*.11),x=Math.floor((i*317+u*44+Math.sin(i+u)*9)%1140)-10
 let y=Math.floor((u*59+i*51)%530)
 if(n===4||n===5)y=440-y
 if(n===0)rect(x,y,1,12,'#f5eaff4d')
 else if(n===4){g.strokeStyle='#92ffff80';g.strokeRect(x,y,2+i%4,2+i%4)}
 else rect(x,y,i%3+2,n===2?3:5,['','#ff9152cc','#ffffffde','#c7ff71a6','','#ffae3acc'][n])
 }
 g.restore()
}
