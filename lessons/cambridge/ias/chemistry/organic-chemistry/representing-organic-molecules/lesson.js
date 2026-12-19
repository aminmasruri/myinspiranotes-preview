(function () {
  'use strict';

  // Geometry in equal bond lengths. Labelled endpoints leave room for the atom.
  const skeletons = {
    branched: ['M20 150L110 98L200 150L290 98M110 98V-6', '', '0 -24 310 196'],
    alcohol: ['M20 150L110 98L200 150L290 98M110 98V10', '<text class="org-atom" x="117" y="-6">OH</text>', '0 -24 310 196'],
    methylpentane: ['M20 76L100 30L180 76L260 30L340 76M180 76V168', '', '0 0 360 190'],
    nitrile: ['M30 108L75 30H165H240M165 24H240M165 36H240', '<text class="org-atom" x="255" y="30">N</text>', '0 -4 285 145'],
    ring: ['M60 20H160L210 106.6L160 193.2H60L10 106.6Z', '', '-20 0 260 216'],
    alkene: ['M20 100L110 48L200 100L290 48M110 57L192 104', '', '0 0 310 148']
  };
  const structural = 'Write the structural, molecular and empirical formulae.';
  const counts = 'Write the molecular and empirical formulae.';
  const questions = [
    ['branched', structural, {Structural:'CH₃CH(CH₃)CH₂CH₃', Molecular:'C₅H₁₂', Empirical:'C₅H₁₂'}, 'Count the branch as a fifth carbon. The ratio 5 ∶ 12 cannot be simplified.'],
    ['CH₃CH₂CH₂CH₂CH₃', 'Draw the skeletal formula and write the molecular formula.', {Skeletal:'Pentane skeletal formula', Molecular:'C₅H₁₂'}, 'Four bonds connect five carbon atoms in one unbranched chain.'],
    ['Propene displayed formula', structural, {Structural:'CH₃CH=CH₂', Molecular:'C₃H₆', Empirical:'CH₂'}, 'Keep the double bond. Divide both atom counts by 3.'],
    ['CH₃CH=CH₂', 'Draw the skeletal formula. Give the general formula for open-chain alkenes with one double bond.', {Skeletal:'Propene skeletal formula', General:'CₙH₂ₙ'}, 'The terminal double bond joins the last two carbon atoms.'],
    ['alcohol', structural, {Structural:'CH₃CH(OH)CH₂CH₃', Molecular:'C₄H₁₀O', Empirical:'C₄H₁₀O'}, 'Include the hydrogen bonded to oxygen. One oxygen prevents further simplification.'],
    ['CH₃CH(Cl)CH₃', 'Draw the displayed formula and give the molecular formula.', {Displayed:'2-chloropropane displayed formula', Molecular:'C₃H₇Cl'}, 'The middle carbon bonds to two carbons, one chlorine and one hydrogen.'],
    ['methylpentane', structural, {Structural:'CH₃CH₂CH(CH₃)CH₂CH₃', Molecular:'C₆H₁₄', Empirical:'C₃H₇'}, 'The five-carbon chain has one methyl branch. Divide both counts by 2.'],
    ['CH₃CH(CH₃)CH₂CH₃', 'Draw the displayed formula, including every hydrogen.', {Displayed:'2-methylbutane displayed formula'}, 'The branch point has three carbon neighbours and one hydrogen.'],
    ['alkene', structural, {Structural:'CH₃CH=CHCH₃', Molecular:'C₄H₈', Empirical:'CH₂'}, 'Each carbon in the double bond carries one hydrogen. Divide both counts by 4.'],
    ['ring', structural, {Structural:'(CH₂)₆ in a ring', Molecular:'C₆H₁₂', Empirical:'CH₂'}, 'Each corner represents a CH₂ group. The ring closes with a single bond.'],
    ['CH₃COOH', counts, {Molecular:'C₂H₄O₂', Empirical:'CH₂O'}, 'The COOH group contributes one carbon, two oxygens and one hydrogen.'],
    ['nitrile', structural, {Structural:'CH₃CH₂C≡N', Molecular:'C₃H₅N', Empirical:'C₃H₅N'}, 'Count the carbon at the start of the triple bond. It carries no hydrogen.'],
    ['Butan-2-ol displayed formula', 'Draw the skeletal formula and write the structural formula.', {Skeletal:'alcohol', Structural:'CH₃CH(OH)CH₂CH₃'}, 'Keep the OH group visible on carbon 2.'],
    ['CH₃OCH₃', counts, {Molecular:'C₂H₆O', Empirical:'C₂H₆O'}, 'The single oxygen means the ratio 2 ∶ 6 ∶ 1 is already in its simplest form.'],
    ['CₙH₂ₙ₊₂', 'An alkane has eight carbon atoms. Write its molecular and empirical formulae.', {Molecular:'C₈H₁₈', Empirical:'C₄H₉'}, 'Substitute n = 8 to get 18 hydrogens. Divide both counts by 2.'],
    ['CH₂', 'An alkene has this empirical formula and a relative molecular mass of 56. Find its molecular formula and draw one possible skeletal formula. Use C = 12 and H = 1.', {Molecular:'C₄H₈', Skeletal:'alkene'}, '56 ÷ (12 + 2) = 4. Multiply both subscripts by 4. But-2-ene is one possible answer.']
  ];

  let listeners;
  window.MYIN_ENGINE.registerLessonModule('representing-organic-molecules', {
    mount({deck}) {
      listeners?.abort();
      listeners = new AbortController();
      const root = deck.querySelector('.convert');
      const find = selector => root.querySelector(selector);
      const answer = find('#conversionAnswer');
      const check = find('[data-check]');
      const prev = find('[data-prev]');
      const next = find('[data-next]');
      let index = 0;

      function representation(value) {
        if (skeletons[value]) {
          const [path, label, box] = skeletons[value];
          return '<svg class="org-diagram" role="img" aria-label="Skeletal formula" viewBox="'+box+'"><path fill="none" stroke-linejoin="round" d="'+path+'"/>'+label+'</svg>';
        }
        const diagram = deck.querySelector('.org-card svg[aria-label="'+value+'"]');
        if (diagram) return diagram.outerHTML;
        return '<strong class="org-formula">'+value+'</strong>';
      }
      function reveal(show) {
        answer.hidden = !show;
        check.textContent = show ? 'Hide answer' : 'Check answer';
        check.setAttribute('aria-expanded',String(show));
      }
      function show(i) {
        index = i;
        const [given, task, results, explanation] = questions[i];
        find('[data-progress]').textContent = 'Question '+(i+1)+' of '+questions.length;
        find('[data-given]').innerHTML = representation(given);
        find('[data-task]').textContent = task;
        reveal(false);
        answer.innerHTML = Object.entries(results).map(([label,value]) =>
          '<div class="convert-row">'+label+representation(value)+'</div>'
        ).join('')+'<p>'+explanation+'</p>';
        prev.disabled = i===0;
        next.textContent = i===questions.length-1 ? 'Restart' : 'Next';
      }
      const options = {signal:listeners.signal};
      prev.addEventListener('click',()=>show(index-1),options);
      next.addEventListener('click',()=>show((index+1)%questions.length),options);
      check.addEventListener('click',()=>reveal(answer.hidden),options);
      show(0);
    },
    unmount() { listeners?.abort(); }
  });
})();
