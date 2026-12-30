// TLCC student interface. Only known interface strings are translated.
(() => {
  const supportedLevels = [1, 2]; // A1.1 and A1.2. Higher-level material stays in English.
  const url = new URL(location.href);
  const home = url.pathname === '/';
  const id = url.searchParams.get('audio') || url.pathname.slice(1);
  if (!home && !supportedLevels.includes(Number(id.match(/^L(\d+)-/i)?.[1]))) return;
  const key = 'tlcc-interface-language';
  let spanish = navigator.language.toLowerCase().startsWith('es');
  try {const saved = localStorage.getItem(key); if (saved) spanish = saved === 'es';} catch {}
  const dictionary = new Map("Audio Library|Audios\nClassroom Activities|Actividades de clase\nExtra Practice|Práctica extra\nEnglish Practice|Práctica de inglés\nLearn • Practice • Improve|Aprende • Practica • Mejora\nPractice English. Build confidence.|Practica inglés con confianza.\nChoose a recording, a classroom activity or extra practice to review what you learn in class.|Elige un audio, una actividad de clase o una práctica extra para repasar lo que aprendiste.\n▶ Play activity|▶ Iniciar actividad\n▶ Listen now|▶ Escuchar\nClassroom tip:|Consejo para la clase:\nSay each answer aloud before you select it or type it. You can play again to improve your score.|Di cada respuesta en voz alta antes de elegirla o escribirla. Puedes repetir la actividad para mejorar tu puntuación.\nTLCC Interactive English Practice · Made for independent review and classroom activities|TLCC · Práctica interactiva de inglés para repasar por tu cuenta o en clase\nNo resources in this category yet.|Todavía no hay materiales en esta sección.\nListening practice|Práctica de comprensión auditiva\nSpeed|Velocidad\nPlayback|Reproducción\nRecording position|Posición del audio\nBack 10 seconds|Retroceder 10 segundos\nPlay|Reproducir\nPause|Pausa\nReplay from start|Reproducir desde el inicio\nVolume|Volumen\nMute|Silenciar\nUnmute|Activar sonido\nRead the transcript|Leer la transcripción\nHide the transcript|Ocultar la transcripción\nHide transcript|Ocultar transcripción\nShow transcript|Ver transcripción\nEnglish Practice ↗|Práctica de inglés ↗\nListen to Jack and Emma. Where does Emma live? What about Paul?|Escucha a Jack y a Emma. ¿Dónde vive Emma? ¿Y Paul?\nSay your answer aloud before clicking!|¡Di tu respuesta en voz alta antes de hacer clic!\nTLCC Interactive English Practice · Say the complete answer aloud after each question.|TLCC · Di la respuesta completa en voz alta después de cada pregunta.\nPlay slowly|Escuchar despacio\nPlay number|Escuchar el número\nDigits (e.g. \"23\")|Cifras (ej. \"23\")\nWords (e.g. \"twenty-three\")|Palabras (ej. \"twenty-three\")\nListen and type the number in digits.|Escucha y escribe el número con cifras.\nListen and type the number in words.|Escucha y escribe el número con palabras en inglés.\nHint|Pista\nSkip|Saltar\nCheck|Revisar\nTens only|Solo decenas\nTeens vs. tens|Del 13 al 19 y decenas\nNew round|Nueva ronda\nMatch the phrases to the pictures.|Relaciona las frases con las imágenes.\nDrag a phrase or tap a phrase and a picture.|Arrastra una frase o toca una frase y luego una imagen.\nPhrases|Frases\nLook at the picture. What can you see?|Mira la imagen. ¿Qué ves?\nChoose the word|Elige la palabra\nType the word|Escribe la palabra\nQuick round · 10|Ronda rápida · 10\nAll 23 words|Las 23 palabras\nChoose the correct word or phrase.|Elige la palabra o frase correcta.\nType the word or phrase.|Escribe la palabra o frase.\nAll activities|Todas las actividades\nSpeak|Hablar\nMultiple choice|Opción múltiple\nWrite|Escribir\nHour hand|Manecilla de la hora\nMinute hand|Minutero\nSay the time aloud. Then check your answer.|Di la hora en voz alta. Después revisa tu respuesta.\nNew time|Otra hora\nShow answer|Ver respuesta\nHide answer|Ocultar respuesta\nChoose the correct way to say the time.|Elige la forma correcta de decir la hora.\nWrite the time in numbers or words.|Escribe la hora con números o palabras en inglés.\nMatch each profession with what the person does.|Relaciona cada profesión con lo que hace la persona.\nChoose a profession and an activity.|Elige una profesión y una actividad.\nProfessions|Profesiones\nActivities|Actividades\nSay the full sentence. Then choose in, on or at.|Di la oración completa. Luego elige in, on o at.\nSay the full sentence. Then choose|Di la oración completa. Luego elige\nTake turns with a partner. Ask and answer the follow-up question.|En parejas, túrnense para hacer y responder la pregunta adicional.\nChoose|Elegir\nRestart|Reiniciar\nLook at the temperature and the picture.|Observa la temperatura y la imagen.\nSay the whole sentence aloud.|Di la oración completa en voz alta.\nTemperature guide|Guía de temperaturas\nTemperature|Temperatura\nWeather|Clima\nRead the clue. Choose the correct possessive pronoun.|Lee la pista. Elige el pronombre posesivo correcto.\nGrammar help|Ayuda de gramática\nType the missing possessive adjective or pronoun.|Escribe el adjetivo o pronombre posesivo que falta.\nCheck answer|Revisar respuesta\nLook at the office. Complete each sentence or question.|Observa la oficina. Completa cada oración o pregunta.\nChoose the answer|Elige la respuesta\nType the answer|Escribe la respuesta\nNew office|Otra oficina\nChoose the full answer.|Elige la respuesta completa.\nLook at each picture. Where are the objects?|Observa cada imagen. ¿Dónde están los objetos?\nChoose the missing preposition.|Elige la preposición que falta.\nPrepositions of place|Preposiciones de lugar\nUse the present continuous.|Usa el presente continuo.\nBuild with tiles|Ordenar fichas\nAll four forms|Las cuatro formas\nAffirmative|Afirmativa\nNegative|Negativa\nYes/no questions|Preguntas de sí o no\nYes/no question|Pregunta de sí o no\nOpen questions|Preguntas abiertas\nOpen question|Pregunta abierta\nBuild the question. Finish with the ? tile.|Forma la pregunta. Termina con la ficha de signo de interrogación (?).\nYour question|Tu pregunta\nYour sentence|Tu oración\nYour answer|Tu respuesta\nTap the tiles in order. Tap a chosen tile to remove it.|Toca las fichas en orden. Toca de nuevo una ficha para quitarla.\nUse all the tiles.|Usa todas las fichas.\nWrite the ordinal. Listen and repeat.|Escribe el número ordinal. Escucha y repite.\nCardinal number|Número cardinal\nType either form, for example 21st or twenty-first.|Escribe cualquiera de las dos formas, por ejemplo 21st o twenty-first.\nType either form, for example|Escribe cualquiera de las dos formas, por ejemplo\nOrdinal number help|Ayuda con los ordinales\nYour ordinal number|Tu número ordinal\n1 · Meaning|1 · Significado\n2 · Word order|2 · Orden de las palabras\nHow often does this happen?|¿Con qué frecuencia sucede esto?\nEach tick shows a day when this happened. Choose the best adverb.|Cada marca indica un día en que sucedió. Elige el adverbio más adecuado.\nPut the words in order.|Ordena las palabras.\nPut the adverb in the middle of the sentence. Tap each tile to move it.|Coloca el adverbio en medio de la oración. Toca cada ficha para moverla.\nType your answer|Escribe tu respuesta\nType one word|Escribe una palabra\nType the time|Escribe la hora\nMissing word|Palabra que falta\nPractice mode|Modo de práctica\nAnswer mode|Modo de respuesta\nRound length|Duración de la ronda\nPractice range|Rango de práctica\nNumber range|Rango de números\nQuestions completed|Preguntas completadas\nMatches completed|Pares completados\nPictures completed|Imágenes completadas\nPractice focus|Tema de práctica\nNext|Siguiente\nNext question|Siguiente pregunta\nNext picture|Siguiente imagen\nNext clock|Siguiente reloj\nNext number|Siguiente número\nSee results|Ver resultados\nSee review|Ver repaso\nReview|Repaso\nReview your sentences|Repasa tus oraciones\nPlay again|Volver a jugar\nTry again|Intentar de nuevo\nTry again.|Inténtalo de nuevo.\nTry again!|¡Inténtalo de nuevo!\nCorrect!|¡Correcto!\nCorrect! Read it aloud.|¡Correcto! Lee en voz alta.\nCorrect! Say it aloud.|¡Correcto! Dilo en voz alta.\nNot quite.|Casi.\nNot quite!|¡Casi!\nWell done!|¡Muy bien!\nGreat work!|¡Muy bien!\nGreat work! Read the phrases aloud.|¡Muy bien! Lee las frases en voz alta.\nGreat work! You got them all.|¡Muy bien! Acertaste todas.\nType your answer first.|Primero escribe tu respuesta.\nType an answer first.|Primero escribe una respuesta.\nType one word first.|Primero escribe una palabra.\nListen again|Escuchar de nuevo\nListen to the correct answer.|Escucha la respuesta correcta.\nNow repeat it aloud.|Ahora repítelo en voz alta.\nSay it aloud.|Dilo en voz alta.\nAnswer:|Respuesta:\nScore|Puntos\nQuestion|Pregunta\nPicture|Imagen\nLevel|Nivel\nSession|Sesión\nSlide|Diapositiva\nEnglish|Inglés".split('\n').map(line => {
    const [a,b] = line.split('|'); return [a.toLowerCase(),b];
  }));
  const descriptions = {
  "Practice do / does, don't / doesn't, and live / lives in 10 quick questions. Get instant feedback and try again.": "Practica do / does, don’t / doesn’t y live / lives con 10 preguntas. Revisa tus respuestas y vuelve a intentarlo.",
  "Where do Emma and her brother live? Listen to the conversation, then check the transcript.": "¿Dónde viven Emma y su hermano? Escucha la conversación y lee la transcripción.",
  "Listen to 10 numbers and type each one in digits or words. Play them slowly or try missed numbers again.": "Escucha 10 números y escríbelos con cifras o palabras. Puedes escucharlos despacio o repetir los que fallaste.",
  "Match 14 phrases to pictures. Practice this, that, these and those for things near and far.": "Relaciona 14 frases con imágenes. Practica this, that, these y those para señalar objetos cercanos y lejanos.",
  "Look at the pictures and read the clues. Choose the correct possessive pronoun in 12 questions.": "Observa las imágenes y lee las pistas. Elige el pronombre posesivo correcto en 12 preguntas.",
  "Complete 10 sentences with a possessive adjective or pronoun. Try a new mix each round.": "Completa 10 oraciones con un adjetivo o pronombre posesivo. Cada ronda es diferente.",
  "Look at each picture and choose or type the word. Try 10 questions or practice all 23 office words.": "Mira cada imagen y elige o escribe la palabra. Practica con 10 preguntas o con las 23 palabras de la oficina.",
  "Look at the office and practice there is and there are. Choose or type your answers to 12 questions.": "Observa la oficina y practica there is y there are. Elige o escribe tus respuestas a 12 preguntas.",
  "Where are the office objects? Practice prepositions of place with 12 illustrated questions.": "¿Dónde están los objetos de la oficina? Practica las preposiciones de lugar con 12 imágenes.",
  "Build or type present continuous sentences. Practice affirmative and negative statements, yes/no questions and open questions.": "Forma o escribe oraciones en presente continuo. Practica afirmaciones, negaciones y dos tipos de preguntas.",
  "Write the ordinal as a number or in words. Listen to the pronunciation and repeat it aloud.": "Escribe el ordinal con cifras o palabras. Escucha la pronunciación y repite en voz alta.",
  "Read the clock. Say the time aloud, write it in numbers or words, or choose the correct phrase.": "Mira el reloj. Di la hora en voz alta, escríbela con números o palabras, o elige la frase correcta.",
  "Match each profession with what the person does. Say each complete sentence aloud.": "Relaciona cada profesión con lo que hace la persona. Di cada oración completa en voz alta.",
  "Read a work schedule, choose the best adverb, then put the words in order.": "Lee un horario de trabajo, elige el adverbio más adecuado y ordena las palabras.",
  "Choose in, on or at to complete each sentence. Then talk about your schedule with a partner.": "Completa cada oración con in, on o at. Después habla con un compañero sobre tu horario.",
  "Look at each photo and the temperature. Say a full sentence or choose both words to describe the weather.": "Observa cada foto y la temperatura. Di una oración completa o elige las dos palabras que describen el clima."
};
  const terms = {session:'Sesión',level:'Nivel',slide:'Diapositiva','extra practice':'Práctica extra',listening:'Comprensión auditiva',exercise:'Ejercicio','grammar & speaking':'Gramática y conversación','listening & writing':'Comprensión auditiva y escritura','grammar & vocabulary':'Gramática y vocabulario',vocabulary:'Vocabulario',question:'Pregunta',picture:'Imagen',numbers:'Números',dates:'Fechas',week:'Semana',score:'Puntos'};
  function translate(raw) {
    const text = raw.trim().replace(/\s+/g,' ');
    const core = text.replace(/^[↻←▶⟳]\s*|\s*[↻→↗]$/gu,'').trim();
    let result = dictionary.get(text.toLowerCase());
    if (!result && core && dictionary.has(core.toLowerCase())) result = text.replace(core,dictionary.get(core.toLowerCase()));
    if (!result && /^(level|session|extra practice|slide|a1\.\d|question|picture|score|numbers|dates|week)\b/i.test(text)) {
      result = text.replace(/\b(session|level|slide|extra practice|listening & writing|listening|exercise|grammar & speaking|grammar & vocabulary|vocabulary|question|picture|numbers|dates|week|score)\b/gi,w=>terms[w.toLowerCase()]).replace(/ of /g,' de ').replace(/ resources?$/,' · materiales');
    }
    if (!result) result = text.replace(/^(\d+) resources?$/,(_,n)=>n+(n==='1'?' material':' materiales'))
      .replace(/^(\d+) points?$/,(_,n)=>n+(n==='1'?' punto':' puntos'))
      .replace(/^(\d+) correct$/,'$1 aciertos').replace(/^(\d+) of (\d+) matched$/,'$1 de $2 pares')
      .replace(/^(\d+) out of (\d+) workdays$/,'$1 de $2 días de trabajo')
      .replace(/^Next( question| picture| number| clock)?\s*→$/,'Siguiente →');
    return result === text ? raw : raw.replace(raw.trim(),result);
  }
  const bar=document.createElement('div');
  bar.id='tlcc-language';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Idioma / Language');
  bar.innerHTML='<button type="button" lang="es">Español</button><button type="button" lang="en">English</button>';
  const style=document.createElement('style');
  style.textContent="#tlcc-language{display:flex!important;position:relative;isolation:isolate;width:max-content;max-width:100%;gap:3px;align-items:center;margin:10px auto 12px;padding:3px;border:1px solid #cbd9e8;border-radius:24px;background:#edf3f9;box-sizing:border-box;line-height:1}header.top #tlcc-language{margin:0}#tlcc-language button{all:unset;box-sizing:border-box;font:700 14px/1.2 system-ui,sans-serif;cursor:pointer;display:block;color:#193c62;text-align:center;padding:10px 16px;border-radius:22px;min-height:38px;background:transparent}#tlcc-language button[aria-pressed=true]{color:white;background:#193c62}#tlcc-language button:focus-visible{outline:3px solid #e91d56;outline-offset:2px}html[lang=es-MX] .library-tabs button{overflow-wrap:anywhere} @media(max-width:820px){header.top .wrap{flex-wrap:wrap}header.top .tag{display:none}}@media(max-width:520px){header.top .wrap{flex-direction:column;align-items:center;gap:8px;padding-block:12px}html[lang=es-MX] .library-tabs{grid-template-columns:.8fr 1.35fr 1fr}}";
  document.head.append(style);
  const header=home && document.querySelector('header.top .wrap');
  if(header) header.append(bar); else document.body.prepend(bar);
  const originals=new WeakMap();
  function apply(node,attr) {
    const old=originals.get(node)?.[attr];
    const value=attr==='text'?node.data:node.getAttribute(attr);
    if (!value || value.length>650) return;
    const source=old && old.shown===value ? old.source : value;
    const shown=spanish ? translate(source) : source;
    if(value===shown) return;
    if(!originals.has(node)) originals.set(node,{});
    originals.get(node)[attr]={source,shown};
    if(attr==='text') node.data=shown; else node.setAttribute(attr,shown);
  }
  const details=[];
  if(home) for(const p of document.querySelectorAll('.card-body p')) {
    const es=descriptions[p.textContent.trim()];
    if(typeof es==='string') details.push({p,es,nodes:[...p.childNodes]});
  }
  function walk(el) {
    if(el.nodeType===3) {apply(el,'text');return;}
    if(el.nodeType!==1 || el===bar || el.matches('script,style,textarea,code,svg,[id*=transcript i]:not(button),[class~=transcript]:not(button)')) return;
    for(const attr of ['placeholder','aria-label','title']) if(el.hasAttribute(attr)) apply(el,attr);
    for(const child of el.childNodes) walk(child);
  }
  const observer=new MutationObserver(records=>{
    if(!spanish) return;
    observer.disconnect();
    for(const r of records){
      if(bar.contains(r.target))continue;
      const parent=r.target.nodeType===3?r.target.parentElement:r.target;
      if(!parent || parent.closest('script,style,textarea,[id*=transcript i]:not(button)'))continue;
      if(r.type==='childList')for(const added of r.addedNodes)walk(added);
      else if(r.type==='attributes')apply(r.target,r.attributeName);
      else apply(r.target,'text');
    }
    observe();
  });
  function observe(){observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});}
  function render(){
    observer.disconnect();
    document.documentElement.lang=spanish?'es-MX':'en';
    bar.children[0].setAttribute('aria-pressed',String(spanish));
    bar.children[1].setAttribute('aria-pressed',String(!spanish));
    for(const {p,es,nodes} of details) p.replaceChildren(...(spanish?[es]:nodes));
    walk(document.body);
    if(spanish)observe();
  }
  for(const button of bar.children) button.onclick=()=>{
    spanish=button.lang==='es';
    try {localStorage.setItem(key,button.lang);} catch {}
    render();
  };
  window.addEventListener('pageshow',e=>{
    if(e.persisted) try {const value=localStorage.getItem(key);if(value){spanish=value==='es';render();}} catch {}
  });
  render();
})();
