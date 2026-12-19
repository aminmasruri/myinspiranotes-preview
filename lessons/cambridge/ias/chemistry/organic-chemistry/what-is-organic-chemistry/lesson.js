(function () {
  'use strict';
  const valence = { C: 4, H: 1, O: 2, N: 3, Cl: 1, Br: 1 };
  const colors = { C: '#263f51', H: '#fff', O: '#be3939', N: '#20719c', Cl: '#217952', Br: '#934426' };
  const rounds = [
    ['Ethane', ['C','C'], 1],
    ['Ethene', ['C','C'], 2],
    ['Ethyne', ['C','C'], 3],
    ['Ethanol', ['C','C','O'], 1],
    ['2-aminoethanol', ['N','C','C','O'], 1],
    ['2-bromoethanol', ['Br','C','C','O'], 1],
    ['2-chloroacetamide', ['Cl','C','C','N'], 1, true]
  ];

  // Each pair represents one shared pair of electrons.
  function model([name, chain, order, carbonyl]) {
    const atoms = chain.map((symbol, i) => ({symbol, x: 300 + (i - (chain.length - 1)/2)*98, y: 150}));
    const bonds = [];
    for (let i = 1; i < chain.length; i++) {
      for (let j = 0; j < order; j++) bonds.push([i-1, i]);
    }
    if (carbonyl) {
      const oxygen = atoms.push({symbol:'O', x:atoms[2].x, y:52}) - 1;
      bonds.push([2,oxygen], [2,oxygen]);
    }
    chain.forEach((symbol,i) => {
      const count = valence[symbol] - bonds.filter(pair => pair.includes(i)).length;
      const offsets = [[0,-98],[0,98],[i === 0 ? -98 : 98,0]];
      if (count === 1 && (i === 0 || i === chain.length-1)) offsets.reverse();
      for (const [dx,dy] of offsets.slice(0,count)) {
        const h = atoms.push({symbol:'H', x:atoms[i].x+dx, y:150+dy}) - 1;
        bonds.push([i,h]);
      }
    });
    return {atoms,bonds,name};
  }

  function draw(svg, {atoms,bonds}, selected = -1, editable = false) {
    const lines = [];
    const groups = new Map();
    for (const [a,b] of bonds) {
      const key = Math.min(a,b) + '-' + Math.max(a,b);
      groups.set(key,(groups.get(key) || 0)+1);
    }
    for (const [key,n] of groups) {
      const [a,b] = key.split('-').map(i => atoms[i]);
      const angle = Math.atan2(b.y-a.y,b.x-a.x);
      for (let k=0; k<n; k++) {
        const offset = (k-(n-1)/2)*10;
        const x = offset*Math.sin(angle), y = -offset*Math.cos(angle);
        lines.push('<line x1="'+(a.x+x)+'" y1="'+(a.y+y)+'" x2="'+(b.x+x)+'" y2="'+(b.y+y)+'" stroke="#195c80" stroke-width="5"/>');
      }
    }
    svg.innerHTML = lines.join('') + atoms.map(({symbol,x,y},i) => {
      const props = editable ? 'data-atom="'+i+'" role="button" tabindex="0" aria-pressed="'+(selected===i)+'" aria-label="'+symbol+' atom '+(i+1)+'"' : '';
      return '<g transform="translate('+x+' '+y+')" '+props+'><circle r="31" fill="'+colors[symbol]+'" stroke="'+(selected===i?'#df9b00':'#adc5d5')+'" stroke-width="'+(selected===i?8:2)+'"/><text text-anchor="middle" y="11" font-size="32" font-weight="700" fill="'+(symbol==='H'?'#17354a':'white')+'">'+symbol+'</text></g>';
    }).join('');
  }

  let controller;
  window.MYIN_ENGINE.registerLessonModule('what-is-organic-chemistry', {
    mount({deck}) {
      controller?.abort();
      controller = new AbortController();
      const on = (el,type,fn) => el.addEventListener(type,fn,{signal:controller.signal});
      deck.querySelectorAll('[data-example]').forEach(host => {
        host.innerHTML = '<svg viewBox="90 0 420 300" aria-hidden="true"></svg>';
        draw(host.firstChild, model(rounds[host.dataset.example]));
      });
      const svg = deck.querySelector('[data-builder]');
      const feedback = deck.querySelector('[data-feedback]');
      const button = name => deck.querySelector('[data-action="'+name+'"]');
      let round = 0, work, sample, selected, preview, drag;
      const degree = i => work.bonds.filter(pair => pair.includes(i)).length;
      function refresh(message = '') {
        draw(svg,preview ? sample : work,selected,!preview);
        feedback.textContent = preview ? 'One possible structure is '+sample.name+'.' : message;
        button('example').textContent = preview ? 'Back to my molecule' : 'Show example';
        button('undo').disabled = preview || !work.bonds.length;
        button('check').disabled = preview;
      }
      function start(index) {
        round = index;
        selected = -1;
        preview = false;
        drag = null;
        sample = model(rounds[round]);
        const atoms = sample.atoms.map(({symbol},i) => {
          const row = i%3;
          const count = Math.ceil((sample.atoms.length-row)/3);
          return {symbol, x:300+(Math.floor(i/3)-(count-1)/2)*140, y:50+row*100};
        });
        work = {atoms,bonds:[]};
        const formula = ['C','H','Br','Cl','N','O'].map(s => {
          const n = atoms.filter(a => a.symbol===s).length;
          return n ? s+(n>1?'₀₁₂₃₄₅₆₇₈₉'[n]:'') : '';
        }).join('');
        deck.querySelector('[data-round]').textContent = (round+1)+' / '+rounds.length+' · '+formula;
        button('previous').disabled = round===0;
        button('next').textContent = round===rounds.length-1 ? 'Restart' : 'Next';
        refresh();
      }
      function choose(i) {
        if (selected===i) { selected=-1; refresh(); return; }
        if (degree(i)>=valence[work.atoms[i].symbol]) {
          refresh(work.atoms[i].symbol+' already has all its bonds. Choose another atom or undo a bond.');
          return;
        }
        if (selected<0) { selected=i; refresh('Choose a second atom.'); return; }
        const pair = [selected,i];
        selected=-1;
        if (work.bonds.filter(b => b.includes(pair[0]) && b.includes(i)).length===3) {
          refresh('Use at most a triple bond between these atoms.');
          return;
        }
        work.bonds.push(pair);
        refresh();
      }
      function check() {
        const missing = work.atoms.findIndex((a,i) => degree(i)!==valence[a.symbol]);
        selected=missing;
        if (missing>=0) {
          const symbol=work.atoms[missing].symbol;
          refresh('The highlighted '+symbol+' has '+degree(missing)+' of '+valence[symbol]+' bonds. Tap a partner to add a bond.');
          return;
        }
        const seen = new Set([0]);
        for (const i of seen) {
          for (const pair of work.bonds) if (pair.includes(i)) pair.forEach(n => seen.add(n));
        }
        refresh(seen.size===work.atoms.length
          ? 'Correct! All atoms are connected and have their usual bond counts.'
          : 'You have separate fragments. Undo some bonds and connect all atoms in one molecule.');
      }
      const point = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      on(svg,'pointerdown',e => {
        const target = e.target.closest('[data-atom]');
        if (!target || drag || e.button!==0) return;
        svg.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,i:Number(target.dataset.atom),start:point(e),moved:false};
      });
      on(svg,'pointermove',e => {
        if (drag?.id!==e.pointerId) return;
        const p=point(e);
        if (!drag.moved && Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<10) return;
        drag.moved=true;
        const x=Math.max(36,Math.min(564,p.x)), y=Math.max(36,Math.min(264,p.y));
        if (work.atoms.some((a,i)=>i!==drag.i && Math.hypot(a.x-x,a.y-y)<70)) return;
        Object.assign(work.atoms[drag.i],{x,y});
        draw(svg,work,selected,true);
      });
      on(svg,'pointerup',e => {
        if (drag?.id!==e.pointerId) return;
        if (!drag.moved) choose(drag.i);
        drag=null;
      });
      on(svg,'pointercancel',()=>{drag=null;});
      on(svg,'keydown',e => {
        if (!e.target.hasAttribute('data-atom') || !['Enter',' '].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        const i=Number(e.target.dataset.atom);
        choose(i);
        svg.querySelectorAll('[data-atom]')[i].focus();
      });
      on(button('previous'),'click',()=>start(round-1));
      on(button('next'),'click',()=>start((round+1)%rounds.length));
      on(button('reset'),'click',()=>start(round));
      on(button('example'),'click',()=>{selected=-1;preview=!preview;refresh();});
      on(button('undo'),'click',()=>{selected=-1;work.bonds.pop();refresh();});
      on(button('check'),'click',check);
      start(0);
    },
    unmount() { controller?.abort(); }
  });
})();
