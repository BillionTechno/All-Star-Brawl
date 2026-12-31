function beep(freq,duration=.09){
 if(!audio||audio.state!=='running')return
 let a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 a.type='triangle';a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(32,t+duration)
 v.gain.setValueAtTime(.22,t);v.gain.exponentialRampToValueAtTime(.001,t+duration);a.connect(v).connect(audio.destination);a.start();a.stop(t+duration)
}
$('sound').onclick=()=>{if(!audio)audio=new AudioContext();else if(audio.state==='running')audio.suspend();else audio.resume();$('sound').textContent=$('sound').textContent==='音效关'?'音效开':'音效关'}
