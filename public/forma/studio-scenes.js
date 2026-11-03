export const studioScenes=[
 {id:'sunlit',name:'Sunlit Studio',image:'assets/scene-sunlit.jpg',hemisphere:0xfff5dd,ground:0xa3a08d,ambient:1.7,sun:0xffe2b0,sunIntensity:2.5},
 {id:'after-hours',name:'After Hours',image:'assets/scene-after-hours.jpg',hemisphere:0xb5c8ee,ground:0x54536a,ambient:1.35,sun:0xffd59c,sunIntensity:1.8},
 {id:'garden',name:'Garden Studio',image:'assets/scene-garden.jpg',hemisphere:0xf1fff0,ground:0x8c9f85,ambient:1.9,sun:0xfff0d1,sunIntensity:2.15}
];
export const sceneById=id=>studioScenes.find(s=>s.id===id)||studioScenes[0];
export const scenePicker=id=>`<label class="scene-picker"><span>SCENE</span><select data-scene-select aria-label="Studio scene">${studioScenes.map((s,i)=>`<option value="${s.id}" ${s.id===id?'selected':''}>0${i+1} · ${s.name}</option>`).join('')}</select></label>`;
