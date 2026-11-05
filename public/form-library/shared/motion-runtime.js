function createFormMotion({player,meta,perform,onState=()=>{},reduced=()=>false}){
 let state='ready',token=0,accepted=false,paused=false,abort=null,destroyed=false;
 const total=()=>Math.max(1,player.animationData?.op-player.animationData?.ip||player.totalFrames);
 const end=()=>total()-1,pending=()=>Math.round(end()*(meta.pendingAt||.58));
 const notify=(next,detail)=>{state=next;onState(next,detail)};
 function finish(){if(destroyed)return;player.loop=false;notify('complete',meta.workflow.after);player.goToAndStop(end(),true)}
 function startResult(){if(state==='error'||state==='ready'||destroyed)return;if(reduced()){finish();return}notify('resolving','Applying the confirmed result');if(!paused)player.goToAndPlay(Math.max(player.currentFrame,pending()),true)}
 function tick(){if(destroyed||paused)return;if(state==='acting'&&player.currentFrame>=pending()){if(accepted){startResult()}else{notify('waiting','Waiting for the action result');if(meta.mode==='process')player.goToAndPlay(Math.floor(end()*.16),true);else player.goToAndStop(pending(),true)}}else if(state==='waiting'&&meta.mode==='process'&&player.currentFrame>=pending()&&!accepted)player.goToAndPlay(Math.floor(end()*.16),true)}
 function complete(){if(state==='resolving'||state==='playing'&&!player.loop)finish()}
 player.addEventListener('enterFrame',tick);player.addEventListener('complete',complete);
 function reset(){token++;abort?.abort();abort=null;accepted=false;paused=false;player.loop=false;player.goToAndStop(0,true);notify('ready',meta.workflow.before)}
 async function run(){if(destroyed||['acting','waiting','resolving','playing','complete'].includes(state))return false;const current=++token;abort?.abort();abort=new AbortController();accepted=false;paused=false;
  if(meta.mode==='ambient'){player.loop=meta.loop!==false;notify('playing','Intentional identity loop');if(!reduced())player.goToAndPlay(0,true);else player.goToAndStop(end(),true);return true}
  player.loop=false;notify(reduced()?'waiting':'acting',meta.workflow.action);if(!reduced())player.goToAndPlay(0,true);else player.goToAndStop(0,true);
  try{const value=await perform({id:meta.id,action:meta.workflow.action,signal:abort.signal});if(current!==token||destroyed)return false;if(value?.ok===false)throw Error(value.message||'The action could not be completed.');accepted=true;if(state==='waiting')startResult();return true}
  catch(error){if(current!==token||destroyed)return false;player.loop=false;player.goToAndStop(0,true);notify('error',meta.failure||error.message||'The action failed. The original state is kept.');return false}
 }
 function inspect(progress){token++;abort?.abort();accepted=false;paused=true;player.loop=false;player.goToAndStop(Math.max(0,Math.min(1,progress))*end(),true);notify('inspecting','Frame inspection · no action submitted')}
 function pause(){paused=true;player.pause();notify(state,'Playback paused')}
 function resume(){paused=false;if(['acting','resolving','playing'].includes(state))player.play();else if(state==='waiting'&&accepted)startResult()}
 function destroy(){destroyed=true;token++;abort?.abort();player.removeEventListener?.('enterFrame',tick);player.removeEventListener?.('complete',complete)}
 return {run,reset,inspect,pause,resume,destroy,get state(){return state},get paused(){return paused},get busy(){return ['acting','waiting','resolving','playing'].includes(state)}};
}

function bindFormGesture(button,controller,meta,onHold=()=>{}){
 let timer=null,started=0,holding=false;
 const cancel=()=>{clearTimeout(timer);timer=null;holding=false;onHold(0)};
 const begin=()=>{if(controller.busy||controller.state==='complete'||holding)return;holding=true;started=Date.now();onHold(1);timer=setTimeout(()=>{holding=false;timer=null;onHold(0);controller.run()},meta.holdMs||800)};
 const click=()=>{if(meta.gesture!=='hold')controller.run()};
 const down=e=>{if(meta.gesture==='hold'&&e.button===0){button.setPointerCapture?.(e.pointerId);begin()}};
 const keydown=e=>{if(meta.gesture==='hold'&&[' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)begin()}};
 const keyup=e=>{if(meta.gesture==='hold'&&[' ','Enter'].includes(e.key)){e.preventDefault();cancel()}};
 button.addEventListener('click',click);button.addEventListener('pointerdown',down);button.addEventListener('pointerup',cancel);button.addEventListener('pointercancel',cancel);button.addEventListener('lostpointercapture',cancel);button.addEventListener('keydown',keydown);button.addEventListener('keyup',keyup);button.addEventListener('blur',cancel);
 return ()=>{cancel();button.removeEventListener('click',click);button.removeEventListener('pointerdown',down);button.removeEventListener('pointerup',cancel);button.removeEventListener('pointercancel',cancel);button.removeEventListener('lostpointercapture',cancel);button.removeEventListener('keydown',keydown);button.removeEventListener('keyup',keyup);button.removeEventListener('blur',cancel)};
}
