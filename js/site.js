/* Header drawer + "Annotate with me" pen marks. No libraries. */
(function(){
  'use strict';

  /* ---------- Drawer ---------- */
  var toggle=document.querySelector('.menu-toggle');
  if(toggle){
    var path=location.pathname;
    var page=path.split('/').pop()||'index.html';
    var netAt=path.indexOf('/ugc-net/');
    var inNet=netAt!==-1||/\/ugc-net$/.test(path);
    var depth=0;
    if(inNet){var rest=netAt===-1?'':path.slice(netAt+9);var parts=rest.split('/').filter(Boolean);if(parts.length&&/\.[a-z0-9]+$/i.test(parts[parts.length-1]))parts.pop();depth=1+parts.length;}
    var base='../'.repeat(depth)||'';
    function item(href,label,current){return '<li><a href="'+base+href+'"'+(current?' aria-current="page"':'')+'>'+label+'</a></li>';}
    function section(id,heading,links){
      return '<div class="drawer-section" role="group" aria-labelledby="'+id+'"><p class="drawer-section-heading" id="'+id+'">'+heading+'</p><ul>'+links.map(function(l){return item(l[0],l[1],!inNet&&l[0]===page);}).join('')+'</ul></div>';
    }
    var school=[['store.html','The English Lantern'],['free-test-hub.html','Free Test Hub'],['otw-students.html','OTW Students'],['study.html','Study With Me']];
    var items='<ul class="drawer-root">'+item('index.html','Home',!inNet&&page==='index.html')+'</ul>'
      +section('drawer-school','School Resources',school)
      +'<div class="drawer-section" role="group" aria-labelledby="drawer-net"><p class="drawer-section-heading" id="drawer-net">UGC NET English Resources</p><ul>'+item('ugc-net/','Literary Ages',inNet)+'</ul></div>';
    var backdrop=document.createElement('div');
    backdrop.className='menu-backdrop';backdrop.hidden=true;
    var drawer=document.createElement('div');
    drawer.className='menu-drawer';drawer.id='site-menu';
    drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');drawer.setAttribute('aria-label','Menu');drawer.setAttribute('aria-hidden','true');
    drawer.innerHTML='<button type="button" class="menu-close" aria-label="Close menu"><span aria-hidden="true"></span></button><nav aria-label="Main">'+items+'</nav><p class="drawer-foot">Vijay Kumar Chennoju<br>English facilitator, Hyderabad</p>';
    document.body.appendChild(backdrop);document.body.appendChild(drawer);
    toggle.setAttribute('aria-controls','site-menu');
    var closeBtn=drawer.querySelector('.menu-close');
    function open(){backdrop.hidden=false;drawer.setAttribute('aria-hidden','false');toggle.setAttribute('aria-expanded','true');document.body.classList.add('menu-open');requestAnimationFrame(function(){backdrop.classList.add('is-open');drawer.classList.add('is-open');closeBtn.focus();});}
    function close(){backdrop.classList.remove('is-open');drawer.classList.remove('is-open');drawer.setAttribute('aria-hidden','true');toggle.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');setTimeout(function(){backdrop.hidden=true;},400);toggle.focus();}
    toggle.addEventListener('click',open);
    closeBtn.addEventListener('click',close);
    backdrop.addEventListener('click',close);
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&drawer.classList.contains('is-open')){close();return;}
      if(e.key!=='Tab'||!drawer.classList.contains('is-open'))return;
      var nodes=[].slice.call(drawer.querySelectorAll('button, a[href]')).filter(function(el){return !el.disabled && el.offsetParent!==null;});
      if(!nodes.length)return;
      var first=nodes[0], last=nodes[nodes.length-1];
      if(e.shiftKey && (document.activeElement===first || !drawer.contains(document.activeElement))){e.preventDefault();last.focus();}
      else if(!e.shiftKey && (document.activeElement===last || !drawer.contains(document.activeElement))){e.preventDefault();first.focus();}
    });
    window.matchMedia('(min-width:900px)').addEventListener('change',function(e){if(e.matches&&drawer.classList.contains('is-open'))close();});
  }

  /* ---------- Online tuition students: flowing name roll ---------- */
  var roll=document.getElementById('roll-detail');
  if(roll){
    var ROLL_INFO={"Yojith": {"name": "Yojith", "grade": "Grade 5", "dates": "Jul 2024 – Apr 2025", "topics": "sentence types and conjunctions, active and passive voice, direct and reported speech"}, "Divisri": {"name": "Divisri", "grade": "Grade 5", "dates": "Jul 2024 – Apr 2025", "topics": "sentence types and conjunctions, active and passive voice, direct and reported speech and relative pronouns"}, "Raaga Shloka": {"name": "Raaga Shloka", "grade": "Grade 5", "dates": "Sep – Nov 2023", "topics": "reported speech, tenses, story writing"}, "Aniketh": {"name": "Aniketh", "grade": "Grade 5", "dates": "Jul – Sep 2024", "topics": "prologue writing, sentence types, figurative language"}, "Srinika-5": {"name": "Srinika", "grade": "Grade 5", "dates": "Mar – Apr 2025", "topics": "punctuation, parts of speech, sentence types"}, "Rehan": {"name": "Rehan", "grade": "Grade 5", "dates": "Mar – Apr 2025", "topics": "tenses, literal and figurative language, sentence types"}, "Vijay": {"name": "Vijay", "grade": "Grade 5", "dates": "Jul 2024", "topics": "prologue writing, sentence types, figurative language"}, "Nirvi": {"name": "Nirvi", "grade": "Grade 5", "dates": "Oct 2024", "topics": "parenthesis: brackets, dashes and commas"}, "Aditya-6": {"name": "Aditya", "grade": "Grade 6", "dates": "Jun 2025 – Feb 2026", "topics": "sentence types and clauses, tenses, reported speech"}, "Srikriti": {"name": "Srikriti", "grade": "Grade 6", "dates": "Jun – Sep 2023", "topics": "phrasal and modal verbs, sentence structures, active and passive voice"}, "Ayushma": {"name": "Ayushma", "grade": "Grade 6", "dates": "Jul – Sep 2023", "topics": "active and passive voice, tenses, sentence structures and clauses"}, "Siddharth": {"name": "Siddharth", "grade": "Grade 6", "dates": "Aug 2025 – Feb 2026", "topics": "word classes, sentence types, reported speech and passive"}, "Agastya": {"name": "Agastya", "grade": "Grade 6", "dates": "Aug – Sep 2023", "topics": "complex sentences and clauses, conditionals, phrases and verbals"}, "Krita": {"name": "Krita", "grade": "Grade 6", "dates": "Jun – Sep 2023", "topics": "phrasal and modal verbs, adverbs, complex sentences and clauses"}, "Sai Sreehas": {"name": "Sai Sreehas", "grade": "Grade 6", "dates": "Jul – Sep 2023", "topics": "complex sentences, prepositions, adventure story writing"}, "Rishinath": {"name": "Rishinath", "grade": "Grade 6", "dates": "Sep 2023", "topics": "reading comprehension, grammar, literary devices"}, "Vashisht": {"name": "Vashisht", "grade": "Grade 7", "dates": "Nov 2025 – Dec 2026", "topics": "tenses, sentence types and clauses, figurative language"}, "Rudraksh": {"name": "Rudraksh", "grade": "Grade 7", "dates": "Jul – Nov 2024", "topics": "sentence structures, narrative perspectives, figurative language"}, "Amrutha": {"name": "Amrutha", "grade": "Grade 7", "dates": "Jun – Jul 2025", "topics": "auxiliary and modal verbs, sentence elements, sentence types"}, "Ravi Chandra": {"name": "Ravi Chandra", "grade": "Grade 8", "dates": "Jul – Nov 2023", "topics": "active and passive voice, sentence structures, punctuation"}, "Avanish": {"name": "Avanish", "grade": "Grade 8", "dates": "May – Jul 2024", "topics": "figurative language, parts of speech and modal verbs, question tags"}, "Eshaan": {"name": "Eshaan", "grade": "Grade 8", "dates": "Mar – Apr 2024", "topics": "descriptive writing, Paper 1 and Paper 2 reading, Checkpoint preparation"}, "Mahesh": {"name": "Mahesh", "grade": "Grade 8", "dates": "May – Jun 2024", "topics": "figurative language, complex and compound-complex sentences, punctuation"}, "Abhiram": {"name": "Abhiram", "grade": "Grade 10", "dates": "Jun – Aug 2023", "topics": "summary writing, complex sentences, clauses and phrases"}, "Abhithesh": {"name": "Abhithesh", "grade": "Grade 10", "dates": "Jun – Jul 2023", "topics": "summary writing, complex and compound-complex sentences, prepositional and noun phrases"}, "Srinika-6": {"name": "Srinika", "grade": "Grade 6", "dates": "Jun – Aug 2025", "topics": "story structure, reading comprehension, writing tasks"}, "Aditya-5": {"name": "Aditya", "grade": "Grade 5", "dates": "Aug 2024 – Apr 2025", "topics": "compound and complex sentences, active and passive voice, balanced argument"}, "Afrah": {"name": "Afrah", "line": "Aug 2024 · Grade 10 · Cambridge IGCSE English workshop over 2 days (4 sessions, 6 hours)"}, "Sarah": {"name": "Sarah", "line": "Aug 2024 · Grade 10 · Cambridge IGCSE English workshop over 2 days (4 sessions, 6 hours)"}, "Nihi": {"name": "Nihi", "line": "Oct 2024 · Grade 10 · Cambridge IGCSE English workshop over 2 days (4 sessions, 6 hours)"}, "Ashmita": {"name": "Ashmita", "line": "Oct 2024 · Grade 10 · Cambridge IGCSE English workshop over 2 days (4 sessions, 6 hours)"}};
    var rollNames=[].slice.call(document.querySelectorAll('.roll-name'));
    var showRoll=function(btn){
      var d=ROLL_INFO[btn.getAttribute('data-key')];
      if(!d)return;
      rollNames.forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false');});
      roll.querySelector('.roll-hint').hidden=true;
      if(d.line){
        roll.querySelector('.roll-dates').textContent=d.line;
        roll.querySelector('.roll-topics').textContent='';
      }else{
        roll.querySelector('.roll-dates').textContent=d.name+' \u00b7 '+d.grade+' \u00b7 '+d.dates;
        roll.querySelector('.roll-topics').textContent=d.topics;
      }
    };
    rollNames.forEach(function(b){
      b.addEventListener('mouseenter',function(){showRoll(b);});
      b.addEventListener('focus',function(){showRoll(b);});
      b.addEventListener('click',function(){showRoll(b);});
    });
    var openKey=new URLSearchParams(location.search).get('open');
    if(openKey){rollNames.forEach(function(b){if(b.getAttribute('data-key')===openKey)showRoll(b);});}
  }

  /* ---------- Study With Me: show the one-line box only for “Other” ---------- */
  var purpose=document.getElementById('purpose-select');
  var otherWrap=document.getElementById('other-wrap');
  var otherInput=document.getElementById('other-details');
  if(purpose&&otherWrap&&otherInput){
    var syncOther=function(){
      var isOther=purpose.value==='Other';
      otherWrap.hidden=!isOther;
      otherInput.required=isOther;
      if(!isOther)otherInput.value='';
    };
    purpose.addEventListener('change',syncOther);
    syncOther();
  }

  /* ---------- Annotate with me ---------- */
  var grid=document.getElementById('poem-grid');
  if(!grid)return;
  var wrap=grid.querySelector('.poem-wrap');
  var svg=grid.querySelector('.pen-layer');
  var NS='http://www.w3.org/2000/svg';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  var marks=[
    {id:'temperate',type:'underline',target:'[data-w="temperate"]'},
    {id:'lease',type:'underline',target:'[data-w="lease"]'},
    {id:'volta',type:'bracket',target:'[data-line="9"]'},
    {id:'lines',type:'underline',target:'[data-w="elines"]'},
    {id:'this',type:'circles',target:'[data-w="thisboth"]'},
    {id:'couplet',type:'arrow',target:'[data-line="13"],[data-line="14"]'}
  ];
  var order=['temperate','lease','volta','lines','this','couplet'];
  var paths={},shown={},played=false;

  function rect(el){var a=el.getBoundingClientRect(),b=wrap.getBoundingClientRect();return {l:a.left-b.left,r:a.right-b.left,t:a.top-b.top,b:a.bottom-b.top,w:a.width,h:a.height};}
  function f(n){return Math.round(n*10)/10;}

  function underline(t){
    var y=t.b-t.h*0.12;
    return 'M'+f(t.l-2)+' '+f(y+1)+' C '+f(t.l+t.w*0.3)+' '+f(y+2.5)+', '+f(t.l+t.w*0.7)+' '+f(y-1.5)+', '+f(t.r+3)+' '+f(y+0.5);
  }
  function circle(t){
    var cx=(t.l+t.r)/2, cy=(t.t+t.b)/2+t.h*0.04;
    var rx=t.w/2+t.h*0.20, ry=t.h*0.50;
    // hand-drawn loop: start near top, go round and overshoot slightly
    var sx=cx+rx*0.25, sy=cy-ry*0.95;
    return 'M'+f(sx)+' '+f(sy)+
      ' C '+f(cx-rx*0.6)+' '+f(cy-ry*1.15)+', '+f(cx-rx*1.08)+' '+f(cy-ry*0.35)+', '+f(cx-rx*0.98)+' '+f(cy+ry*0.25)+
      ' C '+f(cx-rx*0.85)+' '+f(cy+ry*0.95)+', '+f(cx+rx*0.2)+' '+f(cy+ry*1.12)+', '+f(cx+rx*0.75)+' '+f(cy+ry*0.6)+
      ' C '+f(cx+rx*1.15)+' '+f(cy+ry*0.15)+', '+f(cx+rx*1.0)+' '+f(cy-ry*0.75)+', '+f(cx+rx*0.35)+' '+f(cy-ry*1.02)+
      ' C '+f(cx+rx*0.05)+' '+f(cy-ry*1.1)+', '+f(cx-rx*0.2)+' '+f(cy-ry*1.0)+', '+f(cx-rx*0.3)+' '+f(cy-ry*0.82);
  }
  function bracket(line){
    var t=rect(line);
    var x=t.l-14, top=t.t+t.h*0.22, bot=t.b-t.h*0.12;
    return 'M'+f(x+7)+' '+f(top)+' C '+f(x+2)+' '+f(top+1)+', '+f(x)+' '+f(top+4)+', '+f(x+0.5)+' '+f(top+10)+
      ' L '+f(x+1)+' '+f(bot-8)+' C '+f(x+1)+' '+f(bot-3)+', '+f(x+3)+' '+f(bot)+', '+f(x+8)+' '+f(bot+0.5);
  }
  function textRects(li){
    var rg=document.createRange();rg.selectNodeContents(li);
    var wr=wrap.getBoundingClientRect();
    return [].slice.call(rg.getClientRects()).filter(function(r){return r.width>0;}).map(function(r){return {l:r.left-wr.left,r:r.right-wr.left,t:r.top-wr.top,b:r.bottom-wr.top};});
  }
  function arrow(l1,l2){
    var r1=textRects(l1), r2=textRects(l2);
    var a=r1[0], aEnd=r1[r1.length-1], bEnd=r2[0];
    // vertical middle of the couplet: halfway between the first couplet line and the first line of the second
    var yMid=(a.t+a.b)/2*0.5+(bEnd.t+bEnd.b)/2*0.5;
    var h=a.b-a.t;
    if(window.innerWidth<900){
      // narrow screens: a small arrow in the left margin, clear of the screen edge, pointing right at the middle of the couplet
      var tip=Math.max(6,a.l-4);
      var sx=Math.max(7,tip-10);
      var d='M'+f(sx)+' '+f(yMid-h*0.8)+' C '+f(sx)+' '+f(yMid-h*0.3)+', '+f(tip-7)+' '+f(yMid)+', '+f(tip)+' '+f(yMid);
      var head=' M'+f(tip-5)+' '+f(yMid-4.5)+' L'+f(tip)+' '+f(yMid)+' L'+f(tip-5)+' '+f(yMid+4.5);
      return {d:d,head:head};
    }
    var textRight=Math.max(aEnd.r,bEnd.r);
    var tipX=textRight+12;
    var x0=tipX+46;
    // tail begins beside the second couplet line, sweeps up and left, arrowhead points at the middle of the couplet
    var d='M'+f(x0)+' '+f(yMid+h*0.8)+' C '+f(x0+10)+' '+f(yMid+h*0.25)+', '+f(x0-6)+' '+f(yMid+h*0.05)+', '+f(tipX+2)+' '+f(yMid+1);
    var head=' M'+f(tipX+11)+' '+f(yMid-6)+' L'+f(tipX)+' '+f(yMid+1)+' L'+f(tipX+12)+' '+f(yMid+6);
    return {d:d,head:head};
  }
  function makePath(d,cls){var p=document.createElementNS(NS,'path');p.setAttribute('d',d);if(cls)p.setAttribute('class',cls);svg.appendChild(p);return p;}

  function build(){
    while(svg.firstChild)svg.removeChild(svg.firstChild);
    var wr=wrap.getBoundingClientRect();
    svg.setAttribute('viewBox','0 0 '+wr.width+' '+wr.height);
    svg.setAttribute('width',wr.width);svg.setAttribute('height',wr.height);
    paths={};
    marks.forEach(function(m){
      var els=[].slice.call(wrap.querySelectorAll(m.target));
      var list=[];
      if(m.type==='underline'){list.push(makePath(underline(rect(els[0]))));}
      else if(m.type==='circles'){els.forEach(function(e){list.push(makePath(circle(rect(e))));});}
      else if(m.type==='bracket'){list.push(makePath(bracket(els[0])));}
      else if(m.type==='arrow'){var a=arrow(els[0],els[1]);list.push(makePath(a.d));list.push(makePath(a.head,'head'));}
      paths[m.id]=list;
    });
    order.forEach(function(id){setState(id, shown[id]||reduce.matches||grid.classList.contains('is-static'), false);});
    placeNotes();
  }

  var anchors={temperate:'[data-line="2"]',lease:'[data-line="4"]',volta:'[data-line="9"]',lines:'[data-line="12"]',this:'[data-line="14"]',couplet:'[data-line="14"]'};
  function placeNotes(){
    var col=grid.querySelector('.notes-col');
    if(getComputedStyle(col).display==='none')return;
    var cb=col.getBoundingClientRect();
    var prevBottom=-Infinity;
    order.forEach(function(id){
      var n=col.querySelector('[data-note="'+id+'"]');
      var li=wrap.querySelector(anchors[id]);
      var lb=li.getBoundingClientRect();
      var top=lb.top-cb.top + (id==='couplet'? lb.height*0.95 : lb.height*0.02);
      if(id==='this'){ top=lb.top-cb.top - n.offsetHeight - 6; }
      if(top<prevBottom+10) top=prevBottom+10;
      n.style.top=top+'px';
      prevBottom=top+n.offsetHeight;
    });
    // keep the last note inside the column
    var last=col.querySelector('[data-note="couplet"]');
    var over=(parseFloat(last.style.top)+last.offsetHeight)-(wrap.getBoundingClientRect().height);
    if(over>0){ /* allow notes to extend slightly below the poem */ }
  }

  function setState(id,on,animate){
    (paths[id]||[]).forEach(function(p,i){
      var len=p.getTotalLength();
      p.style.transition='none';
      p.style.strokeDasharray=len+' '+len;
      if(on&&animate&&!reduce.matches){
        p.style.strokeDashoffset=len;
        p.getBoundingClientRect();
        var delay=i*260;
        p.style.transition='stroke-dashoffset .9s cubic-bezier(.4,0,.2,1) '+delay+'ms';
        p.style.strokeDashoffset='0';
      }else{
        p.style.strokeDashoffset=on?'0':len;
      }
    });
    var noteDelay=(animate&&!reduce.matches)?500:0;
    document.querySelectorAll('[data-note="'+id+'"]').forEach(function(n){
      setTimeout(function(){n.classList.toggle('is-shown',on);},noteDelay);
    });
  }

  function show(id,animate){if(shown[id])return;shown[id]=true;setState(id,true,animate);}

  function play(){
    if(played)return;played=true;
    order.forEach(function(id,i){setTimeout(function(){show(id,true);},i*850);});
  }

  function lineMarks(li){return (li.getAttribute('data-marks')||'').split(' ').filter(Boolean);}
  grid.querySelectorAll('.poem li[data-marks]').forEach(function(li){
    function go(){played=true;lineMarks(li).forEach(function(id){show(id,true);});}
    li.addEventListener('mouseenter',go);
    li.addEventListener('click',go);
    li.addEventListener('focus',go);
    li.setAttribute('tabindex','0');
  });

  build();
  if(reduce.matches){grid.classList.add('is-static');order.forEach(function(id){shown[id]=true;});build();}
  else if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){play();io.disconnect();}});},{threshold:0.35});
    io.observe(wrap);
  }else{play();}

  var rt;
  window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(build,120);});
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(build);}
  window.addEventListener('load',build);

})();
