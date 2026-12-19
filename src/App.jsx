import React, { useEffect, useRef, useState } from 'react';
import {
  MessageCircle, Video, Code2, FolderOpen, Settings, Plus, Paperclip,
  Send, Sparkles, FileText, Image as ImageIcon, Mic, Globe, Menu,
  X, Download, Trash2, ChevronDown, Cpu, Wrench, BookOpen, Search,
  CheckCircle2, AlertCircle, Loader2, Sun, Moon
} from 'lucide-react';

const NAV = [
  ['chat','AI Chat',MessageCircle], ['tools','Free tools',Wrench],
  ['skills','Skills library',BookOpen], ['files','File workspace',FolderOpen], ['video','Video tools',Video], ['code','Code studio',Code2], ['research','Research',Globe], ['settings','Settings',Settings]
];
const STARTERS = [
  ['Maintenance report','Create a clear maintenance report from my notes.'],
  ['Explain a document','Help me understand an uploaded document.'],
  ['Build a website','Help me build a responsive website with clean code.'],
  ['Improve my English','Correct my English and explain the mistakes simply.']
];

function localAnswer(prompt, files=[]){
 const q=prompt.trim(), low=q.toLowerCase();
 if(/\b(hi|hello|salam|assalam)\b/.test(low)) return 'Hello! I am Muqeet AI Studio running in local mode. I can help create maintenance reports, improve work messages, explain uploaded text, calculate values and guide you through practical tasks. No API key is used.';
 if(/\b(\d+(?:\.\d+)?)\s*(mm|cm|m|inch|inches|ft|feet)\s*(to|in)\s*(mm|cm|m|inch|inches|ft|feet)\b/i.test(q)){
  const m=q.match(/(\d+(?:\.\d+)?)\s*(mm|cm|m|inch|inches|ft|feet)\s*(?:to|in)\s*(mm|cm|m|inch|inches|ft|feet)/i), units={mm:.001,cm:.01,m:1,inch:.0254,inches:.0254,in:.0254,ft:.3048,feet:.3048};
  const v=Number(m[1])*units[m[2].toLowerCase()]/units[m[3].toLowerCase()]; return `${m[1]} ${m[2]} = ${Number(v.toFixed(5))} ${m[3]}.`;
 }
 if(/\b(calculate|what is|how much is)\b/.test(low)){const m=q.match(/(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)/);if(m){const a=Number(m[1]),b=Number(m[3]),v=m[2]==='+'?a+b:m[2]==='-'?a-b:m[2]==='*'?a*b:b===0?NaN:a/b;return Number.isFinite(v)?`The result is ${v}.`:'That calculation is not valid.';}return 'Use Free tools → Percentage calculator or Unit converter for accurate built-in calculations.';}
 if(/maintenance|work order|job report|housekeeping|inspection/.test(low)) return `MAINTENANCE / FACILITY REPORT\n\nSubject: ${q.replace(/^(please\s+)?(make|write|create)\s+(a\s+)?(maintenance\s+)?report\s*/i,'').slice(0,90)||'Maintenance activity'}\n\nObservation: ${files.length?files.join(', '):'Describe the issue or completed work here.'}\nAction taken: [Add the work completed]\nStatus: [Completed / Pending / Monitoring]\nRecommendation: [Add required follow-up]\n\nPrepared by: Maintenance Team\n\nTip: Add the building/room, asset name, date and clear before/after photos before sending.`;
 if(/correct|improve|rewrite|professional|english|sentence|grammar/.test(low)) return `Here is a clearer professional version:\n\n${q.replace(/^(please\s+)?(correct|improve|rewrite|make this professional)\s*[:,-]?\s*/i,'').replace(/\bi\b/g,'I').replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1')}\n\nLocal writing helper: check names, dates and technical details before sending. If you share the exact sentence, I can apply simple grammar and wording rules.`;
 if(files.length){const names=files.map(f=>f.name).join(', ');const extracted=files.map(f=>f.text||'').filter(Boolean).join('\n\n').slice(0,6500);if(extracted&&/summari[sz]e|extract|read|what.*(file|document)|explain/.test(low))return `Extracted text from ${names}:\n\n${extracted}\n\nThis is the extracted content, not an AI-generated interpretation. Check the original file for tables, images and formatting.`;return `I found ${files.length} attached file(s): ${names}. Supported documents can be extracted locally. Ask “extract and show the text” to display available text. This build does not have a large language model for complex interpretation.`;}
 return `I’m Muqeet AI Studio's offline assistant. I can run built-in tools without API keys, but this device-only version does not yet contain a powerful general-purpose language model.\n\nTry one of these:\n• “Create a maintenance report for Building 150 kitchen duct cleaning.”\n• “Convert 0.25 inch to mm.”\n• “Calculate 15% of 2400.”\n• “Make this message professional: …”\n• Open Free tools for calculators, report builder and text utilities.\n\nYour request: ${q}`;
}

