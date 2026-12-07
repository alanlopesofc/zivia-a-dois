(() => {
  const { edition, experiences } = window.ZIVIA_GUIDE;
  const $ = (selector) => document.querySelector(selector);
  const root = $('#experience');
  const input = $('#experience-number');
  const error = $('#error');
  const numbers = $('#numbers');
  const ticks = $('#journey-ticks');

  for (let i = 1; i <= 10; i++) {
    const angle = (i - 1) * Math.PI * 2 / 10 - Math.PI / 2;
    const tick = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    tick.setAttribute('cx', (120 + Math.cos(angle) * 96).toFixed(1));
    tick.setAttribute('cy', (120 + Math.sin(angle) * 96).toFixed(1));
    tick.setAttribute('r', '3');
    tick.setAttribute('class', 'tick');
    tick.dataset.number = String(i);
    ticks.append(tick);

    const button = document.createElement('button');
    button.className = 'num';
    button.type = 'button';
    button.textContent = String(i).padStart(2, '0');
    button.setAttribute('aria-label', `Abrir experiência ${i}`);
    button.addEventListener('click', () => openExperience(i));
    numbers.append(button);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  function openExperience(number) {
    if (!Number.isInteger(number) || number < 1 || number > 10) {
      error.textContent = 'Escolham um número entre 1 e 10.';
      return;
    }
    const item = experiences[number - 1];
    input.value = number;
    error.textContent = '';
    $('#journey-center').textContent = String(number).padStart(2, '0');
    $('#journey-sub').textContent = 'DE 10 ETAPAS';
    $('#journey-caption').textContent = item.title;
    ticks.querySelectorAll('.tick').forEach((tick) => tick.classList.toggle('active', Number(tick.dataset.number) === number));
    numbers.querySelectorAll('.num').forEach((button, index) => {
      if (index + 1 === number) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });

    const gameRules = item.gameRules ? `
      <section class="game-rules" id="regras-conexao">
        <p class="eyebrow">Como jogar</p>
        <h3>As cinco categorias</h3>
        <div class="category-list">${item.gameRules.categories.map((category) => `<article class="category-card"><h4>${escapeHTML(category.name)}</h4><p>${escapeHTML(category.meaning)}</p></article>`).join('')}</div>
        <p class="eyebrow">A rodada, passo a passo</p>
        <ol>${item.gameRules.howTo.map((rule) => `<li>${escapeHTML(rule)}</li>`).join('')}</ol>
        <p><strong>Pontuação:</strong> ${item.gameRules.scoring.map((score) => escapeHTML(score)).join(' · ')}</p>
        <p><strong>Cartas roxas:</strong> ${escapeHTML(item.gameRules.purple)}</p>
        <p><strong>Combinados:</strong> ${escapeHTML(item.gameRules.agreements)}</p>
      </section>` : '';
    const modes = item.modes ? `<p class="eyebrow section-label" style="margin-top:34px">Escolham o modo de vocês</p><div class="mode-list">${item.modes.map((mode) => `<article class="mode-card"><h4>${escapeHTML(mode.name)}</h4><p class="mode-time">${escapeHTML(mode.time)}</p><p>${escapeHTML(mode.detail)}</p></article>`).join('')}</div>` : '';
    const gameLink = item.gameLink ? `<a class="game-link" href="${escapeHTML(item.gameLink)}" target="_blank" rel="noopener">Gerar caso no Mistério Total</a>` : '';
    const sourceNote = item.sourceNote ? `<p class="method-note">${escapeHTML(item.sourceNote)}</p>` : '';

    root.innerHTML = `<div class="detail-head">
        <figure class="card-preview"><img src="${escapeHTML(item.cardImage)}" alt="Card original da edição ${escapeHTML(edition.label)}, experiência ${String(number).padStart(2, '0')}: ${escapeHTML(item.title)}" loading="lazy"></figure>
        <div><p class="eyebrow">Experiência ${String(number).padStart(2, '0')} · ${escapeHTML(edition.descriptor)}</p><h2>${escapeHTML(item.title)}</h2></div>
        <span class="ordinal" aria-hidden="true">${String(number).padStart(2, '0')}</span>
      </div>
      <div class="detail-grid">
        <div class="detail-copy">
          <p class="eyebrow section-label">Por que ela existe</p>
          <p class="why">${escapeHTML(item.why)}</p>
          <p class="eyebrow section-label">A intenção de vocês</p>
          <p class="intention">${escapeHTML(item.intention)}</p>
          <p class="eyebrow section-label">Como viver · ${escapeHTML(item.total)}</p>
          <ol class="step-list">${item.steps.map(([title, time, copy]) => `<li><div><div class="step-top"><span class="step-title">${escapeHTML(title)}</span><span class="step-time">${escapeHTML(time)}</span></div><p class="step-copy">${escapeHTML(copy)}</p></div></li>`).join('')}</ol>
          ${gameRules}${modes}
          <div class="closing"><p class="eyebrow">Para levar com vocês</p><p>${escapeHTML(item.close)}</p></div>
          ${sourceNote || '<p class="method-note">As durações são sugestões. Se a conversa pedir mais tempo, fiquem nela. A experiência impressa na caixa também orienta o encontro.</p>'}
          <div class="controls"><button type="button" id="previous" ${number === 1 ? 'disabled' : ''}>← Anterior</button><button type="button" id="next" ${number === 10 ? 'disabled' : ''}>Próxima →</button><button type="button" class="back" id="back">Voltar ao início</button></div>
        </div>
        <aside class="side">
          <section><h3>Antes de começar</h3><p>${escapeHTML(item.prep)}</p></section>
          <section><h3>O que separar</h3><ul class="materials">${item.materials.map((material) => `<li>${escapeHTML(material)}</li>`).join('')}</ul></section>
          ${gameLink ? `<section>${gameLink}</section>` : ''}
          ${item.gameRules ? `<section><a class="rules-link" href="${escapeHTML(item.gameRules.linkTarget)}" target="_blank" rel="noopener">Veja as regras aqui</a></section>` : ''}
          <p class="slow-note">Sem pressa. Façam uma etapa de cada vez e deixem espaço para o que surgir entre vocês.</p>
        </aside>
      </div>`;
    root.classList.add('open');
    $('#previous').addEventListener('click', () => openExperience(number - 1));
    $('#next').addEventListener('click', () => openExperience(number + 1));
    $('#back').addEventListener('click', returnToStart);
    history.replaceState(null, '', `#experiencia-${number}`);
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function returnToStart() {
    root.classList.remove('open');
    root.innerHTML = '';
    input.value = '';
    $('#journey-center').textContent = '10';
    $('#journey-sub').textContent = 'EXPERIÊNCIAS';
    $('#journey-caption').textContent = edition.caption;
    ticks.querySelectorAll('.tick').forEach((tick) => tick.classList.remove('active'));
    numbers.querySelectorAll('.num').forEach((button) => button.removeAttribute('aria-current'));
    history.replaceState(null, '', location.pathname);
    document.querySelector('.hero').scrollIntoView({ behavior: 'smooth' });
  }

  $('#lookup').addEventListener('submit', (event) => {
    event.preventDefault();
    openExperience(Number(input.value));
  });
  const requested = location.hash.match(/^#experiencia-(\d{1,2})$/);
  if (requested) openExperience(Number(requested[1]));
})();
