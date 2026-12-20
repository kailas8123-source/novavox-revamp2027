function transitionShot(direction,duration){
 rig.className='tracking';
 if(compact.matches)return rig.animate([{opacity:0},{offset:.22,opacity:1},{offset:.78,opacity:1},{opacity:0}],{duration,fill:'both',easing:'ease-in-out'});
 const travel=direction*(innerWidth<760?18:29);
 const frame=(offset,x,opacity,scale)=>({offset,opacity,transform:'translate3d('+x+'vw,0,0) scale('+scale+')'});
 return rig.animate([frame(0,travel,0,1),frame(.29,travel*.22,.97,1),frame(.50,0,1,1.035),frame(.71,-travel*.22,.97,1),frame(1,-travel,0,1)],{duration,fill:'both'})
}
