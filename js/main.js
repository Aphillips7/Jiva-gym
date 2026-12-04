(function(){
  // Pega aquí la URL de la app web de Google Apps Script (ver extras/lista-interesados.gs). Vacío = desactivado.
  var LEADS_URL='';
  // ---------- Intro (se muestra en cada carga, arranca cuando logo y letra están listos) ----------
  var intro=document.getElementById('intro'), H=document.documentElement;
  function markSeen(){ try{sessionStorage.setItem('jivaIntro',Date.now())}catch(e){} }
  function endIntro(){ if(intro.classList.contains('done')) return; intro.classList.add('done'); H.classList.remove('intro-on'); markSeen(); startLeds(); document.dispatchEvent(new Event('introdone')); setTimeout(function(){intro.style.display='none'},800); }
  // Se salta si ya se vio hace poco en esta pestaña, si la pestaña se abrió en segundo plano o si el usuario pidió menos movimiento
  var skipIntro=H.classList.contains('no-intro') || document.visibilityState==='hidden' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(skipIntro){ intro.classList.add('done'); intro.style.display='none'; markSeen(); setTimeout(startLeds,50); }
  else {
    H.classList.add('intro-on');
    var started=false, t;
    function startIntro(){
      if(started) return; started=true;
      requestAnimationFrame(function(){ intro.classList.add('s1'); });
      setTimeout(function(){intro.classList.add('s2')},550);
      setTimeout(function(){intro.classList.add('s3')},850);
      setTimeout(function(){intro.classList.add('out')},2300);
      t=setTimeout(endIntro,2700);
    }
    var img=intro.querySelector('img');
    var imgReady=new Promise(function(r){ if(!img||img.complete) return r(); img.addEventListener('load',r); img.addEventListener('error',r); });
    var fontReady=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
    Promise.all([imgReady,fontReady]).then(startIntro);
    setTimeout(startIntro,900); // por si algo tarda demasiado
    intro.addEventListener('click',function(){clearTimeout(t);endIntro()});
  }
  // Al volver con "atrás" o al reabrir la pestaña desde memoria: nunca repetir ni dejar la intro a medias
  addEventListener('pageshow',function(e){ if(e.persisted){ intro.classList.add('done'); intro.style.display='none'; H.classList.remove('intro-on'); } });

  // ---------- Hex LED wall ----------
  var svg=document.getElementById('hex'); var cells=[];
  function buildHex(){
    var W=1200,H=900,r=58; svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.innerHTML='';cells=[];
    var w=Math.sqrt(3)*r, h=1.5*r, gap=10;
    for(var row=-1; row*h < H+r; row++){
      for(var col=-1; col*w < W+w; col++){
        var cx=col*(w)+(row%2?w/2:0), cy=row*h, pts=[];
        for(var k=0;k<6;k++){var a=Math.PI/180*(60*k-30);pts.push((cx+(r-gap/2)*Math.cos(a)).toFixed(1)+','+(cy+(r-gap/2)*Math.sin(a)).toFixed(1));}
        var p=document.createElementNS('http://www.w3.org/2000/svg','polygon');p.setAttribute('points',pts.join(' '));svg.appendChild(p);cells.push({el:p,cx:cx,cy:cy});
      }
    }
  }
  buildHex();
  var ledsStarted=false;
  function startLeds(){
    if(ledsStarted) return; ledsStarted=true;
    var order=cells.slice().sort(function(a,b){return (a.cx+a.cy*0.6)-(b.cx+b.cy*0.6)});
    order.forEach(function(c,i){
      var rnd=Math.random(); if(rnd<0.42) return;
      setTimeout(function(){ c.el.classList.add(rnd>0.93?'red':(rnd>0.82?'hot':'on')); }, 40+i*9);
    });
    setInterval(function(){
      var c=cells[Math.floor(Math.random()*cells.length)];
      if(!c) return; var cls=c.el.getAttribute('class');
      c.el.setAttribute('class', cls? '' : (Math.random()>.85?'hot':'on'));
    },700);
  }


  // ---------- Titular: letras que suben desde una máscara ----------
  (function(){
    var h=document.querySelector('#hero h1.roll'); if(!h) return;
    var words=h.dataset.words.split('|');
    function build(text){
      var w=document.createElement('span'); w.className='rw'; var i=0;
      text.split(' ').forEach(function(word,wi){
        var wd=document.createElement('span'); wd.className='rwd';
        for(var k=0;k<word.length;k++){ var c=document.createElement('span'); c.className='rc'; c.textContent=word[k]; c.style.setProperty('--d',(i++*28)+'ms'); wd.appendChild(c); }
        w.appendChild(wd); if(wi<text.split(' ').length-1) w.appendChild(document.createTextNode(' '));
      });
      return w;
    }
    h.textContent=''; h.setAttribute('aria-live','off');
    var els=words.map(function(t){var w=build(t);h.appendChild(w);return w;});
    var cur=0, tA, tB, tNext;
    var bar=document.createElement('span'); bar.className='rwipe'; h.appendChild(bar);
    function show(n){ els.forEach(function(w,i){ if(i!==n) w.classList.remove('in'); }); void els[n].offsetWidth; els[n].classList.add('in'); }
    function go(n){
      var prev=cur; cur=n; clearTimeout(tA); clearTimeout(tB);
      var wp=els[prev].getBoundingClientRect(), wn=els[n].getBoundingClientRect(), hb=h.getBoundingClientRect();
      var w=Math.max(wp.width,wn.width), top=Math.min(wp.top,wn.top)-hb.top, bot=Math.max(wp.bottom,wn.bottom)-hb.top;
      bar.style.width=w+'px'; bar.style.top=top+'px'; bar.style.height=(bot-top)+'px';
      bar.className='rwipe cover';
      tA=setTimeout(function(){
        els.forEach(function(x){ x.classList.add('snap'); x.classList.remove('in'); });
        void h.offsetWidth; els.forEach(function(x){ x.classList.remove('snap'); });
        bar.className='rwipe reveal'; show(cur);
        tB=setTimeout(function(){ bar.className='rwipe'; }, 700);
      }, 480);
    }
    var reduceH=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function next(){ clearTimeout(tNext); if(reduceH) return; tNext=setTimeout(function(){ if(!document.hidden) go((cur+1)%els.length); next(); }, 3800); }
    var rolled=false; function startRoll(){ if(rolled) return; rolled=true; setTimeout(function(){ show(0); next(); },200); }
    if(document.getElementById('intro').classList.contains('done')) startRoll(); else document.addEventListener('introdone',startRoll);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden){ show(cur); next(); } });
  })();

  // ---------- Pase de prueba: se abre al pedirlo ----------
  (function(){
    var sec=document.getElementById('pase'); if(!sec) return;
    function openPase(scroll){
      sec.classList.add('open');
      sec.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')});
      if(scroll) requestAnimationFrame(function(){ sec.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(function(){ var f=document.getElementById('fName'); if(f) f.focus({preventScroll:true}); },700); });
    }
    document.querySelectorAll('a[href="#pase"]').forEach(function(a){
      a.addEventListener('click',function(e){ e.preventDefault(); openPase(true); });
    });
    if(location.hash==='#pase') openPase(true);
  })();


  // ---------- Portada en celular: cargar el video solo en pantallas chicas ----------
  (function(){
    var v=document.querySelector('.hero-video'); if(!v) return;
    if(!matchMedia('(max-width: 859px)').matches) return;
    v.muted=true; v.defaultMuted=true; v.playsInline=true; v.setAttribute('muted',''); v.setAttribute('playsinline','');
    v.src=v.dataset.src; v.preload='auto'; v.load();
    function tryPlay(){ if(!v.paused) return; var p=v.play(); if(p&&p.catch)p.catch(function(){}); }
    v.addEventListener('canplay',tryPlay,{once:true}); tryPlay();
    v.addEventListener('playing',function(){ v.classList.add('on'); });
    // Si el iPhone bloquea el autoplay (modo ahorro de batería), arranca con el primer toque o scroll
    ['touchstart','scroll','click'].forEach(function(ev){ addEventListener(ev,function h(){ tryPlay(); if(!v.paused) removeEventListener(ev,h); },{passive:true}); });
    document.addEventListener('introdone',tryPlay);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) tryPlay(); });
    addEventListener('pageshow',tryPlay);
  })();

  // ---------- Video de portada en computadora ----------
  (function(){
    var v=document.querySelector('.hero-vd'); if(!v || !matchMedia('(min-width: 860px)').matches) return;
    v.muted=true; v.playsInline=true; v.src=v.dataset.src; v.preload='auto'; v.load();
    function tryPlay(){ if(!v.paused) return; var p=v.play(); if(p&&p.catch)p.catch(function(){}); }
    v.addEventListener('canplay',tryPlay,{once:true}); tryPlay();
    document.addEventListener('introdone',tryPlay);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) tryPlay(); });
  })();

  // ---------- Botones de planes: llevan a Contáctanos con el plan elegido ----------
  (function(){
    var sec=document.getElementById('contacto'), box=document.getElementById('cPlan'), wa=document.getElementById('cWa'); if(!sec) return;
    document.querySelectorAll('.plan-go').forEach(function(a){
      a.addEventListener('click',function(e){
        e.preventDefault();
        var card=a.closest('.scard'), name=card?card.querySelector('h3').textContent.trim():'', price=card?card.querySelector('.bigprice').textContent.replace(/\s+/g,''):'';
        if(name){
          box.innerHTML='Plan elegido: <b>'+name+'</b> · '+price; box.hidden=false;
          wa.href='https://wa.me/50769554652?text='+encodeURIComponent('Hola Jiva Gym, quiero el plan de '+name.toLowerCase()+' ('+price+'). ¿Cómo me inscribo?');
        }
        sec.querySelectorAll('.rv').forEach(function(x){x.classList.add('in')});
        sec.scrollIntoView({behavior:'smooth',block:'center'});
      });
    });
  })();


  // ---------- Menú de Jiva Coffee ----------
  (function(){
    var M=document.getElementById('menuCoffee'); if(!M) return;
    var DATA={"order": ["Cafés y bebidas", "Bebidas frías", "Batidos", "Combos", "Salados saludables", "Derretidos y panadería", "Galletas"], "items": [{"c": "Galletas", "n": "Galletas chispas de chocolate", "d": "Ricas galletas recién horneadas de chispas de chocolate.", "p": 1.25, "i": "assets/img/coffee/galletas-chispas-de-chocolate.jpg"}, {"c": "Combos", "n": "Pancakes proteicos full house", "d": "3 pancakes proteicos (huevo, avena, canela, proteína y banana) + huevo y bacon. Incluye una bebida (fría 12 oz o caliente 8 oz).", "p": 7.5, "i": "assets/img/coffee/pancakes-proteicos-full-house.jpg"}, {"c": "Combos", "n": "Pancakes full time power", "d": "3 pancakes, bacon y huevos revueltos. Incluye una bebida (fría 12 oz o caliente 8 oz).", "p": 6.5, "i": "assets/img/coffee/pancakes-full-time-power.jpg"}, {"c": "Combos", "n": "Waffles hat trick", "d": "Omelette de jamón con queso, waffles y bacon. Incluye una bebida (fría 12 oz o caliente 8 oz).", "p": 7.5, "i": "assets/img/coffee/waffles-hat-trick.jpg"}, {"c": "Combos", "n": "Pancakes and drink", "d": "3 pancakes tradicionales y una bebida (fría 12 oz o caliente 8 oz).", "p": 5, "i": "assets/img/coffee/pancakes-and-drink.jpg"}, {"c": "Combos", "n": "Pancakes proteicos and drink", "d": "3 pancakes proteicos (proteína, canela, huevo y avena) y una bebida (fría 12 oz o caliente 8 oz).", "p": 6, "i": "assets/img/coffee/pancakes-proteicos-and-drink.jpg"}, {"c": "Combos", "n": "Café con leche + empanada argentina", "d": "Empanada gourmet argentina con café con leche.", "p": 3.25, "i": "assets/img/coffee/cafe-con-leche-empanada-argentina.jpg"}, {"c": "Combos", "n": "Café negro + empanada argentina", "d": "Café negro fuerte con una empanada gourmet argentina.", "p": 3, "i": "assets/img/coffee/cafe-negro-empanada-argentina.jpg"}, {"c": "Combos", "n": "Emparedado de pechuga + batido de proteína", "d": "Emparedado de pechuga de pollo en pan de especias con un batido de proteína.", "p": 7, "i": "assets/img/coffee/emparedado-de-pechuga-batido-de-proteina.jpg"}, {"c": "Combos", "n": "Fit and fresh", "d": "Ensalada César con una bebida fría a elegir: iced coffee, matcha o chai.", "p": 6.5, "i": "assets/img/coffee/fit-and-fresh.jpg"}, {"c": "Combos", "n": "Antojo que te mereces", "d": "Emparedado de atún, pura proteína, con una bebida fría a elegir: iced coffee, matcha o chai.", "p": 5.99, "i": "assets/img/coffee/antojo-que-te-mereces.jpg"}, {"c": "Salados saludables", "n": "Empanadas argentinas gourmet", "d": "Rellenas de carne sazonada, crujientes por fuera y jugosas por dentro.", "p": 1.5, "i": "assets/img/coffee/empanadas-argentinas-gourmet.jpg"}, {"c": "Salados saludables", "n": "Ensalada César", "d": "Lechuga fresca, pollo, crutones y aderezo César con queso parmesano.", "p": 5.75, "i": "assets/img/coffee/ensalada-cesar.jpg"}, {"c": "Salados saludables", "n": "Wrap de pechuga de pollo", "d": "Tortilla rellena de pechuga de pollo, vegetales frescos y aderezo especial.", "p": 6.99, "i": "assets/img/coffee/wrap-de-pechuga-de-pollo.jpg"}, {"c": "Salados saludables", "n": "Sándwich de pechuga de pollo", "d": "Pechuga de pollo, lechuga y salsas.", "p": 4.99, "i": "assets/img/coffee/sandwich-de-pechuga-de-pollo.jpg"}, {"c": "Salados saludables", "n": "Atún", "d": "Preparado con atún fresco, mayonesa y vegetales.", "p": 5.75, "i": "assets/img/coffee/atun.jpg"}, {"c": "Derretidos y panadería", "n": "Sándwich de queso", "d": "Pan caliente con queso derretido, sencillo y delicioso.", "p": 2, "i": "assets/img/coffee/sandwich-de-queso.jpg"}, {"c": "Batidos", "n": "Batido de fresa", "d": "Frutas naturales, refrescante. 16 oz.", "p": 4.99, "i": "assets/img/coffee/batido-de-fresa.jpg"}, {"c": "Batidos", "n": "Batido de guineo", "d": "Ideal para energía y recuperación.", "p": 4.99, "i": "assets/img/coffee/batido-de-guineo.jpg"}, {"c": "Batidos", "n": "Batido de proteína poderoso", "d": "Batido de proteína de 16 oz.", "p": 4.99, "i": "assets/img/coffee/batido-de-proteina-poderoso.jpg"}, {"c": "Batidos", "n": "Batido whey protein", "d": "Proteína para mantener la estética y el cuidado de tu cuerpo. 16 oz.", "p": 5.5, "i": "assets/img/coffee/batido-whey-protein.jpg"}, {"c": "Batidos", "n": "Batido de piña", "d": "Piña natural, delicioso y saludable. 16 oz.", "p": 5, "i": "assets/img/coffee/batido-de-pina.jpg"}, {"c": "Batidos", "n": "Batido de mango", "d": "Con frutas naturales frescas. 16 oz.", "p": 4.99, "i": "assets/img/coffee/batido-de-mango.jpg"}, {"c": "Batidos", "n": "Batido de frutos rojos", "d": "Mezcla natural de frutos rojos.", "p": 4.99, "i": "assets/img/coffee/batido-de-frutos-rojos.jpg"}, {"c": "Cafés y bebidas", "n": "Café negro gourmet", "d": "Clásico café fuerte y aromático.", "p": 1.5, "i": "assets/img/coffee/cafe-negro-gourmet.jpg"}, {"c": "Cafés y bebidas", "n": "Café con leche gourmet", "d": "Equilibrio perfecto entre café y leche cremosa.", "p": 2, "i": "assets/img/coffee/cafe-con-leche-gourmet.jpg"}, {"c": "Cafés y bebidas", "n": "Latte gourmet", "d": "Espuma de leche y café en perfecta armonía.", "p": 2, "i": "assets/img/coffee/latte-gourmet.jpg"}, {"c": "Cafés y bebidas", "n": "Capuchino gourmet", "d": "Café con abundante leche espumosa, suave y cremoso.", "p": 2.5, "i": "assets/img/coffee/capuchino-gourmet.jpg"}, {"c": "Cafés y bebidas", "n": "Chocolate caliente gourmet", "d": "Bebida dulce y reconfortante de cacao.", "p": 2.5, "i": "assets/img/coffee/chocolate-caliente-gourmet.jpg"}, {"c": "Cafés y bebidas", "n": "Espresso", "d": "Shot intenso de café concentrado.", "p": 2.99, "i": "assets/img/coffee/espresso.jpg"}, {"c": "Cafés y bebidas", "n": "Matcha caliente", "d": "Té verde japonés, suave y energizante.", "p": 3.25, "i": "assets/img/coffee/matcha-caliente.jpg"}, {"c": "Cafés y bebidas", "n": "Chai caliente", "d": "Mezcla aromática de especias y té.", "p": 3.25, "i": "assets/img/coffee/chai-caliente.jpg"}, {"c": "Cafés y bebidas", "n": "Mocaccino", "d": "Café gourmet con chocolate premium.", "p": 3.5, "i": "assets/img/coffee/mocaccino.jpg"}, {"c": "Bebidas frías", "n": "Iced coffee", "d": "Café frío, refrescante y energizante.", "p": 3.5, "i": "assets/img/coffee/iced-coffee.jpg"}, {"c": "Bebidas frías", "n": "Matcha frío", "d": "Té verde frío, ligero y refrescante.", "p": 4, "i": "assets/img/coffee/matcha-frio.jpg"}, {"c": "Bebidas frías", "n": "Chai frío", "d": "Té especiado frío, dulce y aromático.", "p": 4, "i": "assets/img/coffee/chai-frio.jpg"}]};
    var WA='50769554652', tabs=document.getElementById('cmTabs'), list=document.getElementById('cmList'), sc=document.getElementById('cmScroll'), H=document.documentElement;
    function topOf(el){ return el.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop; }
    function money(p){ return '$'+p.toFixed(2); }
    function esc(t){ return t.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}); }
    var html='', th='';
    DATA.order.forEach(function(cat,ci){
      var its=DATA.items.filter(function(i){return i.c===cat}); if(!its.length) return;
      var id='cm-'+ci;
      th+='<button type="button" data-t="'+id+'">'+esc(cat)+'</button>';
      html+='<section class="cm-cat" id="'+id+'"><h3>'+esc(cat)+'</h3><div class="cm-grid">';
      its.forEach(function(i){
        var k=DATA.items.indexOf(i);
        html+='<article class="cm-item" data-k="'+k+'"><img class="cm-img" src="'+i.i+'" alt="'+esc(i.n)+'" loading="lazy" width="300" height="300"><div class="cm-body"><h4>'+esc(i.n)+'</h4><p>'+esc(i.d)+'</p><div class="cm-row"><b>'+money(i.p)+'</b><div class="cm-ctrl" data-k="'+k+'"></div></div></div></article>';
      });
      html+='</div></section>';
    });
    tabs.innerHTML=th; list.innerHTML=html;
    // --- Pedido (carrito) ---
    var cart={}; try{ cart=JSON.parse(localStorage.getItem('jivaCart')||'{}')||{}; }catch(e){ cart={}; }
    var PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', MINUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg>';
    var bar=document.getElementById('cmBar'), sheet=document.getElementById('cmSheet'), lines=document.getElementById('cmLines');
    function saveCart(){ try{ localStorage.setItem('jivaCart',JSON.stringify(cart)); }catch(e){} }
    function ctrlHTML(k){ var q=cart[k]||0; return q? '<div class="cm-step"><button type="button" data-a="-" data-k="'+k+'" aria-label="Quitar uno">'+MINUS+'</button><span>'+q+'</span><button type="button" data-a="+" data-k="'+k+'" aria-label="Agregar uno">'+PLUS+'</button></div>' : '<button type="button" class="cm-add" data-a="+" data-k="'+k+'" aria-label="Agregar '+esc(DATA.items[k].n)+'">'+PLUS+'</button>'; }
    function totals(){ var n=0,t=0; Object.keys(cart).forEach(function(k){ n+=cart[k]; t+=cart[k]*DATA.items[k].p; }); return {n:n,t:t}; }
    function render(){
      M.querySelectorAll('.cm-ctrl').forEach(function(c){ c.innerHTML=ctrlHTML(c.dataset.k); });
      var T=totals(); M.classList.toggle('has-cart',T.n>0);
      document.getElementById('cmBarN').textContent=T.n+(T.n===1?' producto':' productos');
      document.getElementById('cmBarT').textContent=money(T.t);
      var lh=''; Object.keys(cart).forEach(function(k){ var it=DATA.items[k]; lh+='<div class="cm-line"><img src="'+it.i+'" alt=""><div class="cm-lt"><b>'+esc(it.n)+'</b><span>'+money(it.p*cart[k])+'</span></div><div class="cm-ctrl2">'+ctrlHTML(k)+'</div></div>'; });
      lines.innerHTML=lh||'<p class="cm-empty">Tu pedido está vacío.</p>';
      document.getElementById('cmSheetT').textContent=money(T.t);
      if(!T.n) closeSheet();
    }
    function change(k,d){ cart[k]=(cart[k]||0)+d; if(cart[k]<=0) delete cart[k]; saveCart(); render(); }
    M.addEventListener('click',function(e){ var b=e.target.closest('button[data-a]'); if(!b) return; change(b.dataset.k,b.dataset.a==='+'?1:-1); if(b.dataset.a==='+'&&navigator.vibrate) try{navigator.vibrate(8)}catch(_){}; });
    function openSheet(){ sheet.classList.add('open'); sheet.setAttribute('aria-hidden','false'); }
    function closeSheet(){ sheet.classList.remove('open'); sheet.setAttribute('aria-hidden','true'); }
    bar.addEventListener('click',openSheet);
    document.getElementById('cmSheetClose').addEventListener('click',closeSheet);
    sheet.addEventListener('click',function(e){ if(e.target===sheet) closeSheet(); });
    document.getElementById('cmClear').addEventListener('click',function(){ cart={}; saveCart(); render(); });
    document.getElementById('cmSend').addEventListener('click',function(){
      var T=totals(); if(!T.n) return;
      var txt='Hola Jiva Coffee, quiero hacer este pedido:\n'; Object.keys(cart).forEach(function(k){ var it=DATA.items[k]; txt+='\n• '+cart[k]+'× '+it.n+' — '+money(it.p*cart[k]); });
      txt+='\n\nTotal: '+money(T.t);
      var nota=document.getElementById('cmNote').value.trim(), nom=document.getElementById('cmName').value.trim();
      if(nota) txt+='\nNota: '+nota; if(nom) txt+='\nA nombre de: '+nom;
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(txt),'_blank','noopener');
    });
    render();
    var btns=[].slice.call(tabs.querySelectorAll('button'));
    btns.forEach(function(b){ b.addEventListener('click',function(){ lockT=Date.now()+900; active(b); var t=document.getElementById(b.dataset.t); sc.scrollTo({top:topOf(t)-tabs.offsetHeight-6,behavior:'smooth'}); }); });
    var lockT=0;
    function active(force){ if(!force && Date.now()<lockT) return; var y=sc.scrollTop+tabs.offsetHeight+40, cur=btns[0];
      btns.forEach(function(b){ if(topOf(document.getElementById(b.dataset.t))<=y) cur=b; });
      if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-6) cur=btns[btns.length-1];
      if(force && force.nodeType) cur=force;
      btns.forEach(function(b){ var on=b===cur; if(on!==b.classList.contains('on')){ b.classList.toggle('on',on); if(on) tabs.scrollTo({left:b.offsetLeft-16,behavior:'smooth'}); } }); }
    sc.addEventListener('scroll',function(){ requestAnimationFrame(function(){active()}); },{passive:true});
    var pushed=false;
    var vid=document.getElementById('cmVid');
    function vplay(){ if(!vid) return; vid.muted=true; var pr=vid.play(); if(pr&&pr.catch) pr.catch(function(){}); }
    function open(push){ vplay(); M.classList.add('open'); M.setAttribute('aria-hidden','false'); H.classList.add('cm-open'); sc.scrollTop=0; active();
      if(push && location.hash!=='#menu-coffee'){ history.pushState({cm:1},'','#menu-coffee'); pushed=true; } }
    function close(fromPop){ if(!M.classList.contains('open')) return; if(vid) vid.pause(); M.classList.remove('open'); M.setAttribute('aria-hidden','true'); H.classList.remove('cm-open');
      if(!fromPop){ if(pushed){ pushed=false; history.back(); } else if(location.hash==='#menu-coffee'){ history.replaceState(null,'',location.pathname+location.search); } } }
    document.querySelectorAll('[data-open-menu]').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); open(true); }); });
    M.querySelector('.cm-close').addEventListener('click',function(){ close(false); });
    addEventListener('keydown',function(e){ if(e.key==='Escape'){ if(sheet.classList.contains('open')) closeSheet(); else close(false); } });
    addEventListener('popstate',function(){ if(location.hash==='#menu-coffee') open(false); else { pushed=false; close(true); } });
    if(location.hash==='#menu-coffee') open(false);
  })();

  // ---------- Menú celular ----------
  (function(){
    var b=document.getElementById('burger'), m=document.getElementById('mmenu'), H=document.documentElement; if(!b||!m) return;
    function set(open){ H.classList.toggle('menu-open',open); b.setAttribute('aria-expanded',open); b.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú'); m.setAttribute('aria-hidden',!open); }
    b.addEventListener('click',function(){ set(!H.classList.contains('menu-open')); });
    m.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ set(false); }); });
    addEventListener('keydown',function(e){ if(e.key==='Escape') set(false); });
  })();

  // ---------- Nav + sticky ----------
  var nav=document.getElementById('nav'), sticky=document.getElementById('sticky'), pase=document.getElementById('pase');
  function onScroll(){
    var y=window.scrollY; nav.classList.toggle('solid',y>innerHeight*0.6);
    var pr=pase.getBoundingClientRect(), tr=document.getElementById('telon').getBoundingClientRect(); var inPase=(pr.top<innerHeight && pr.bottom>0)||(tr.top<innerHeight*0.5 && tr.bottom>innerHeight*0.5);
    if(sticky) sticky.classList.toggle('show', y>innerHeight*0.8 && !inPase);
  }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // ---------- Reveal + counters ----------
  var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} })},{threshold:.15});
  // Efecto Framer solo en Beneficios y Preguntas frecuentes
  document.querySelectorAll('#beneficios .eyebrow, #beneficios h2, #faq .eyebrow, #faq h2').forEach(function(el,i){ el.classList.add('fx'); });
  document.querySelectorAll('.blist, #faq .wrap > div').forEach(function(g){
    [].slice.call(g.children).forEach(function(c,i){ c.classList.add('fx'); c.style.setProperty('--rd',(i*90)+'ms'); });
  });
  document.querySelectorAll('.fx').forEach(function(el){io.observe(el)});
  document.querySelectorAll('.rv,.bolt-sep').forEach(function(el){io.observe(el)});
  document.querySelectorAll('.count').forEach(function(el){
    var to=+el.dataset.to, t0=null;
    function fmt(v){return el.dataset.fmt==='k'? (v/1000).toFixed(1).replace('.',',')+' mil' : Math.round(v)}
    function step(ts){ if(!t0)t0=ts; var p=Math.min((ts-t0)/1600,1); el.textContent=fmt(to*(1-Math.pow(1-p,3))); if(p<1)requestAnimationFrame(step)}
    setTimeout(function(){requestAnimationFrame(step)}, 200);
  });


  // ---------- Stack + telón (scroll, con suavizado tipo resorte) ----------
  var scards=[].slice.call(document.querySelectorAll('.scard'));
  // marcadores sin transformación para medir sin "rebote" (evita temblor)
  var marks=scards.map(function(c){var m=document.createElement('i');m.className='smark';c.parentNode.insertBefore(m,c);return m;});
  var cur=document.getElementById('telon'), curS=cur.querySelector('.cur-sticky');
  var state=scards.map(function(){return {e:0,p:0,te:0,tp:0}}), curP={v:0,t:0}, running=false;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch=matchMedia('(hover: none), (pointer: coarse)').matches;
  // En celular: apilado ligado al scroll con animaciones nativas del navegador (van pegadas al dedo, sin vibrar)
  var sdOK=!!(window.CSS && CSS.supports('animation-timeline','--a') && CSS.supports('animation-range','cover 0% cover 50%'));
  var nativeSD=touch && !reduce; // en celular: nada ligado al scroll por JavaScript
  var curNative=nativeSD && sdOK;
  if(nativeSD){
    document.documentElement.classList.add('stack-sd');
    marks.forEach(function(m,i){ m.style.viewTimelineName='--m'+i; });
    scards.forEach(function(c,i){ if(i<scards.length-1){ c.style.animationTimeline='--m'+(i+1); c.style.setProperty('--next','--m'+(i+1)); } });
    var ioL=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('landed'); ioL.unobserve(e.target);} })},{rootMargin:'0px 0px -12% 0px'});
    scards.forEach(function(c){ioL.observe(c)});
  }
  var stTop=[]; function measure(){
    stTop=scards.map(function(c){return parseFloat(getComputedStyle(c).top)||86});
    if(nativeSD) scards.forEach(function(c,i){ if(i<scards.length-1){
      var d=marks[i+1].offsetTop-marks[i].offsetTop; // distancia en el documento entre tarjeta i y la siguiente
      c.style.setProperty('--cA',(stTop[i]+d)+'px'); c.style.setProperty('--cB',stTop[i+1]+'px');
    }});
  } measure(); addEventListener('resize',measure); addEventListener('load',measure); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(measure);
  function targets(){
    var vh=innerHeight;
    scards.forEach(function(card,i){
      var st=stTop[i];
      var mt=marks[i].getBoundingClientRect().top;
      var e=Math.min(Math.max((vh-mt)/(vh-st),0),1);
      state[i].te=e;
      if(i<scards.length-1){
        var nt=marks[i+1].getBoundingClientRect().top, h=card.offsetHeight;
        var stuck=Math.max(mt,st);
        state[i].tp=Math.min(Math.max(1-(nt-stuck)/h,0),1);
      }
    });
    var cr=cur.getBoundingClientRect(), span=cr.height-vh;
    var raw=Math.min(Math.max(-cr.top/span,0),1);
    curP.t=Math.min(Math.max((raw-0.02)/0.85,0),1);
  }
  function apply(){
    if(!nativeSD) scards.forEach(function(card,i){
      var s=state[i], e=1-Math.pow(1-s.e,3);
      card.style.setProperty('--ty',((1-e)*80).toFixed(2)+'px');
      card.style.setProperty('--er',((1-e)*(i%2?4:-4)).toFixed(3)+'deg');
      card.style.setProperty('--es',(0.93+0.07*e).toFixed(4));
      card.style.setProperty('--s',(1-s.p*0.07).toFixed(4));
      card.style.setProperty('--dim',(s.p*0.45).toFixed(4));
    });
    if(!curNative){ var p2=curP.v; p2=p2<.5?2*p2*p2:1-Math.pow(-2*p2+2,2)/2; curS.style.setProperty('--p',p2.toFixed(4)); }
  }
  function loop(){
    var k=(reduce||touch)?1:0.14, moving=false;
    state.forEach(function(s){ s.e+=(s.te-s.e)*k; s.p+=(s.tp-s.p)*k; if(Math.abs(s.te-s.e)>.0005||Math.abs(s.tp-s.p)>.0005) moving=true; });
    curP.v+=(curP.t-curP.v)*((reduce||touch)?1:0.2); if(Math.abs(curP.t-curP.v)>.0005) moving=true;
    apply();
    if(moving) requestAnimationFrame(loop); else running=false;
  }
  function onScrollFx(){ targets(); if(!running){running=true;requestAnimationFrame(loop);} }
  if(!curNative) addEventListener('scroll',onScrollFx,{passive:true});
  addEventListener('resize',onScrollFx); targets(); state.forEach(function(s){s.e=s.te;s.p=s.tp}); curP.v=curP.t; apply();

  // ---------- Flip cards ----------
  document.querySelectorAll('.flip').forEach(function(b){b.addEventListener('click',function(){b.classList.toggle('open')})});


  // ---------- Tarjetas con video al pasar el cursor ----------
  document.querySelectorAll('.fcard').forEach(function(c){
    var v=c.querySelector('video'), src=c.dataset.video;
    if(!src) return;
    v.src=src;
    c.addEventListener('mouseenter',function(){ c.classList.add('playing'); var p=v.play(); if(p&&p.catch)p.catch(function(){}); });
    c.addEventListener('mouseleave',function(){ c.classList.remove('playing'); v.pause(); v.currentTime=0; });
  });


  // ---------- Tienda: video al pasar el cursor (en celular, al verse) ----------
  (function(){
    var cards=[].slice.call(document.querySelectorAll('.scat')).filter(function(c){return c.querySelector('video')});
    if(!cards.length) return;
    function play(c){var v=c.querySelector('video');c.classList.add('playing');var p=v.play();if(p&&p.catch)p.catch(function(){c.classList.remove('playing')});}
    function stop(c){var v=c.querySelector('video');c.classList.remove('playing');v.pause();}
    var hover=matchMedia('(hover: hover)').matches;
    if(hover){
      cards.forEach(function(c){c.addEventListener('mouseenter',function(){play(c)});c.addEventListener('mouseleave',function(){stop(c);c.querySelector('video').currentTime=0;});});
    } else if('IntersectionObserver' in window){
      var io2=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.intersectionRatio>=0.6) play(e.target); else stop(e.target); })},{threshold:[0,0.6]});
      cards.forEach(function(c){io2.observe(c)});
    }
  })();

  // ---------- Schedule ----------
  (function(){
    var now=new Date(), d=now.getDay(), h=now.getHours()+now.getMinutes()/60;
    var open = d===0 ? (h>=10&&h<18) : (h>=5&&h<23);
    document.querySelectorAll('#sched div').forEach(function(r){ if(r.dataset.d.split(',').indexOf(String(d))>-1) r.classList.add('today'); });
    document.getElementById('openNow').innerHTML='<span class="dot" style="background:'+(open?'#2ecc71':'#e2231a')+'"></span>'+(open?'Abierto ahora':'Cerrado ahora');
  })();

  // ---------- Day options ----------
  var days=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var sel=document.getElementById('fDay');
  for(var i=0;i<7;i++){ var dt=new Date(); dt.setDate(dt.getDate()+i); var o=document.createElement('option');
    o.value=dt.toISOString().slice(0,10); o.textContent=(i===0?'Hoy':i===1?'Mañana':days[dt.getDay()][0].toUpperCase()+days[dt.getDay()].slice(1))+' '+dt.getDate()+'/'+(dt.getMonth()+1); sel.appendChild(o); }

  // ---------- Leads store ----------
  var KEY='jivaLeadsV1';
  function seed(){ var d=function(n){var x=new Date();x.setDate(x.getDate()-n);return x.toISOString()};
    return [
      {name:'María González',phone:'6123-4567',when:'Hoy · Noche',goal:'Bajar de peso',code:'JIVA-4821',at:d(0),st:0},
      {name:'José Rodríguez',phone:'6789-1234',when:'Ayer · Madrugada',goal:'Ganar masa muscular',code:'JIVA-3390',at:d(1),st:1},
      {name:'Ana Castillo',phone:'6555-0192',when:'Sáb · Mañana',goal:'Salud y energía',code:'JIVA-1176',at:d(3),st:2},
      {name:'Luis Herrera',phone:'6234-8810',when:'Vie · Tarde',goal:'Volver a entrenar',code:'JIVA-2054',at:d(4),st:1},
      {name:'Carla Ríos',phone:'6901-3345',when:'Jue · Noche',goal:'Bajar de peso',code:'JIVA-7712',at:d(5),st:2}
    ];}
  var leads; try{ leads=JSON.parse(localStorage.getItem(KEY)) }catch(e){}
  if(!Array.isArray(leads)) leads=seed();
  function save(){ try{localStorage.setItem(KEY,JSON.stringify(leads))}catch(e){} }
  var ST=['Nuevo','Visitó','Inscrito'];
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function render(newIdx){
    var box=document.getElementById('leads'); if(!box) return; box.innerHTML='';
    leads.forEach(function(l,i){
      var row=document.createElement('div'); row.className='lead-row'+(i===newIdx?' new':'');
      row.innerHTML='<div><div class="n">'+esc(l.name)+'</div><div class="d">'+esc(l.phone)+' · '+esc(l.when)+' · '+esc(l.goal)+'</div></div><button class="status st-'+l.st+'" data-i="'+i+'">'+ST[l.st]+'</button>';
      box.appendChild(row);
    });
    var v=leads.filter(function(l){return l.st>=1}).length, j=leads.filter(function(l){return l.st===2}).length;
    document.getElementById('kLeads').textContent=leads.length;
    document.getElementById('kVisit').textContent=v;
    document.getElementById('kJoin').textContent=j;
    document.getElementById('kConv').textContent=leads.length?Math.round(j/leads.length*100)+'%':'0%';
  }
  var leadsBox=document.getElementById('leads'); if(leadsBox) leadsBox.addEventListener('click',function(e){var b=e.target.closest('.status'); if(!b)return; var l=leads[+b.dataset.i]; l.st=(l.st+1)%3; save(); render();});
  var rd=document.getElementById('resetDemo'); if(rd) rd.addEventListener('click',function(){leads=seed();save();render();});
  render();

  // ---------- Toast ----------
  var toast=document.getElementById('toast'), tt;
  function notify(t,s){ document.getElementById('toastT').textContent=t; document.getElementById('toastS').textContent=s; toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show'); clearTimeout(tt); tt=setTimeout(function(){toast.classList.remove('show')},4200); }

  // ---------- Pass form ----------
  var form=document.getElementById('passForm');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=document.getElementById('fName').value.trim(), phone=document.getElementById('fPhone').value.replace(/\D/g,'');
    var ok=true;
    document.getElementById('eName').style.display=name?'none':'block'; if(!name) ok=false;
    var phOk=phone.length===8; document.getElementById('ePhone').style.display=phOk?'none':'block'; if(!phOk) ok=false;
    if(!ok) return;
    var code='JIVA-'+(1000+Math.floor(Math.random()*9000));
    var dayTxt=sel.options[sel.selectedIndex].textContent, time=document.getElementById('fTime').value.split(' (')[0];
    var phoneFmt=phone.slice(0,4)+'-'+phone.slice(4);
    var goal=document.getElementById('fGoal').value;
    document.getElementById('tName').textContent=name;
    
    var dayNum=(dayTxt.match(/\d+\/\d+/)||[dayTxt])[0];
    document.getElementById('tDay').textContent=dayNum;
    document.getElementById('tTime').textContent=time;
    document.getElementById('tGoal').textContent=goal;
    window.__jivaPass={name:name,code:code,day:dayNum,time:time,goal:goal};
    // Lista de interesados: guarda cada pase en la hoja de Google de Jiva (si está configurada)
    if(LEADS_URL){ try{ var fd=new FormData(); fd.append('nombre',name); fd.append('whatsapp',phone); fd.append('dia',dayTxt); fd.append('hora',time); fd.append('meta',goal); fd.append('codigo',code);
      fetch(LEADS_URL,{method:'POST',mode:'no-cors',body:fd}).catch(function(){}); }catch(e){} }
    var qr=document.getElementById('qr'); qr.innerHTML='';
    var payload='JIVA:'+code+':'+phone+':'+sel.value;
    if(window.QRCode){ new QRCode(qr,{text:payload,width:240,height:240,colorDark:'#0B0B0C',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M}); }
    else { qr.innerHTML='<div style="width:120px;height:120px;display:flex;align-items:center;justify-content:center;color:#000;font:800 16px Archivo">'+code+'</div>'; }
    var msg='Hola Jiva Gym, soy '+name+'. Tengo mi pase de prueba '+code+' para '+dayTxt.toLowerCase()+' ('+time.toLowerCase()+').';
    document.getElementById('tWa').href='https://wa.me/50769554652?text='+encodeURIComponent(msg);
    form.classList.add('sent');
    var t=document.getElementById('ticket'); t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    leads.unshift({name:name,phone:phoneFmt,when:dayTxt+' · '+time,goal:document.getElementById('fGoal').value,code:code,at:new Date().toISOString(),st:0});
    save(); render(0);
    setTimeout(function(){ notify('¡Listo, '+name.split(' ')[0]+'!', 'Tu pase está listo · Te esperamos '+dayTxt.toLowerCase()); },600);
    t.scrollIntoView({behavior:'smooth',block:'center'});
  });

  // ---------- Guardar el pase como imagen ----------
  var saveBtn=document.getElementById('tSave');
  if(saveBtn) saveBtn.addEventListener('click',function(){
    var d=window.__jivaPass; if(!d) return;
    var W=1080,H=1400,c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d');
    var O='#F26A1B';
    x.fillStyle='#000'; x.fillRect(0,0,W,H); x.strokeStyle='rgba(255,255,255,.08)'; x.lineWidth=3; for(var hy=-60;hy<H+100;hy+=194){ for(var hx=-56;hx<W+112;hx+=112){ x.beginPath(); x.moveTo(hx+56,hy); x.lineTo(hx+112,hy+32); x.lineTo(hx+112,hy+97); x.lineTo(hx+56,hy+129); x.lineTo(hx,hy+97); x.lineTo(hx,hy+32); x.closePath(); x.moveTo(hx+56,hy+129); x.lineTo(hx+56,hy+194); x.stroke(); } }
    x.fillStyle=O; x.fillRect(0,0,W,14);
    
    
    x.fillStyle=O; x.font='500 32px "Inter Tight", sans-serif'; x.fillText('Pase de prueba gratis',80,120);
    x.fillStyle='#fff'; x.font='extra-condensed 900 64px Archivo, Impact, sans-serif'; x.fillText('JIVA',80,210); var jw=x.measureText('JIVA ').width; x.fillStyle=O; x.fillText('GYM',80+jw,210);
    x.fillStyle='#fff'; var fs=120; x.font='extra-condensed 900 '+fs+'px Archivo, Impact, sans-serif';
    var nm=d.name.toUpperCase(); while(x.measureText(nm).width>W-160 && fs>60){ fs-=6; x.font='extra-condensed 900 '+fs+'px Archivo, Impact, sans-serif'; }
    x.fillText(nm,80,380);
    var cols=[['Día',d.day],['Hora',d.time],['Meta',d.goal]], cw=(W-160)/3;
    cols.forEach(function(k,i){ var cx=80+i*cw; x.fillStyle='#8b8e94'; x.font='500 28px "Inter Tight", sans-serif'; x.fillText(k[0],cx,480);
      x.fillStyle='#fff'; x.font='extra-condensed 900 44px Archivo, Impact, sans-serif'; var v=k[1]; while(x.measureText(v).width>cw-24 && v.length>3) v=v.slice(0,-2)+'…'; x.fillText(v,cx,535); });
    // perforación
    x.fillStyle='#000'; x.strokeStyle='#2f3034'; x.lineWidth=3; x.setLineDash([14,12]); x.beginPath(); x.moveTo(70,640); x.lineTo(W-70,640); x.stroke(); x.setLineDash([]);
    x.fillStyle='#1b1c1f'; x.beginPath(); x.arc(0,640,36,0,7); x.fill(); x.beginPath(); x.arc(W,640,36,0,7); x.fill();
    // QR
    var src=document.querySelector('#qr canvas')||document.querySelector('#qr img');
    var qs=560, qx=(W-qs)/2, qy=720; x.fillStyle='#fff'; x.beginPath(); if(x.roundRect){x.roundRect(qx-30,qy-30,qs+60,qs+60,24);}else{x.rect(qx-30,qy-30,qs+60,qs+60);} x.fill();
    if(src){ try{ x.imageSmoothingEnabled=false; x.drawImage(src,qx,qy,qs,qs); }catch(e){} }
    c.toBlob(function(blob){
      var fname='pase-jiva-'+d.code+'.png';
      try{ var file=new File([blob],fname,{type:'image/png'});
        if(navigator.canShare && navigator.canShare({files:[file]})){ navigator.share({files:[file],title:'Mi pase Jiva Gym'}).catch(function(){}); return; } }catch(e){}
      var u=URL.createObjectURL(blob), l=document.createElement('a'); l.href=u; l.download=fname; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){URL.revokeObjectURL(u)},4000);
    },'image/png');
  });

  // ---------- Entrena: ver foto en grande ----------
  (function(){
    var z=document.getElementById('zoom'); if(!z) return;
    var img=z.querySelector('img'), cap=z.querySelector('figcaption'), last=null, pushed=false;
    function open(a){
      last=a; img.src=a.getAttribute('href'); img.alt=(a.querySelector('img')||{}).alt||'';
      cap.textContent=(a.querySelector('h3')||{}).textContent||'';
      z.hidden=false; void z.offsetWidth; z.classList.add('on'); document.documentElement.classList.add('zoom-open');
      try{ history.pushState({zoom:1},'','#foto'); pushed=true; }catch(e){}
    }
    function close(fromPop){
      if(z.hidden) return;
      z.classList.remove('on'); document.documentElement.classList.remove('zoom-open');
      setTimeout(function(){ z.hidden=true; img.removeAttribute('src'); },250);
      if(pushed && !fromPop){ pushed=false; history.back(); } else pushed=false;
    }
    document.querySelectorAll('[data-zoom]').forEach(function(a){
      a.addEventListener('click',function(e){ e.preventDefault(); open(a); });
    });
    z.addEventListener('click',function(e){ if(e.target!==img) close(false); });
    addEventListener('keydown',function(e){ if(e.key==='Escape') close(false); });
    addEventListener('popstate',function(){ if(!z.hidden) close(true); });
  })();
})();
