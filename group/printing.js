// A real, locally generated PDF; no server transfer, printer dependency or participant data.
function sessionPrintBlocks(format){
 const full=format==='full',ids=recurring()?[routine.opening,...plan,routine.closing]:plan;
 const blocks=[{style:'title',text:'Group Playground | Session plan'},{style:'body',text:ids.reduce((n,id)=>n+get(id).time,0)+' minutes planned | '+ids.length+(ids.length===1?' activity':' activities')},...(selected.length?[{style:'body',text:'Goals: '+goalNames(selected)}]:[])];
 ids.forEach((id,i)=>{
  const a=get(id),v=selectedAdapt(a),materials=v?v.materials:a.equipment;
  blocks.push({style:'heading',text:(i+1)+'. '+a.title+' | '+a.time+' min'+(v?' | '+v.title:'')},{style:'body',text:'Materials: '+(materials==='None'?'No equipment':materials)});
  if(unavailableAdventure(a)){blocks.push({style:'body',text:'Coming soon. This saved planning entry is preserved; choose an available activity before facilitating.'});return;}
  if(strandedReadiness(a))blocks.push({style:'body',text:'Ready to play'});
  if(a.attribution)blocks.push({style:'body',text:a.attribution});
  if(a.review)blocks.push({style:'body',text:'Check local program approval before use.'});
  if(full){
   if(!v)blocks.push({style:'body',text:preparationText(a)});
   (v?v.steps:a.steps).forEach((step,j)=>blocks.push({style:'body',text:(j+1)+'. '+step}));
   blocks.push({style:'body',text:'Participation: '+(v?'Invite gestures, watching or passing; no pressure.':a.adapt.join(' ')+' Observe or pass.')});
   if(a.debrief.length)blocks.push({style:'body',text:'Optional debrief: '+a.debrief.join(' ')});
  }else{
   blocks.push({style:'body',text:v?v.cue:(pilotSteps(a)[0]?.say||a.mission)},{style:'body',text:'Start: '+(v?v.steps[0]:a.steps[0])});
  }
 });
 blocks.push({style:'body',text:'Join in, watch, help or pass. Reflection is optional.'});
 return blocks;
}
function pdfAscii(s){return String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/·/g,'|').replace(/[^\x20-\x7e\n]/g,' ')}
function pdfEscape(s){return s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')}
function pdfWrap(s,max){const lines=[];for(const para of pdfAscii(s).split('\n')){let line='';for(const w of para.split(/\s+/).filter(Boolean)){if(line&&(line.length+w.length+1>max)){lines.push(line);line=''}if(w.length>max){if(line){lines.push(line);line=''}for(let i=0;i<w.length;i+=max)lines.push(w.slice(i,i+max));}else line+=(line?' ':'')+w}if(line)lines.push(line)}return lines.length?lines:['']}
function makeSessionPdf(blocks){
 const pages=[];let page=[],y=744;const newPage=()=>{if(page.length)pages.push(page);page=[];y=744};
 for(const b of blocks){const size=b.style==='title'?18:b.style==='heading'?13:11,leading=size+4,max=Math.floor(516/(size*.60)),lines=pdfWrap(b.text,max);if(b.style==='heading'&&y<90)newPage();for(const line of lines){if(y<48)newPage();page.push('BT /'+(b.style==='body'?'F1':'F2')+' '+size+' Tf 48 '+y+' Td ('+pdfEscape(line)+') Tj ET');y-=leading}y-=b.style==='heading'?4:5}newPage();
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
 const refs=[];pages.forEach((lines,i)=>{const pageId=objects.length+1,streamId=pageId+1;refs.push(pageId+' 0 R');const stream=lines.join('\n')+'\nBT /F1 9 Tf 48 28 Td (Page '+(i+1)+' of '+pages.length+') Tj ET\n';objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+streamId+' 0 R >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')});
 objects[1]='<< /Type /Pages /Count '+pages.length+' /Kids ['+refs.join(' ')+'] >>';
 let out='%PDF-1.4\n',offset=[0];objects.forEach((obj,i)=>{offset.push(out.length);out+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});const xref=out.length;out+='xref\n0 '+offset.length+'\n0000000000 65535 f \n'+offset.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return out;
}
let printPdfUrl='';
function refreshPrint(){const f=$('print-format').value,blocks=sessionPrintBlocks(f),markup=blocks.map(b=>'<'+(b.style==='title'?'h2':b.style==='heading'?'h3':'p')+'>'+h(b.text)+'</'+(b.style==='title'?'h2':b.style==='heading'?'h3':'p')+'>').join('');
 $('print-preview').innerHTML=markup;$('print-document').innerHTML=markup;
 if(printPdfUrl)URL.revokeObjectURL(printPdfUrl);printPdfUrl=URL.createObjectURL(new Blob([makeSessionPdf(blocks)],{type:'application/pdf'}));
 for(const id of ['pdf-open','pdf-download'])$(id).href=printPdfUrl;$('pdf-download').download='group-playground-'+f+'.pdf';
}
function openPrintOptions(){if(!plan.length&&!recurring()){visibleSave('Choose an activity before printing.',false);return}refreshPrint();$('print-options').showModal()}
document.addEventListener('change',e=>{if(e.target.id==='print-format')refreshPrint()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='print-close')$('print-options').close();if(b.id==='native-print'){$('print-options').close();document.body.classList.add('printing-session');window.print();}});
window.addEventListener('afterprint',()=>document.body.classList.remove('printing-session'));
