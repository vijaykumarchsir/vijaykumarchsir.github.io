/* Grammar & Usage Check — preview. Modular 4-curriculum × 3-grade-band engine. No network requests are made. */
(function(){
  'use strict';

  var SECTIONS=[
    {id:'essentials',name:'Grammar Essentials',topics:['Parts of Speech','Articles and Determiners','Prepositions','Subject–Verb Agreement']},
    {id:'craft',name:'Sentence Craft',topics:['Phrases and Clauses','Sentence Structures and Synthesis','Active and Passive Voice','Direct and Reported Speech','Framing Questions and Question Tags']},
    {id:'accuracy',name:'Accuracy Rules',topics:['Punctuation and Capitalization','Homonyms, Homophones, and Homographs','Common Usage and Spelling Errors','Degrees of Comparison','Modifiers, Parallelism, and Word Order']},
    {id:'depth',name:'Grammar Depth',topics:['Tenses and Aspect','Modals and Auxiliary Verbs','Phrasal Verbs','Gerunds, Participles, and Infinitives','Conditionals']}
  ];

  var $=function(id){return document.getElementById(id);};
  var STORE='guc-progress-v3';
  var PROFILE='guc-profile-v3';
  var LIVE_EMAIL=true;
  var APPS_SCRIPT_URL='https://script.google.com/macros/s/AKfycbzqzJysrQXUOxkKawAG_VLrHwPw_c8VmFE8CWgKCUnQhWGQri2I2XwNIBYqvljzT9u0dw/exec';
  var storageFailed=false;
  var currentView='choose';
  var historyReady=false;
  var state={curriculum:'',grade:'',section:null,topic:null,name:'',email:'',bank:[],i:0,answers:[],previous:null,summaryText:''};
  var progress=load();

  function markStorageFailed(){
    storageFailed=true;
    var note=$('storage-note');
    if(note)note.hidden=false;
  }
  function load(){try{return JSON.parse(localStorage.getItem(STORE)||'{}')||{};}catch(e){markStorageFailed();return {};}}
  function save(){try{localStorage.setItem(STORE,JSON.stringify(progress));}catch(e){markStorageFailed();}}
  function loadProfile(){
    try{return JSON.parse(localStorage.getItem(PROFILE)||'{}')||{};}catch(e){markStorageFailed();return {};}
  }
  function saveProfile(){
    var profile={
      name:($('t-name').value||'').trim(),
      email:($('t-email').value||'').trim(),
      curriculum:$('t-curriculum').value||'',
      grade:$('t-grade').value||''
    };
    try{localStorage.setItem(PROFILE,JSON.stringify(profile));}catch(e){markStorageFailed();}
  }
  function reportName(){
    var live=($('t-name').value||'').trim();
    if(live)return live;
    if(state.name)return state.name;
    var saved=loadProfile();
    return (saved&&saved.name)||'';
  }
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function firstName(n){return n.split(/\s+/)[0];}
  function band(s){if(s>=9)return 'Strong';if(s>=7)return 'Solid Foundation';if(s>=5)return 'Developing';return 'Needs Practice';}
  function sectionOf(topic){for(var i=0;i<SECTIONS.length;i++){if(SECTIONS[i].topics.indexOf(topic)>=0)return SECTIONS[i];}return null;}

  /* ---------- Curriculum track & grade band resolution ---------- */
  function trackOf(c){
    if(c==='CBSE')return 'cbse';
    if(c==='ICSE')return 'icse';
    if(c==='IB')return 'ib';
    if(c==='Cambridge'||c==='Other')return 'cambridge';
    return '';
  }
  function gradeBandOf(g){
    var m=/(\d+)/.exec(g||'');
    if(!m)return '';
    var n=+m[1];
    if(n<=8)return 'g6_8';
    if(n<=10)return 'g9_10';
    return 'g11_12';
  }
  function activeBankKey(){
    var tr=trackOf(state.curriculum||$('t-curriculum').value);
    var gb=gradeBandOf(state.grade||$('t-grade').value);
    return (tr&&gb)?(tr+'__'+gb):'';
  }
  function progKey(topic){
    var bk=activeBankKey();
    return bk?(bk+'__'+topic):'';
  }
  function getProgress(topic){
    var k=progKey(topic);
    return k?(progress[k]||null):null;
  }
  function getBank(topic){
    var bk=activeBankKey();
    var all=window.GUC_BANKS||{};
    if(bk&&all[bk]&&all[bk][topic])return all[bk][topic];
    /* If grade is not selected yet, check whether any band for this curriculum has this topic authored. */
    var tr=trackOf(state.curriculum||$('t-curriculum').value);
    if(tr&&!bk&&all[tr+'__g9_10']&&all[tr+'__g9_10'][topic])return all[tr+'__g9_10'][topic];
    return null;
  }
  function sectionDone(s){return !!activeBankKey()&&s.topics.every(function(t){return !!getProgress(t);});}

  /* ---------- Section cards ---------- */
  var grid=$('section-grid');
  function markHtml(topic){
    var p=getProgress(topic);
    return '<span class="mk'+(p?' done':'')+'" aria-hidden="true"></span>';
  }
  function renderCards(){
    grid.innerHTML='';
    SECTIONS.forEach(function(s){
      var card=document.createElement('div');
      card.className='section-card';card.dataset.section=s.id;
      if(state.section&&state.section.id===s.id)card.classList.add('is-open');
      var open=document.createElement('button');
      open.type='button';open.className='section-open';
      var locked=grid.classList.contains('is-locked');
      open.disabled=locked;open.setAttribute('aria-disabled',locked?'true':'false');
      open.setAttribute('aria-pressed',state.section&&state.section.id===s.id?'true':'false');
      var done=s.topics.filter(function(t){return !!getProgress(t);}).length;
      open.innerHTML='<h3>'+esc(s.name)+'</h3><ul class="topic-marks">'+s.topics.map(function(t){
        var p=getProgress(t);
        return '<li class="'+(p?'is-done':'')+'">'+markHtml(t)+'<span class="tlabel">'+esc(t)+'</span>'+(p?'<span class="mk-score">'+p.score+' / 10</span><span class="visually-hidden">, finished</span>':'<span class="visually-hidden">, not yet finished</span>')+'</li>';
      }).join('')+'</ul><span class="go">'+(done?'Continue with the topics':'See the topics')+' <span aria-hidden="true">→</span></span>';
      open.addEventListener('click',function(){openSection(s);});
      card.appendChild(open);
      if(sectionDone(s)&&!locked){
        var rep=document.createElement('div');rep.className='card-report';
        var b=document.createElement('button');b.type='button';b.className='btn ghost pdf-btn';b.textContent='Download section report (PDF)';
        b.addEventListener('click',function(){downloadReport(s);});
        rep.appendChild(b);card.appendChild(rep);
      }
      grid.appendChild(card);
    });
  }

  function setLocked(locked){
    grid.classList.toggle('is-locked',locked);
    var note=$('lock-note');
    note.textContent=locked?'Choose your curriculum above to unlock the sections.':'Sections unlocked. Choose one to see its topics.';
    note.classList.toggle('is-open',!locked);
    renderCards();
    if(state.section&&!locked)renderTopics();
  }

  $('t-curriculum').addEventListener('change',function(){
    state.curriculum=this.value;
    var other=$('other-note');
    if(other)other.hidden=this.value!=='Other';
    saveProfile();
    setLocked(!this.value);
  });

  /* ---------- Topic list ---------- */
  function updateStartButton(){
    var btn=$('start-btn'),hint=$('start-hint');
    if(!state.topic){
      btn.disabled=true;hint.hidden=false;hint.textContent='Choose a topic to start.';
      $('retake-note').hidden=true;$('retake-note').textContent='';
      return;
    }
    var hasBank=!!getBank(state.topic);
    if(!hasBank){
      btn.disabled=true;hint.hidden=false;hint.textContent='Questions for this topic could not be loaded. Please refresh the page and try again.';
      $('retake-note').hidden=true;$('retake-note').textContent='';
      return;
    }
    btn.disabled=false;
    var prev=getProgress(state.topic);
    var note=$('retake-note');
    if(prev){
      hint.hidden=true;
      note.hidden=false;
      note.textContent='Previous score: '+prev.score+' / 10 ('+band(prev.score)+') — retaking will update your saved score.';
    }else{
      hint.hidden=true;
      note.hidden=true;
      note.textContent='';
    }
  }

  function renderTopics(){
    var s=state.section;if(!s)return;
    $('topics-kicker').textContent=[state.curriculum,$('t-grade').value].filter(Boolean).join(' · ');
    $('topics-title').textContent=s.name;
    var list=$('topic-list');list.innerHTML='';
    s.topics.forEach(function(t,i){
      var p=getProgress(t);
      var l=document.createElement('label');l.className='topic';
      l.innerHTML='<input type="radio" name="topic" value="'+i+'"><span class="mk'+(p?' done':'')+'" aria-hidden="true"></span><span class="tname">'+esc(t)+'</span>'+(p?'<span class="mk-score">'+p.score+' / 10</span>':'');
      var inp=l.querySelector('input');
      if(state.topic===t)inp.checked=true;
      inp.addEventListener('change',function(){state.topic=t;updateStartButton();});
      list.appendChild(l);
    });
    if(state.topic&&s.topics.indexOf(state.topic)<0)state.topic=null;
    updateStartButton();
    var rep=$('topics-report');
    if(sectionDone(s)){
      rep.hidden=false;
      $('topics-report-line').textContent='All '+s.topics.length+' topics in '+s.name+' are finished. Your section report is ready.';
      $('topics-pdf').onclick=function(){downloadReport(s);};
    }else{rep.hidden=true;}
  }

  function openSection(s){
    if(!state.curriculum)return;
    if(!state.section||state.section.id!==s.id)state.topic=null;
    state.section=s;
    renderCards();
    renderTopics();
    $('topics').hidden=false;
    show('stage-choose');
    setView('topics', true);
    $('topics').scrollIntoView({behavior:'smooth',block:'start'});
  }

  $('back-sections').addEventListener('click',function(){
    if(currentView==='topics'){history.back();return;}
    showChoose();
  });

  /* ---------- Details check ---------- */
  function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
  function checkDetails(){
    var n=$('t-name'),e=$('t-email'),g=$('t-grade'),bad=null;
    var nv=n.value.trim(),ev=e.value.trim();
    var nOK=nv.length>0,eOK=validEmail(ev),gOK=!!g.value;
    $('name-msg').hidden=nOK;n.classList.toggle('is-missing',!nOK);
    $('email-msg').hidden=eOK;e.classList.toggle('is-missing',!eOK);
    $('email-msg').textContent=ev.length?'Please enter a valid email address.':'Please enter your email address.';
    $('grade-msg').hidden=gOK;g.classList.toggle('is-missing',!gOK);
    if(nOK)n.removeAttribute('aria-invalid');else n.setAttribute('aria-invalid','true');
    if(eOK)e.removeAttribute('aria-invalid');else e.setAttribute('aria-invalid','true');
    if(gOK)g.removeAttribute('aria-invalid');else g.setAttribute('aria-invalid','true');
    if(!gOK)bad=g;else if(!nOK)bad=n;else if(!eOK)bad=e;
    if(bad){
      bad.scrollIntoView({behavior:'smooth',block:'center'});
      setTimeout(function(){bad.focus({preventScroll:true});},350);
      return false;
    }
    state.name=nv;state.email=ev;state.grade=g.value;saveProfile();return true;
  }
  $('t-name').addEventListener('input',function(){
    if(this.value.trim()){this.removeAttribute('aria-invalid');$('name-msg').hidden=true;this.classList.remove('is-missing');}
    else if(this.getAttribute('aria-invalid')==='true'){this.setAttribute('aria-invalid','true');}
    saveProfile();
  });
  $('t-email').addEventListener('input',function(){
    if(validEmail(this.value.trim())){this.removeAttribute('aria-invalid');$('email-msg').hidden=true;this.classList.remove('is-missing');}
    saveProfile();
  });
  $('t-grade').addEventListener('change',function(){
    state.grade=this.value;
    if(this.value){this.removeAttribute('aria-invalid');$('grade-msg').hidden=true;this.classList.remove('is-missing');}
    saveProfile();
    renderCards();
    if(state.section)renderTopics();
  });

  $('start-btn').addEventListener('click',function(){
    if(!state.topic)return;
    if(!checkDetails())return;
    startTest();
    setView('quiz', true);
  });

  function show(stage){
    ['stage-choose','stage-test','stage-results'].forEach(function(id){$(id).hidden=(id!==stage);});
    window.scrollTo({top:0,behavior:'auto'});
  }

  /* ---------- Test ---------- */
  function startTest(){
    var bank=getBank(state.topic);
    if(!bank)return;
    state.bank=bank;
    state.i=0;state.answers=[];
    var prior=getProgress(state.topic);
    state.previous=prior?{score:prior.score}:null;
    $('test-topic').textContent=state.topic;
    $('test-curric').textContent=state.curriculum+' · '+state.grade;
    show('stage-test');
    renderQ();
  }

  var picked=null;
  function renderQ(){
    var q=state.bank[state.i];picked=null;
    $('q-count').textContent='Question '+(state.i+1)+' of 10';
    $('progress-bar').style.width=(state.i*10)+'%';
    $('q-skill').textContent=q.level+' · '+q.skill;
    $('q-text').textContent=q.q;
    var box=$('options');box.innerHTML='';
    q.o.forEach(function(t,k){
      var b=document.createElement('button');
      b.type='button';b.className='option';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.tabIndex=k===0?0:-1;
      b.innerHTML='<span class="letter">'+'ABCD'[k]+'</span><span class="otext"></span>';
      b.querySelector('.otext').textContent=t;
      b.addEventListener('click',function(){selectOption(k);});
      box.appendChild(b);
    });
    $('next-btn').disabled=true;$('next-hint').hidden=false;
    $('next-btn').textContent=state.i===9?'See results':'Next';
    if(state.i>0)$('q-text').focus({preventScroll:true});
  }

  function selectOption(k){
    var box=$('options');
    var opts=box.querySelectorAll('.option');
    picked=k;
    opts.forEach(function(x,i){
      x.setAttribute('aria-checked', i===k?'true':'false');
      x.tabIndex=i===k?0:-1;
    });
    $('next-btn').disabled=false;$('next-hint').hidden=true;
    $('progress-bar').style.width=((state.i+1)*10)+'%';
  }
  $('options').addEventListener('keydown',function(e){
    var keys={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1};
    if(!(e.key in keys))return;
    var opts=[].slice.call(this.querySelectorAll('.option'));
    if(!opts.length)return;
    e.preventDefault();
    var cur=opts.indexOf(document.activeElement);
    if(cur<0)cur=picked===null?0:picked;
    var next=(cur+keys[e.key]+opts.length)%opts.length;
    selectOption(next);
    opts[next].focus();
  });

  $('next-btn').addEventListener('click',function(){
    if(picked===null)return;
    state.answers[state.i]=picked;
    if(state.i<9){state.i++;renderQ();window.scrollTo({top:0});}
    else { renderResults(); setView('results', true, true); }
  });

  /* ---------- Results ---------- */
  function renderResults(){
    var score=0,missed=[];
    state.bank.forEach(function(q,i){if(state.answers[i]===q.a)score++;else missed.push(i);});
    state.score=score;
    var pk=progKey(state.topic);
    var skillRows=state.bank.map(function(q,i){return {skill:q.skill,ok:state.answers[i]===q.a,next:q.next};});
    if(pk){
      progress[pk]={score:score,skills:skillRows};
      save();
    }
    var cmp=$('score-compare');
    if(state.previous){
      cmp.hidden=false;
      cmp.textContent='Previous score: '+state.previous.score+' / 10 → New score: '+score+' / 10';
    }else{
      cmp.hidden=true;
      cmp.textContent='';
    }

    $('results-kicker').textContent=[state.topic,state.curriculum,state.grade].join(' · ');
    $('results-title').textContent='Here’s how you did, '+firstName(state.name);
    $('score').innerHTML=score+' <small>/ 10</small>';
    $('verdict').textContent=band(score);
    var np=$('next-practice');
    var secNow=sectionOf(state.topic);
    var sectionComplete=!!(secNow&&sectionDone(secNow));
    if(sectionComplete){
      var last=SECTIONS[SECTIONS.length-1].id===secNow.id;
      np.innerHTML='<span class="lbl">Next practice</span><p>'+(last?'Section complete — download your personalized section report PDF below.':'Section complete — download your personalized section report PDF below, or move on to the next section.')+'</p>';
    }else if(missed.length===0){
      np.innerHTML='<span class="lbl">Next practice</span><p>Every sub-skill in '+esc(state.topic)+' held up. Try the next unfinished topic in this section.</p>';
    }else{
      var parts=missed.slice(0,2).map(function(i){return state.bank[i].next;});
      var line=parts.length===2?parts[0]+', then '+parts[1]:parts[0];
      np.innerHTML='<span class="lbl">Next practice</span><p>Focus on '+esc(line)+'.</p>';
    }
    var ol=$('breakdown');ol.innerHTML='';
    state.bank.forEach(function(q,i){
      var ok=state.answers[i]===q.a;
      var li=document.createElement('li');
      li.innerHTML='<span class="qn">Q'+(i+1)+'</span><span class="sk">'+esc(q.skill)+'<span class="lv">'+esc(q.level)+'</span></span><span class="mark '+(ok?'right':'missed')+'">'+(ok?'✓ Right':'✗ Missed')+'</span>';
      ol.appendChild(li);
    });

    var sec=sectionOf(state.topic);
    var rr=$('results-report');
    if(sec&&sectionDone(sec)){
      rr.hidden=false;
      $('results-report-line').textContent='You have finished every topic in '+sec.name+'. Your section report is ready.';
      $('results-pdf').onclick=function(){downloadReport(sec);};
    }else{rr.hidden=true;}

    var rl=$('review-list');rl.innerHTML='';
    state.bank.forEach(function(q,i){
      var pick=state.answers[i],ok=pick===q.a;
      var li=document.createElement('li');
      var opts=q.o.map(function(t,k){
        var cls='',flags='';
        if(k===q.a)cls='is-correct';
        if(k===pick&&!ok)cls='is-wrong';
        if(k===pick)flags+='<span class="flag '+(ok?'you-right':'you-wrong')+'">Your answer</span>';
        if(k===q.a&&!ok)flags+='<span class="flag correct">Correct answer</span>';
        return '<li class="'+cls+'"><span class="letter">'+'ABCD'[k]+'</span><span>'+esc(t)+'</span>'+(flags?'<span class="flags">'+flags+'</span>':'')+'</li>';
      }).join('');
      var ex=ok?('<span class="lbl">Why this is right: </span>'+esc(q.ex)):('<span class="lbl">The rule: </span>'+esc(q.ex)+' <span class="lbl">Where it slipped: </span>'+esc((q.why&&q.why[pick])||'The option chosen does not follow this rule.'));
      li.innerHTML='<div class="rv-head"><span class="rv-num">Question '+(i+1)+' · '+esc(q.skill)+'</span><span class="rv-tag '+(ok?'right':'missed')+'">'+(ok?'Right':'Missed')+'</span></div><p class="rv-q">'+esc(q.q)+'</p><ul class="rv-opts">'+opts+'</ul><p class="rv-ex">'+ex+'</p>';
      rl.appendChild(li);
    });

    $('share-vijay').checked=false;
    $('share-done').hidden=true;$('share-done').textContent='';
    $('send-btn').disabled=false;
    updateSendButton();
    state.summaryText=buildSummary(score,skillRows,missed);
    show('stage-results');
    $('results-title').focus({preventScroll:true});
  }

  function buildSummary(score,skills,missed){
    var strong=[],weak=[];
    (skills||[]).forEach(function(s){(s.ok?strong:weak).push(s.skill);});
    var nextLine;
    var secForSummary=sectionOf(state.topic);
    if(secForSummary&&sectionDone(secForSummary)){
      var lastSec=SECTIONS[SECTIONS.length-1].id===secForSummary.id;
      nextLine=lastSec?'Section complete — download your personalized section report PDF below.':'Section complete — download your personalized section report PDF below, or move on to the next section.';
    }else if(!missed.length)nextLine='Every sub-skill in '+state.topic+' held up. Try the next unfinished topic in this section.';
    else{
      var parts=missed.slice(0,2).map(function(i){return state.bank[i].next;});
      nextLine='Focus on '+(parts.length===2?parts[0]+', then '+parts[1]:parts[0])+'.';
    }
    var lines=[
      'Grammar & Usage Check — score summary',
      '',
      'Name: '+state.name,
      'Email: '+state.email,
      'Curriculum: '+state.curriculum,
      'Grade: '+state.grade,
      'Topic: '+state.topic,
      'Score: '+score+' / 10 ('+band(score)+')'
    ];
    if(state.previous)lines.push('Previous score: '+state.previous.score+' / 10 → New score: '+score+' / 10');
    lines.push('','Strong sub-skills:');
    if(strong.length)strong.forEach(function(s){lines.push('- '+s);});
    else lines.push('- None this time.');
    lines.push('','Sub-skills to practise:');
    if(weak.length)weak.forEach(function(s){lines.push('- '+s);});
    else lines.push('- None missed.');
    lines.push('','Next practice: '+nextLine);
    return lines.join('\n');
  }

  function updateSendButton(){
    var on=$('share-vijay').checked;
    $('share-actions').hidden=!on;
    $('send-btn').disabled=!on;
  }
  $('share-vijay').addEventListener('change',function(){updateSendButton();$('share-done').hidden=true;});
  var sending=false;
  function emailPayload(){
    var sec=sectionOf(state.topic);
    return {
      name:state.name,
      email:state.email,
      curriculum:state.curriculum,
      grade:state.grade,
      section:sec?sec.name:'',
      topic:state.topic,
      score:state.score,
      band:band(state.score),
      summaryText:state.summaryText
    };
  }
  function sendLive(payload){
    var url=APPS_SCRIPT_URL||'https://formsubmit.co/ajax/vijaykumarchsir@gmail.com';
    var body;
    var headers={'Content-Type':'application/json','Accept':'application/json'};
    if(APPS_SCRIPT_URL){
      body=JSON.stringify(payload);
      headers={'Content-Type':'text/plain;charset=utf-8'};
    }else{
      body=JSON.stringify({
        name:payload.name,
        email:payload.email,
        curriculum:payload.curriculum,
        grade:payload.grade,
        section:payload.section,
        topic:payload.topic,
        score:payload.score,
        band:payload.band,
        message:payload.summaryText,
        _subject:'Grammar & Usage Check — '+payload.name+' — '+payload.topic
      });
    }
    return fetch(url,{method:'POST',headers:headers,body:body});
  }
  $('send-btn').addEventListener('click',function(){
    if(!$('share-vijay').checked||sending)return;
    var d=$('share-done');
    function setShareMsg(before, after){
      d.textContent='';
      d.appendChild(document.createTextNode(before));
      var a=document.createElement('a');
      a.href='https://vijaykumarchsir.github.io/free-test-hub.html';
      a.textContent='Vijay Kumar Ch';
      d.appendChild(a);
      d.appendChild(document.createTextNode(after));
    }
    if(!LIVE_EMAIL){
      setShareMsg('Thank you, '+firstName(state.name)+'. This is a preview, so nothing has been emailed. Once the page is live, the plain-text summary will be sent to ', ', Sir at vijaykumarchsir@gmail.com.');
      d.hidden=false;
      return;
    }
    sending=true;
    $('send-btn').disabled=true;
    sendLive(emailPayload()).then(function(res){
      if(!res.ok)throw new Error('send failed');
      setShareMsg('Thank you, '+firstName(state.name)+'. Your score summary was sent to ', ', Sir at vijaykumarchsir@gmail.com.');
      d.hidden=false;
    }).catch(function(){
      sending=false;
      $('send-btn').disabled=false;
      d.textContent='The summary could not be sent. Please try again in a moment.';
      d.hidden=false;
    });
  });

  function showTopicsAgain(){
    var sec=sectionOf(state.topic)||state.section;
    state.topic=null;
    show('stage-choose');
    if(sec){state.section=sec;renderCards();renderTopics();$('topics').hidden=false;$('topics').scrollIntoView({behavior:'auto',block:'start'});}
    else{$('topics').hidden=true;state.section=null;renderCards();}
  }
  $('again-btn').addEventListener('click',function(){
    showTopicsAgain();
    setView('topics', true, true);
  });

  /* ---------- Section report PDF (pure JS, no dependencies) ---------- */
  function gradeNum(){var m=/(\d+)/.exec(state.grade||$('t-grade').value||'');return m?+m[1]:9;}
  function nextSteps(sec,challengeTopics){
    var g=gradeNum(),focus=challengeTopics.length?challengeTopics.join(', '):'the harder questions in each topic';
    if(g<=8)return [
      'Spend fifteen minutes a day on '+focus+', using short sentences you write yourself.',
      'Read one short passage aloud each day and underline the words that follow the rules you missed.',
      'Redo the missed questions in this section after two days, without looking at the review.'
    ];
    if(g<=10)return [
      'Revise '+focus+' and write five sentences of your own for each rule you missed.',
      'In your next essay or comprehension answer, check each sentence for the rules listed under challenge areas.',
      'Within a week, retake your lowest-scoring topics and aim for at least 8 out of 10.'
    ];
    return [
      'Study '+focus+' in longer, formal sentences, including those in your own essays and written responses.',
      'Edit a page of your own writing line by line for the challenge areas listed above.',
      'Retake each topic in this section under timed conditions before your next examination.'
    ];
  }

  function reportLines(sec){
    var L=[];
    var strong=[],challenge=[],strongByTopic=[],missedByTopic=[],weakTopics=[],missedOnlyTopics=[];
    sec.topics.forEach(function(t){
      var p=getProgress(t);if(!p)return;
      var ok=[],miss=[];
      (p.skills||[]).forEach(function(s){(s.ok?ok:miss).push(s.skill);});
      (p.score>=7?strong:challenge).push({topic:t,score:p.score});
      if(ok.length)strongByTopic.push({topic:t,skills:ok});
      if(miss.length)missedByTopic.push({topic:t,skills:miss});
      if(p.score<7)weakTopics.push(t);
      else if(miss.length)missedOnlyTopics.push(t);
    });
    L.push({kind:'kicker',prefix:'Grammar & Usage Check  ·  ',linkText:'Vijay Kumar Ch',url:'https://vijaykumarchsir.github.io/free-test-hub.html'});
    L.push({t:'Section Report',s:24,f:'B',gap:4});
    L.push({t:sec.name,s:15,f:'I',gap:12,c:'soft'});
    L.push({kind:'rule',gap:12});
    L.push({kind:'meta',label:'Name',value:reportName(),gap:4});
    L.push({kind:'meta',label:'Curriculum',value:(state.curriculum||$('t-curriculum').value),gap:4});
    L.push({kind:'meta',label:'Grade',value:(state.grade||$('t-grade').value),gap:16});

    L.push({t:'Scores by topic',s:14,f:'B',gap:8,keep:true});
    sec.topics.forEach(function(t){
      var p=getProgress(t);
      L.push({kind:'score',topic:t,score:p?p.score+' / 10':'not taken',band:p?band(p.score):'',gap:5});
    });
    L.push({kind:'spacer',gap:12});

    L.push({t:'Strong areas',s:14,f:'B',gap:8,keep:true});
    if(strong.length)strong.forEach(function(x){L.push({kind:'bullet',t:x.topic+'  ('+x.score+' / 10)',s:11,gap:3});});
    if(strongByTopic.length){
      L.push({t:'Sub-skills answered correctly',s:10.5,f:'I',gap:5,c:'soft',keep:true});
      strongByTopic.forEach(function(g){
        L.push({kind:'group',t:g.topic,gap:2,keep:true});
        g.skills.forEach(function(sk){L.push({kind:'bullet',t:sk,s:10.5,gap:1,c:'soft',indent:14});});
        L.push({kind:'spacer',gap:2});
      });
    }
    if(!strong.length&&!strongByTopic.length)L.push({t:'No topic reached 7 / 10 yet. Start with the challenge areas below.',s:11,gap:4});
    L.push({kind:'spacer',gap:10});

    L.push({t:'Challenge areas',s:14,f:'B',gap:8,keep:true});
    if(challenge.length)challenge.forEach(function(x){L.push({kind:'bullet',t:x.topic+'  ('+x.score+' / 10)',s:11,gap:3});});
    else missedOnlyTopics.forEach(function(t){var p=getProgress(t);L.push({kind:'bullet',t:t+'  ('+p.score+' / 10), with some sub-skills missed',s:11,gap:3});});
    if(missedByTopic.length){
      L.push({t:'Sub-skills missed',s:10.5,f:'I',gap:5,c:'soft',keep:true});
      missedByTopic.forEach(function(g){
        L.push({kind:'group',t:g.topic,gap:2,keep:true});
        g.skills.forEach(function(sk){L.push({kind:'bullet',t:sk,s:10.5,gap:1,c:'soft',indent:14});});
        L.push({kind:'spacer',gap:2});
      });
    }
    if(!challenge.length&&!missedByTopic.length)L.push({t:'No topic fell below 7 / 10, and no sub-skill was missed.',s:11,gap:4});
    L.push({kind:'spacer',gap:10});

    var focus=weakTopics.length?weakTopics:(missedOnlyTopics.length?missedOnlyTopics:[]);
    var perfect=sec.topics.every(function(topic){var p=getProgress(topic);return p&&p.score===10;});
    L.push({t:'Practical next steps for '+(state.grade||$('t-grade').value||'your grade'),s:14,f:'B',gap:8,keep:true,keepBlock:true});
    if(perfect){
      var idx=SECTIONS.indexOf(sec);
      var next=idx>=0&&idx<SECTIONS.length-1?SECTIONS[idx+1].name:'';
      var praise='You scored 10 / 10 on every topic in '+sec.name+'. That is full mastery.';
      L.push({kind:'bullet',t:praise,s:11,gap:4});
      L.push({kind:'bullet',t:next?('Move on to '+next+' when you are ready.'):'You have completed the last section. Keep using these rules in your own writing.',s:11,gap:4});
    }else{
      nextSteps(sec,focus).forEach(function(x,i){L.push({kind:'number',n:i+1,t:x,s:11,gap:6});});
    }
    if(sec.topics.length>=5){
      L.forEach(function(line){
        if(line.gap)line.gap=Math.max(1, Math.round(line.gap*0.72));
      });
    }
    return L;
  }

  var WIN={0x2018:0x91,0x2019:0x92,0x201C:0x93,0x201D:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x2026:0x85,0x00B7:0xB7};
  function pdfStr(s){
    var out='';
    for(var i=0;i<s.length;i++){
      var c=s.charCodeAt(i);
      if(WIN[c])c=WIN[c];
      if(c>255)c=63;
      var ch=String.fromCharCode(c);
      out+=(ch==='('||ch===')'||ch==='\\')?'\\'+ch:ch;
    }
    return out;
  }
  var measureCtx=null;
  function textWidth(text,size,font){
    if(!measureCtx)measureCtx=document.createElement('canvas').getContext('2d');
    var face=font==='B'?'Times New Roman, Times, serif':font==='I'?'Times New Roman, Times, serif':'Times New Roman, Times, serif';
    var style=(font==='I'?'italic ':'')+(font==='B'?'bold ':'');
    measureCtx.font=style+size+'px '+face;
    return measureCtx.measureText(text).width;
  }
  function wrap(text,size,width,font){
    var words=String(text).split(' '),lines=[],cur='';
    words.forEach(function(w){
      var test=cur?cur+' '+w:w;
      if(textWidth(test,size,font)>width&&cur){lines.push(cur);cur=w;}else cur=test;
    });
    if(cur)lines.push(cur);
    return lines.length?lines:[''];
  }

  function buildPdf(lines, compact){
    var W=595.28,H=841.89,ML=58,MR=58,BOTTOM=68,pages=[],cur=[],y=H-58;
    var contentW=W-ML-MR;
    function newPage(){pages.push(cur);cur=[];y=H-58;}
    function need(h){if(y-h<BOTTOM)newPage();}
    function ink(c){return c==='soft'?'0.353 0.318 0.278':c==='pen'?'0.541 0.169 0.169':'0.122 0.106 0.086';}
    function addText(text,x,size,font,c){
      cur.push({type:'text',t:text,x:x,y:y-size,s:size,f:font||'R',c:c});
    }

    lines.forEach(function(l,li){
      if(l.kind==='spacer'){y-=l.gap||8;return;}
      if(l.kind==='rule'){
        need(10);
        cur.push({type:'rule',x1:ML,x2:W-MR,y:y-2});
        y-= (l.gap||10);
        return;
      }
      if(l.kind==='kicker'){
        need(16);
        if(l.linkText&&l.url){
          var px=ML;
          if(l.prefix){
            addText(l.prefix,px,9,'R','soft');
            px+=textWidth(l.prefix,9,'R');
          }
          var lw=textWidth(l.linkText,9,'R');
          addText(l.linkText,px,9,'R','pen');
          cur.push({type:'link',x1:px,y1:y-11,x2:px+lw,y2:y,url:l.url,underlineY:y-10.5});
        }else{
          addText(l.t,ML,9,'R','soft');
        }
        y-=18;
        return;
      }
      if(l.kind==='meta'){
        need(16);
        addText(l.label,ML,10.5,'R','soft');
        addText(l.value,ML+78,11,'R');
        y-=15+(l.gap||0);
        return;
      }
      if(l.kind==='score'){
        need(18);
        addText(l.topic,ML,11,'R');
        var scoreRight=W-MR-118;
        var sw=textWidth(l.score,11,'R');
        addText(l.score,scoreRight-sw,11,'R');
        if(l.band)addText(l.band,W-MR-108,11,'R','soft');
        y-=16+(l.gap||0);
        return;
      }

      if(l.keepBlock){
        var bh=((l.s||14)*1.38)+(l.gap||0);
        for(var bi=li+1;bi<lines.length;bi++){
          var bx=lines[bi];
          if(bx.kind==='spacer'){bh+=(bx.gap||0);continue;}
          var bws=wrap(bx.t||'',bx.s||11,contentW-18,bx.f||'R');
          bh+=bws.length*((bx.s||11)*1.30)+(bx.gap||0);
        }
        if(y-bh<BOTTOM && y<H-80)newPage();
      }
      if(l.kind==='group'){
        var gh=((l.s||10.5)*1.38)+(l.gap||0);
        for(var gi=li+1;gi<lines.length;gi++){
          var nx=lines[gi];
          if(nx.kind==='bullet'){gh+=((nx.s||10.5)*1.30)+(nx.gap||0);continue;}
          if(nx.kind==='spacer'){gh+=(nx.gap||0);continue;}
          break;
        }
        if(y-gh<BOTTOM && y<H-80)newPage();
      }
      var size=l.s||11;
      var font=l.f||'R';
      var indent=0, hang=0, prefix='';
      if(l.kind==='bullet'){indent=(l.indent||0); hang=14; prefix='•';}
      if(l.kind==='number'){indent=0; hang=18; prefix=l.n+'.';}
      if(l.kind==='group'){indent=0; font='B'; size=10.5;}
      var avail=contentW-indent-hang;
      var ws=wrap(l.t,size,avail,font);
      var lh=size*(compact?1.16:1.30);
      var blockH=ws.length*lh+(l.gap||0);
      if(l.keep){
        var follow=0;
        for(var k=li+1;k<lines.length&&k<=li+2;k++){
          if(lines[k].kind==='spacer')continue;
          follow+=((lines[k].s||11)*1.30)+4;
          if(lines[k].kind!=='group')break;
        }
        if(y-(lh+follow)<BOTTOM)newPage();
      }
      ws.forEach(function(w,idx){
        need(lh);
        if(idx===0&&prefix)addText(prefix,ML+indent,size,font,l.c);
        addText(w,ML+indent+hang,size,font,l.c);
        y-=lh;
      });
      y-=l.gap||0;
    });
    pages.push(cur);

    var objs=[];
    var fontR=3+pages.length*2, fontB=fontR+1, fontI=fontR+2;
    var nextObj=fontI+1;
    var hubUrl='https://vijaykumarchsir.github.io/free-test-hub.html';
    objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
    objs[2]='<< /Type /Pages /Kids ['+pages.map(function(_,i){return (3+i*2)+' 0 R';}).join(' ')+'] /Count '+pages.length+' >>';
    objs[fontR]='<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>';
    objs[fontB]='<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>';
    objs[fontI]='<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>';
    pages.forEach(function(pg,i){
      var pid=3+i*2,cid=pid+1;
      var st='', annots=[];
      pg.forEach(function(it){
        if(it.type==='rule'){
          st+='0.72 0.66 0.58 RG 0.6 w '+it.x1.toFixed(2)+' '+it.y.toFixed(2)+' m '+it.x2.toFixed(2)+' '+it.y.toFixed(2)+' l S\n';
          return;
        }
        if(it.type==='link'){
          st+='0.541 0.169 0.169 RG 0.4 w '+it.x1.toFixed(2)+' '+it.underlineY.toFixed(2)+' m '+it.x2.toFixed(2)+' '+it.underlineY.toFixed(2)+' l S\n';
          var aid=nextObj++;
          objs[aid]='<< /Type /Annot /Subtype /Link /Rect ['+it.x1.toFixed(2)+' '+it.y1.toFixed(2)+' '+it.x2.toFixed(2)+' '+it.y2.toFixed(2)+'] /Border [0 0 0] /A << /Type /Action /S /URI /URI ('+pdfStr(it.url)+') >> >>';
          annots.push(aid+' 0 R');
          return;
        }
        st+='BT /'+it.f+' '+it.s+' Tf '+ink(it.c)+' rg '+it.x.toFixed(2)+' '+it.y.toFixed(2)+' Td ('+pdfStr(it.t)+') Tj ET\n';
      });
      // footer with clickable Vijay Kumar Ch link
      var foot='Page '+(i+1)+' of '+pages.length;
      var fw=textWidth(foot,9,'R');
      var fPre='Grammar & Usage Check  ·  ', fLink='Vijay Kumar Ch';
      var fPreW=textWidth(fPre,9,'R'), fLinkW=textWidth(fLink,9,'R');
      var fx1=ML+fPreW, fx2=fx1+fLinkW;
      st+='0.72 0.66 0.58 RG 0.5 w '+ML.toFixed(2)+' 46 m '+(W-MR).toFixed(2)+' 46 l S\n';
      st+='BT /R 9 Tf 0.353 0.318 0.278 rg '+ML.toFixed(2)+' 32 Td ('+pdfStr(fPre)+') Tj ET\n';
      st+='BT /R 9 Tf 0.541 0.169 0.169 rg '+fx1.toFixed(2)+' 32 Td ('+pdfStr(fLink)+') Tj ET\n';
      st+='0.541 0.169 0.169 RG 0.4 w '+fx1.toFixed(2)+' 30.50 m '+fx2.toFixed(2)+' 30.50 l S\n';
      var faid=nextObj++;
      objs[faid]='<< /Type /Annot /Subtype /Link /Rect ['+fx1.toFixed(2)+' 29.00 '+fx2.toFixed(2)+' 42.00] /Border [0 0 0] /A << /Type /Action /S /URI /URI ('+pdfStr(hubUrl)+') >> >>';
      annots.push(faid+' 0 R');
      st+='BT /R 9 Tf 0.353 0.318 0.278 rg '+(W-MR-fw).toFixed(2)+' 32 Td ('+pdfStr(foot)+') Tj ET\n';
      objs[pid]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /R '+fontR+' 0 R /B '+fontB+' 0 R /I '+fontI+' 0 R >> >> /Contents '+cid+' 0 R /Annots ['+annots.join(' ')+'] >>';
      objs[cid]='<< /Length '+st.length+' >>\nstream\n'+st+'endstream';
    });
    var pdf='%PDF-1.4\n',offs=[];
    for(var n=1;n<objs.length;n++){offs[n]=pdf.length;pdf+=n+' 0 obj\n'+objs[n]+'\nendobj\n';}
    var xref=pdf.length;
    pdf+='xref\n0 '+objs.length+'\n0000000000 65535 f \n';
    for(var m=1;m<objs.length;m++){pdf+=('0000000000'+offs[m]).slice(-10)+' 00000 n \n';}
    pdf+='trailer\n<< /Size '+objs.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
    var bytes=new Uint8Array(pdf.length);
    for(var b=0;b<pdf.length;b++)bytes[b]=pdf.charCodeAt(b)&255;
    return new Blob([bytes],{type:'application/pdf'});
  }

  function downloadReport(sec){
    if(!sectionDone(sec))return;
    var liveName=reportName();
    if(liveName)state.name=liveName;
    if(!state.grade)state.grade=$('t-grade').value;
    if(!state.curriculum)state.curriculum=$('t-curriculum').value;
    var blob=buildPdf(reportLines(sec), sec.topics.length>=5);
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');
    var who=(reportName()||'student').replace(/[^A-Za-z0-9]+/g,'-');
    a.href=url;a.download=who+'-'+sec.name.replace(/[^A-Za-z0-9]+/g,'-')+'-Section-Report.pdf';
    document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(url);a.remove();},1500);
  }

  function showChoose(){
    show('stage-choose');
    $('topics').hidden=true;
    state.section=null;
    state.topic=null;
    renderCards();
  }
  function setView(view, push, replace){
    var prev=currentView;
    currentView=view;
    var url='#'+view;
    if(!historyReady){
      history.replaceState({view:view}, '', url);
      historyReady=true;
      return;
    }
    if(replace || (push && location.hash===url))history.replaceState({view:view}, '', url);
    else if(push)history.pushState({view:view}, '', url);
    else history.replaceState({view:view}, '', url);
  }
  function applyView(view){
    if(view==='quiz' && state.bank && state.bank.length){
      show('stage-test');
      currentView='quiz';
      return;
    }
    if(view==='results' && state.bank && state.answers && state.answers.length===10){
      show('stage-results');
      currentView='results';
      return;
    }
    if(view==='topics' && state.section){
      show('stage-choose');
      $('topics').hidden=false;
      renderCards();
      renderTopics();
      currentView='topics';
      return;
    }
    showChoose();
    currentView='choose';
  }
  window.addEventListener('popstate', function(e){
    var hash=(location.hash||'').replace('#','');
    if(hash==='main' || hash===''){
      return;
    }
    var view=(e.state && e.state.view) || hash;
    if(['choose','topics','quiz','results'].indexOf(view)<0)return;
    if(currentView==='quiz' && view!=='quiz' && view!=='results'){
      var leave=window.confirm('Leave this quiz? Your answers for this topic will not be saved.');
      if(!leave){
        history.pushState({view:'quiz'}, '', '#quiz');
        return;
      }
    }
    applyView(view);
  });

  $('reset-progress').addEventListener('click', function(){
    $('reset-confirm').hidden=false;
  });
  $('reset-no').addEventListener('click', function(){
    $('reset-confirm').hidden=true;
  });
  $('reset-yes').addEventListener('click', function(){
    progress={};
    try{
      localStorage.removeItem(STORE);
      localStorage.removeItem(PROFILE);
    }catch(e){markStorageFailed();}
    state.name='';state.email='';state.curriculum='';state.grade='';
    state.section=null;state.topic=null;
    $('t-name').value='';
    $('t-email').value='';
    $('t-curriculum').value='';
    $('t-grade').value='';
    if($('other-note'))$('other-note').hidden=true;
    $('reset-confirm').hidden=true;
    showChoose();
    syncView('choose');
  });

  var savedProfile=loadProfile();
  if(savedProfile.name){$('t-name').value=savedProfile.name;state.name=savedProfile.name;}
  if(savedProfile.email){$('t-email').value=savedProfile.email;state.email=savedProfile.email;}
  if(savedProfile.curriculum){
    $('t-curriculum').value=savedProfile.curriculum;
    state.curriculum=savedProfile.curriculum;
    if($('other-note'))$('other-note').hidden=savedProfile.curriculum!=='Other';
  }
  if(savedProfile.grade){$('t-grade').value=savedProfile.grade;state.grade=savedProfile.grade;}
  if(storageFailed && $('storage-note'))$('storage-note').hidden=false;

  setLocked(!$('t-curriculum').value);
  setView('choose', false);
})();