function App(){
  const [tab,setTab]=useState('chat');
  const [mobileMenu,setMobileMenu]=useState(false);
  const [dark,setDark]=useState(true);
  const [prompt,setPrompt]=useState('');
  const [messages,setMessages]=useState([]);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [attachments,setAttachments]=useState([]);
  const [fileInfo,setFileInfo]=useState([]);
  const [history,setHistory]=useState(()=>JSON.parse(localStorage.getItem('muqeet-history')||'[]'));
  const [videoFile,setVideoFile]=useState(null);
  const [videoFormat,setVideoFormat]=useState('mp4');
  const [videoQuality,setVideoQuality]=useState('balanced');
  const [voiceStatus,setVoiceStatus]=useState('');
  const [videoStatus,setVideoStatus]=useState('');
  const [videoBusy,setVideoBusy]=useState(false);
  const fileInput=useRef(null);
  const messageEnd=useRef(null);

  useEffect(()=>{localStorage.setItem('muqeet-history',JSON.stringify(history.slice(-40)));},[history]);
  useEffect(()=>{messageEnd.current?.scrollIntoView({behavior:'smooth'});},[messages,busy]);

  function addMessage(role,content,extra={}) {
    setMessages(prev=>[...prev,{id:crypto.randomUUID(),role,content,...extra}]);
  }
  async function send(text=prompt){
    const value=text.trim(); if(!value||busy)return;
    const attached=attachments;
    addMessage('user',value,{files:attached.map(f=>f.name)});
    setPrompt('');setAttachments([]);setBusy(true);setNotice('');
    await new Promise(resolve=>setTimeout(resolve,180));
    const reply=localAnswer(value,attached.map(f=>({name:f.name,text:f.extractedText||''})));
    addMessage('assistant',reply,{provider:'Muqeet Local Engine',model:'Rule-based skills v1'});
    setBusy(false);setNotice('Offline mode: no API key, subscription or external AI request was used.');
  }
  async function processFiles(list){
    const arr=Array.from(list||[]);
    const processed=[];
    for(const f of arr){
      let extractedText='';
      const ext=f.name.split('.').pop().toLowerCase();
      try{
        if(ext==='txt'||ext==='csv'||ext==='md'||ext==='json') extractedText=(await f.text()).slice(0,30000);
        else if(['png','jpg','jpeg','webp'].includes(ext) && f.size <= 2*1024*1024){
          const bytes=new Uint8Array(await f.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
          f.imageBase64=btoa(binary);f.imageMime=f.type||'image/jpeg';extractedText='Image attached for visual analysis.';
        } else if(['png','jpg','jpeg','webp'].includes(ext)) extractedText='Image is larger than the 2 MB visual-analysis limit. Resize it and try again.';
        else if(ext==='xlsx'||ext==='xls'){
          const XLSX=await import('xlsx');
          const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
          extractedText=wb.SheetNames.map(n=>`Sheet: ${n}\n${XLSX.utils.sheet_to_csv(wb.Sheets[n])}`).join('\n').slice(0,30000);
        } else if(ext==='docx'){
          const mammoth=await import('mammoth');
          extractedText=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value.slice(0,30000);
        } else if(ext==='pptx'){
          const JSZip=(await import('jszip')).default;
          const zip=await JSZip.loadAsync(await f.arrayBuffer());
          const slides=Object.keys(zip.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort();
          let out='';for(const name of slides){const xml=await zip.files[name].async('text');out+=xml.replace(/<a:br\s*\/>/g,'\n').replace(/<\/a:p>/g,'\n').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"')+'\n';}
          extractedText=out.slice(0,30000);
        } else if(ext==='rtf'){
          extractedText=(await f.text()).replace(/\\'[0-9a-f]{2}/gi,' ').replace(/\\[a-z]+-?\d* ?/gi,' ').replace(/[{}]/g,' ').slice(0,30000);
        } else if(['mp4','mov','mkv','avi','webm','mp3','wav','m4a'].includes(ext)){
          extractedText='This media file is attached, but media transcription or video-content analysis is not enabled in this build. Use Video tools for conversion.';
        } else if(ext==='pdf'){
          const pdfjs=await import('pdfjs-dist');
          pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdfjs-dist/build/pdf.worker.min.mjs',import.meta.url).toString();
          const doc=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;
          let text='';
          for(let p=1;p<=Math.min(doc.numPages,20);p++){
            const page=await doc.getPage(p);const c=await page.getTextContent();
            text+=c.items.map(i=>i.str).join(' ')+'\n';
          }
          extractedText=text.slice(0,30000);
        }
      }catch(e){extractedText=`Text extraction failed: ${e.message}`;}
      processed.push(Object.assign(f,{extractedText}));
    }
    setAttachments(prev=>[...prev,...processed]);
    setFileInfo(prev=>[...prev,...processed.map(f=>({name:f.name,size:f.size,type:f.type,extracted:!!f.extractedText}))]);
  }
  function saveConversation(){
    if(!messages.length)return;
    setHistory(prev=>[{id:crypto.randomUUID(),title:messages.find(m=>m.role==='user')?.content.slice(0,50)||'Conversation',messages,created:new Date().toISOString()},...prev]);
    setNotice('Conversation saved on this device.');
  }
  function downloadText(name,text){
    const blob=new Blob([text],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);
  }
  function startVoice(){
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SpeechRecognition){setVoiceStatus('Voice dictation is not supported in this browser. You can use your iPhone keyboard microphone instead.');return;}
    const recognition=new SpeechRecognition();recognition.lang='en-US';recognition.interimResults=true;recognition.continuous=false;
    recognition.onresult=e=>{const text=Array.from(e.results).map(r=>r[0].transcript).join(' ');setPrompt(prev=>(prev?prev+' ':'')+text);};
    recognition.onerror=e=>setVoiceStatus(`Voice input: ${e.error}`);recognition.onend=()=>setVoiceStatus('');setVoiceStatus('Listening… speak now.');recognition.start();
  }
  async function convertVideo(){
    if(!videoFile){setVideoStatus('Choose a video first.');return;}
    if(videoFile.size > 250 * 1024 * 1024){setVideoStatus('This file is larger than the 250 MB safety limit. Try a shorter or smaller video, especially on iPhone.');return;}
    setVideoBusy(true);setVideoStatus('Loading the video conversion engine…');
    let ffmpeg;
    try{
      const [{FFmpeg},{toBlobURL,fetchFile}]=await Promise.all([import('@ffmpeg/ffmpeg'),import('@ffmpeg/util')]);
      ffmpeg=new FFmpeg();
      ffmpeg.on('progress',({progress})=>setVideoStatus(`Converting video… ${Math.max(0,Math.min(100,Math.round(progress*100)))}%`));
      const coreBase='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd';
      await ffmpeg.load({
        coreURL:await toBlobURL(`${coreBase}/ffmpeg-core.js`,'text/javascript'),
        wasmURL:await toBlobURL(`${coreBase}/ffmpeg-core.wasm`,'application/wasm')
      });
      const inputExt=(videoFile.name.split('.').pop()||'mp4').replace(/[^a-z0-9]/gi,'').toLowerCase();
      const inputName=`input.${inputExt||'mp4'}`;
      const outputName=`muqeet-converted.${videoFormat}`;
      setVideoStatus('Preparing video…');
      await ffmpeg.writeFile(inputName,await fetchFile(videoFile));
      let args=['-i',inputName,'-y'];
      const crf=videoQuality==='high'?'22':videoQuality==='small'?'32':'27';
      const bitrate=videoQuality==='high'?'2M':videoQuality==='small'?'500k':'1M';
      if(videoFormat==='mp4')args.push('-c:v','libx264','-preset','ultrafast','-crf',crf,'-c:a','aac','-b:a',videoQuality==='small'?'64k':'128k','-movflags','+faststart');
      else if(videoFormat==='webm')args.push('-c:v','libvpx','-deadline','realtime','-cpu-used','8','-b:v',bitrate,'-c:a','libvorbis');
      else if(videoFormat==='gif')args.push('-vf','fps=12,scale=640:-1:flags=lanczos','-loop','0');
      else if(videoFormat==='mp3')args.push('-vn','-c:a','libmp3lame','-b:a','128k');
      else if(videoFormat==='wav')args.push('-vn','-c:a','pcm_s16le');
      else throw new Error('This output format is not enabled. Choose MP4, WebM, GIF, MP3 or WAV.');
      args.push(outputName);
      setVideoStatus('Encoding… keep this page open.');
      await ffmpeg.exec(args);
      const data=await ffmpeg.readFile(outputName);
      const mime={mp4:'video/mp4',webm:'video/webm',gif:'image/gif',mp3:'audio/mpeg',wav:'audio/wav'}[videoFormat];
      const blob=new Blob([data],{type:mime});
      const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=outputName;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      setVideoStatus(`Done. Your converted file (${(blob.size/1024/1024).toFixed(2)} MB) has been downloaded.`);
      try{await ffmpeg.deleteFile(inputName);await ffmpeg.deleteFile(outputName);}catch{}
    }catch(e){
      const msg=String(e?.message||e);
      setVideoStatus(`Conversion failed: ${msg}. Try a shorter MP4 video or use a computer browser. Some iPhones may not have enough memory for large videos.`);
    }finally{try{ffmpeg?.terminate();}catch{}setVideoBusy(false);}
  }
  const activeTitle=NAV.find(n=>n[0]===tab)?.[1]||'AI Chat';

  return <div className={dark?'app dark':'app light'}>
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><div className="brand-mark">M</div><div><b>Muqeet AI</b><small>Studio workspace</small></div><button className="icon-btn close-menu" onClick={()=>setMobileMenu(false)}><X size={19}/></button></div>
      <button className="new-chat" onClick={()=>{setTab('chat');setMessages([]);setMobileMenu(false)}}><Plus size={17}/> New chat</button>
      <div className="nav-label">WORKSPACE</div>
      {NAV.map(([id,label,Icon])=><button key={id} className={`nav-item ${tab===id?'active':''}`} onClick={()=>{setTab(id);setMobileMenu(false)}}><Icon size={18}/>{label}</button>)}
      <div className="sidebar-bottom"><div className="local-note"><Sparkles size={16}/><div><b>Free-first workspace</b><small>Local tools work without AI credits.</small></div></div><small className="muted">Your projects are stored in this browser.</small></div>
    </aside>
    {mobileMenu&&<div className="scrim" onClick={()=>setMobileMenu(false)}/>}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn menu-btn" onClick={()=>setMobileMenu(true)}><Menu size={20}/></button><span>{activeTitle}</span></div><div className="top-actions"><span className="status-dot">●</span><span className="status-text">Free-first</span><button className="icon-btn" title="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>

      {tab==='chat'&&<section className="chat-layout">
        <div className="messages">
          {messages.length===0&&<div className="welcome"><div className="welcome-symbol"><Sparkles size={29}/></div><h1>What can I help you with?</h1><p>Your AI workspace for thinking, creating, learning and solving problems.</p><div className="starter-grid">{STARTERS.map(([title,desc])=><button key={title} className="starter" onClick={()=>setPrompt(desc)}><b>{title}</b><span>{desc}</span></button>)}</div><div className="welcome-hint"><Cpu size={15}/> No API keys · Original local skills · iPhone-first tools</div></div>}
          {messages.map(m=><div key={m.id} className={`message ${m.role}`}><div className="avatar">{m.role==='user'?'You':<Sparkles size={16}/>}</div><div className="bubble"><div className="message-text">{m.content}</div>{m.files?.length>0&&<div className="file-chips">{m.files.map(n=><span key={n}><FileText size={13}/>{n}</span>)}</div>}{m.provider&&<small className="muted">Answered by {m.provider}{m.model?` · ${m.model}`:''}</small>}</div></div>)}
          {busy&&<div className="message assistant"><div className="avatar"><Sparkles size={16}/></div><div className="bubble typing"><Loader2 className="spin" size={17}/> Thinking…</div></div>}
          <div ref={messageEnd}/>
        </div>
        <div className="composer-wrap">
          {notice&&<div className="notice"><AlertCircle size={14}/>{notice}<button onClick={()=>setNotice('')}>Dismiss</button></div>}
          {voiceStatus&&<div className="notice">{voiceStatus}</div>}{attachments.length>0&&<div className="attachments">{attachments.map((f,i)=><span key={i}>{f.name}<button onClick={()=>setAttachments(a=>a.filter((_,j)=>j!==i))}>×</button></span>)}</div>}
          <div className="composer">
            <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Message Muqeet AI…" rows={2}/>
            <div className="composer-tools"><div className="tool-left"><button className="tool-btn" onClick={()=>fileInput.current?.click()}><Paperclip size={17}/> Attach</button><button className="tool-btn" onClick={startVoice} title="Voice dictation"><Mic size={17}/></button><input ref={fileInput} type="file" multiple className="hidden" onChange={e=>processFiles(e.target.files)} accept=".pdf,.txt,.md,.csv,.json,.docx,.pptx,.xlsx,.xls,.rtf,.png,.jpg,.jpeg,.webp,.mp4,.mov,.mkv,.mp3,.wav"/></div><button className="send-btn" onClick={()=>send()} disabled={busy||!prompt.trim()}><Send size={16}/><span>Send</span></button></div>
          </div>
          <p className="disclaimer">Local tools can make mistakes. Check calculations, extracted text and maintenance instructions before using them.</p>
        </div>
      </section>}

      {tab==='video'&&<section className="page"><div className="page-heading"><div><h1>Video tools</h1><p>Prepare video files and choose an output format.</p></div><span className="pill green">Local-first</span></div><div className="panel"><label className="upload-zone"><Video size={32}/><b>{videoFile?videoFile.name:'Choose a video file'}</b><span>Input: MP4, MOV, MKV, AVI, WebM and other FFmpeg-supported videos</span><input type="file" accept="video/*" onChange={e=>setVideoFile(e.target.files?.[0]||null)}/></label>{videoFile&&<div className="file-meta">{(videoFile.size/1024/1024).toFixed(1)} MB · {videoFile.type||'Video file'}</div>}<div className="form-row"><label>Output format<select value={videoFormat} onChange={e=>setVideoFormat(e.target.value)}><option value="mp4">MP4</option><option value="webm">WebM</option><option value="gif">GIF</option><option value="mp3">MP3 audio</option><option value="wav">WAV audio</option></select></label><label>Quality<select value={videoQuality} onChange={e=>setVideoQuality(e.target.value)}><option value="high">High quality</option><option value="balanced">Balanced</option><option value="small">Smaller file</option></select></label></div><button className="primary-btn" onClick={convertVideo} disabled={videoBusy}>{videoBusy?<Loader2 className="spin" size={17}/>:<Wrench size={17}/>} Prepare conversion</button>{videoStatus&&<div className="notice"><AlertCircle size={15}/>{videoStatus}</div>}<p className="muted small">Conversion runs in your browser using FFmpeg WebAssembly. The first conversion downloads the engine; keep this page open. Large files may exceed iPhone memory limits. No video is uploaded to our server by this converter.</p></div></section>}

      {tab==='files'&&<section className="page"><div className="page-heading"><div><h1>File workspace</h1><p>Extract text from supported documents locally in your browser.</p></div></div><div className="panel"><label className="upload-zone"><FolderOpen size={30}/><b>Choose files to inspect</b><span>PDF, DOCX, PPTX, XLSX, CSV, TXT, Markdown, RTF and JSON</span><input type="file" multiple accept=".pdf,.docx,.pptx,.xlsx,.xls,.csv,.txt,.md,.json,.rtf" onChange={e=>processFiles(e.target.files)}/></label>{fileInfo.map((f,i)=><div className="file-row" key={i}><FileText size={18}/><div><b>{f.name}</b><small>{(f.size/1024).toFixed(0)} KB · {f.extracted?'Text extracted':'Preview only / extraction unavailable'}</small></div></div>)}</div></section>}

      {tab==='code'&&<CodeStudio downloadText={downloadText}/>}
      {tab==='research'&&<section className="page"><div className="page-heading"><div><h1>Research workspace</h1><p>Offline research notebook — organise questions, evidence and sources.</p></div><span className="pill green">No API key</span></div><div className="panel"><h3>Research canvas</h3><p className="muted">Live web search is intentionally not connected in this zero-key build. Use this notebook to structure research and record source links you verify yourself.</p><textarea id="research-notes" className="code-editor" placeholder="Research question\nWhat I already know\nEvidence and source links\nOpen questions\nConclusion"/><button className="primary-btn" onClick={()=>{const el=document.getElementById('research-notes');downloadText('muqeet-research-notes.txt',el?.value||'')}}><Download size={16}/> Export research notes</button></div></section>}
      {tab==='tools'&&<FreeTools downloadText={downloadText}/>}
      {tab==='skills'&&<SkillsLibrary onUse={(text)=>{setTab('chat');setPrompt(text)}}/>}

      {tab==='settings'&&<section className="page"><div className="page-heading"><div><h1>Settings</h1><p>Privacy, offline tools and saved work.</p></div></div><div className="panel"><h3>Independent local mode</h3><p className="muted">No provider accounts, API keys, paid AI subscriptions or remote chat requests are configured. Your conversations and saved work stay in this browser.</p><div className="notice"><CheckCircle2 size={16}/> Built-in utilities work offline after the app is installed and cached. Optional document/video libraries may need a first internet download.</div><button className="secondary-btn" onClick={saveConversation}>Save current conversation</button><button className="secondary-btn danger" onClick={()=>{if(confirm('Clear saved conversations from this browser?')){setHistory([]);localStorage.removeItem('muqeet-history')}}}><Trash2 size={16}/> Clear saved history</button></div><div className="panel"><h3>Saved conversations</h3>{history.length===0?<p className="muted">No saved conversations yet.</p>:history.map(h=><button className="history-row" key={h.id} onClick={()=>{setMessages(h.messages);setTab('chat')}}><FileText size={16}/>{h.title}</button>)}</div></section>}
      <nav className="mobile-nav">{NAV.slice(0,5).map(([id,label,Icon])=><button key={id} className={tab===id?'selected':''} onClick={()=>setTab(id)}><Icon size={19}/><small>{id==='research'?'Search':label.replace(' tools','')}</small></button>)}</nav>
    </main>
  </div>;
}

function FreeTools({downloadText}){
 const [task,setTask]=useState('maintenance'),[site,setSite]=useState('Building 150'),[work,setWork]=useState('Kitchen duct and grill cleaning'),[status,setStatus]=useState('Completed'),[details,setDetails]=useState(''),[value,setValue]=useState(''),[from,setFrom]=useState('inch'),[to,setTo]=useState('mm'),[text,setText]=useState(''),[base,setBase]=useState('2400');
 const [result,setResult]=useState('');
 const factors={mm:.001,cm:.01,m:1,inch:.0254,ft:.3048,kg:1,g:.001,lb:.453592}; const dimension={mm:'length',cm:'length',m:'length',inch:'length',ft:'length',kg:'weight',g:'weight',lb:'weight'};
 function run(){
  if(task==='maintenance'){setResult(`MAINTENANCE REPORT\nLocation: ${site}\nWork: ${work}\nStatus: ${status}\nDetails: ${details||'No additional details provided.'}\n\nAction / Result: ${status==='Completed'?'Work completed and area checked.':'Work requires follow-up by the responsible team.'}\nRecommendation: ${status==='Completed'?'Continue routine inspection.':'Arrange the required parts / access and schedule completion.'}\nDate: ${new Date().toLocaleDateString()}`)}
  if(task==='convert'){const n=Number(value);setResult(Number.isFinite(n)&&factors[from]&&factors[to]&&dimension[from]===dimension[to]?`${value} ${from} = ${Number((n*factors[from]/factors[to]).toFixed(6))} ${to}`:'Enter a valid number and compatible units (length or weight).')}
  if(task==='percentage'){const n=Number(value),b=Number(base);setResult(Number.isFinite(n)&&Number.isFinite(b)?`${value}% of ${base} = ${(n/100*b).toFixed(2)}.`:'Enter valid percentage and base values.')}
  if(task==='text'){setResult(text.trim().replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1').replace(/\bi\b/g,'I'))}
 }
 return <section className="page"><div className="page-heading"><div><h1>Free tools</h1><p>Practical utilities that run on your iPhone without AI accounts.</p></div><span className="pill green">Offline-ready</span></div><div className="panel"><label>Choose a tool<select value={task} onChange={e=>{setTask(e.target.value);setResult('')}}><option value="maintenance">Maintenance report builder</option><option value="convert">Unit converter (length / weight)</option><option value="percentage">Percentage calculator</option><option value="text">Text cleaner</option></select></label>
 {task==='maintenance'&&<><label>Building / location<input value={site} onChange={e=>setSite(e.target.value)} /></label><label>Work performed<input value={work} onChange={e=>setWork(e.target.value)}/></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option>Completed</option><option>Pending</option><option>In progress</option></select></label><label>Details<textarea value={details} onChange={e=>setDetails(e.target.value)} placeholder="Describe the issue, action taken, parts or follow-up…"/></label></>}
 {task==='convert'&&<><label>Value<input type="number" value={value} onChange={e=>setValue(e.target.value)} placeholder="e.g. 0.25"/></label><div className="form-row"><label>From<select value={from} onChange={e=>setFrom(e.target.value)}>{Object.keys(factors).map(u=><option key={u}>{u}</option>)}</select></label><label>To<select value={to} onChange={e=>setTo(e.target.value)}>{Object.keys(factors).map(u=><option key={u}>{u}</option>)}</select></label></div></>}
 {task==='percentage'&&<><label>Percentage<input type="number" value={value} onChange={e=>setValue(e.target.value)} placeholder="e.g. 15"/></label><label>Base amount<input type="number" value={base} onChange={e=>setBase(e.target.value)} placeholder="e.g. 2400"/></label></>}
 {task==='text'&&<label>Paste text<textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Paste a work message to clean spacing and punctuation…"/></label>}
 <button className="primary-btn" onClick={run}>Run tool</button>{result&&<div className="tool-result"><pre>{result}</pre><button className="secondary-btn" onClick={()=>downloadText('muqeet-tool-result.txt',result)}><Download size={15}/> Download result</button><button className="secondary-btn" onClick={()=>navigator.clipboard?.writeText(result)}>Copy</button></div>}</div></section>
}
function SkillsLibrary({onUse}){
 const skills=[['Maintenance report writer','Turn work notes into a clear site report.','Create a professional maintenance report from these notes: '],['Work email improver','Make a short message polite and professional.','Improve this work message in simple professional English: '],['Asset inspection checklist','Create a practical inspection checklist for a facility asset.','Create a practical inspection checklist for this asset: '],['Excel formula tutor','Explain a spreadsheet formula step by step for a beginner.','Teach me this Excel task step by step, using simple words: '],['Job interview coach','Practise maintenance planner and facility interview questions.','Act as a maintenance planner interview coach. Ask me one beginner-friendly question at a time.'],['English practice','Practise short everyday workplace English.','Start a short workplace English lesson. Correct my mistakes and explain them simply.'],['Troubleshooting guide','Structure a safe, logical maintenance fault investigation.','Create a safe maintenance troubleshooting checklist for this issue: '],['Study planner','Break a learning goal into short daily lessons.','Make a beginner study plan with 15-minute daily lessons for: ']];
 return <section className="page"><div className="page-heading"><div><h1>Skills library</h1><p>Original built-in workflows and reusable instructions.</p></div><span className="pill green">8 skills</span></div><div className="skill-grid">{skills.map(([name,desc,prompt])=><div className="panel skill-card" key={name}><BookOpen size={20}/><h3>{name}</h3><p className="muted">{desc}</p><button className="secondary-btn" onClick={()=>onUse(prompt)}>Use skill</button></div>)}</div><div className="notice">These are Muqeet's original task workflows, not copied private models or hidden proprietary features. They run as structured prompts and templates; complex language reasoning still needs a language model.</div></section>
}

function CodeStudio({downloadText}){
 const [code,setCode]=useState('<h1>Hello from Muqeet AI</h1>\\n<p>Build something useful.</p>');
 const [lang,setLang]=useState('html');
 return <section className="page"><div className="page-heading"><div><h1>Code studio</h1><p>Write and export code. AI debugging is available through chat when configured.</p></div></div><div className="panel"><div className="editor-toolbar"><select value={lang} onChange={e=>setLang(e.target.value)}><option>html</option><option>javascript</option><option>python</option><option>css</option></select><button className="secondary-btn" onClick={()=>downloadText(`muqeet-code.${lang==='javascript'?'js':lang}`,code)}><Download size={15}/> Download</button></div><textarea className="code-editor" value={code} onChange={e=>setCode(e.target.value)} spellCheck="false"/><button className="primary-btn" onClick={()=>navigator.clipboard?.writeText(code)}>Copy code</button></div></section>;
}

export default App;
