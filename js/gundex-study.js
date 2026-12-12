// Keep a full-size image link available if the dialog API is unavailable.
if (typeof HTMLDialogElement !== 'undefined') {
  const viewer = document.createElement('dialog');
  viewer.className = 'image-viewer';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close ×';
  const image = document.createElement('img');
  viewer.append(close, image);
  document.body.append(viewer);
  viewer.addEventListener('click', () => viewer.close());
  for (const link of document.querySelectorAll('main a[href$=".webp"]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      viewer.setAttribute('aria-label', image.alt);
      viewer.showModal();
    });
  }
}

// Sample values for the interactive locale example.
(() => {
  const labels = {"en": ["Collection Value", "Add to Collection"], "de": ["Sammlungswert", "Zur Sammlung hinzufügen"], "es": ["Valor de la colección", "Añadir a la colección"], "ja": ["コレクション価値", "コレクションに追加"]};
  const lang = document.querySelector('#app-language');
  const money = document.querySelector('#app-currency');
  const values = {JPY:1250,USD:8.50,EUR:7.75,GBP:6.65};
  function renderExample() {
    const texts = labels[lang.value];
    const area = document.querySelector('.locale-example');
    area.lang = lang.value;
    document.querySelector('#value-label').textContent = texts[0];
    document.querySelector('#example-action').textContent = texts[1];
    document.querySelector('#value-example').textContent = new Intl.NumberFormat(lang.value,{style:'currency',currency:money.value,currencyDisplay:'narrowSymbol'}).format(values[money.value]);
  }
  lang.addEventListener('change',renderExample);
  money.addEventListener('change',renderExample);
  renderExample();
})();

// Compare a stale edit with a refresh before the write.
(() => {
  const root = document.querySelector('#edit-demo');
  const map = root.querySelector('.trace-map');
  const next = root.querySelector('#trace-next');
  const reset = root.querySelector('#trace-reset');
  const text = root.querySelector('#trace-text');
  const result = root.querySelector('#trace-result');
  const initial = [result.textContent, text.textContent, next.textContent];
  const read = root.querySelector('#trace-read');
  const states = {
    start: initial,
    saved: ['Your browser still shows two copies', 'Your phone saved the third copy. Add the fourth in the browser now, or refresh first to see how the two paths differ.', 'Add a copy in the browser'],
    blocked: ['The browser refreshed and notified you', 'The server rejected the edit because the count had changed. GUNDEX fetched the current count and showed this message beside the card.', '+ Add one more'],
    current: ['Your browser now shows three copies', 'You refreshed before editing. The browser now has the latest count, so you can save the remaining copy.', 'Add a copy in the browser'],
    done: ['Your fourth copy is saved', 'The browser saved your change to the shared collection. Refresh the phone to see the latest inventory there.', 'Refresh phone'],
    synced: ['Both devices show four copies', 'Each device saved one new copy. Try the other path to compare a conflict with a refresh before editing.', 'Try again']
  };
  const alert = root.querySelector('.trace-alert');
  let state = 'start', phone = 2, browser = 2, stored = 2;
  function display(key) {
    state = key;
    map.dataset.traceState = String(Object.keys(states).indexOf(key));
    for (const [name,value] of [['phone',phone],['browser',browser],['db',stored]]) {
      root.querySelector('#trace-' + name + ' .trace-count').textContent = value + ' copies';
    }
    [result.textContent,text.textContent,next.textContent] = states[key];
    read.hidden = key !== 'saved';
    alert.hidden = key !== 'blocked';
    if (!alert.hidden) alert.querySelector('#notice-count').textContent = browser;
  }
  function start() {
    stored = phone = browser = 2;
    display('start');
  }
  function refreshBrowser(key) {
    browser = stored;
    display(key);
  }
  next.addEventListener('click', () => {
    if (state === 'start') {
      phone += 1;
      stored = phone;
      display('saved');
    } else if (state === 'saved' || state === 'current' || state === 'blocked') {
      if (browser !== stored) {
        refreshBrowser('blocked');
        return;
      }
      browser += 1;
      stored = browser;
      display('done');
    } else if (state === 'done') {
      phone = stored;
      display('synced');
    } else {
      start();
    }
  });
  read.addEventListener('click', () => {refreshBrowser('current');next.focus({preventScroll:true});});
  reset.addEventListener('click',start);
  root.querySelector('.trace-controls').hidden = false;
})();

// Simulate a partial import. Retrying must not add to inventory a second time.
(() => {
  const panel = document.querySelector('#print-demo');
  const find = selector => panel.querySelector(selector);
  const cards = document.querySelectorAll('.pair-grid img');
  const third = find('#third-scan b');
  const step = find('#scan-step');
  const status = find('#print-status');
  const detail = find('#print-detail');
  const commit = find('#print-commit');
  const skip = find('#print-skip');
  const reset = find('#print-reset');
  const destinations = find('.destinations');
  const copies = find('#copies');
  const binder = find('#binder');
  const first = [step.textContent,status.textContent,detail.textContent,commit.textContent];
  const scans = ['standard','standard','alternate'];
  let selected, inventory, filed;
  panel.querySelectorAll('.scans li').forEach((item,index) => {
    const alt = scans[index] === 'alternate';
    const image = cards[alt ? 1 : 0].cloneNode(false);
    image.alt = alt ? 'Gundam GP01Fb with a pilot behind the mobile suit' : 'Gundam GP01Fb against a blue sky';
    item.querySelector('b').before(image);
  });
  function display(phase) {
    panel.dataset.phase = phase;
    const review = phase === 'review';
    const ready = phase === 'ready';
    const pending = phase === 'pending';
    const complete = phase === 'complete';
    const skipped = selected.length < scans.length;
    const count = selected.length;
    const prints = new Set(selected).size;
    third.textContent = review ? 'Review' : skipped ? 'Skipped' : 'Alternate';
    find('#third-scan').classList.toggle('skipped',skipped);
    skip.hidden = !review;
    reset.hidden = review || complete;
    destinations.hidden = review;
    if (review) {
      [step.textContent,status.textContent,detail.textContent,commit.textContent] = first;
      copies.textContent = binder.textContent = '';
      return;
    }
    copies.textContent = ready ? count + ' copies to save' : inventory.length + ' copies saved';
    binder.textContent = ready ? (prints===1?'1 print to file':'2 prints to file') :
      pending ? 'Update failed' : (filed.size===1?'1 print filed':'2 prints filed');
    if (ready) {
      step.textContent = '2 / 3 · Import';
      status.textContent = skipped ? 'Two standard copies ready' : 'Three copies ready';
      detail.textContent = skipped
        ? 'Scan 3 is excluded. Both remaining copies share the same artwork, so they’ll appear under one binder entry.'
        : 'Your collection will gain two standard copies and one alternate. Trade Night will have one entry for each artwork.';
      commit.textContent = 'Import ' + count + ' copies';
    } else if (pending) {
      step.textContent = '3 / 3 · Recover';
      status.textContent = 'Your cards are saved. The binder update failed.';
      detail.textContent = 'The simulation cut the connection before Trade Night updated. Retry the binder update and watch the saved collection count.';
      commit.textContent = 'Retry binder update';
    } else {
      step.textContent = 'Import complete';
      status.textContent = 'Trade Night is up to date';
      detail.textContent = skipped
        ? 'Both standard copies are still in your collection. The retry added one binder entry without changing that count.'
        : 'Trade Night now contains both prints. The retry left your collection at two standard copies and one alternate.';
      commit.textContent = 'Run again';
    }
  }
  function prepare(skipLast) {
    selected = skipLast ? scans.slice(0,2) : scans.slice();
    display('ready');
  }
  function restart() {
    selected = scans.slice();
    inventory = [];
    filed = new Set();
    display('review');
  }
  function keepVisible() {
    const bar = document.querySelector(matchMedia('(max-width:760px)').matches ? '.contents-head' : '.site-header');
    const top = bar.getBoundingClientRect().bottom + 10;
    const rect = panel.getBoundingClientRect();
    const bottom = find('.batch-actions').getBoundingClientRect().bottom + 10;
    const nextTop = Math.max(0, bottom - innerHeight);
    if (rect.top < top && rect.height < innerHeight - top) {
      window.scrollBy({top:rect.top-top,behavior:'instant'});
    } else if (nextTop > 0) {
      window.scrollBy({top:nextTop,behavior:'instant'});
    }
    commit.focus({preventScroll:true});
  }
  commit.addEventListener('click', () => {
    switch (panel.dataset.phase) {
      case 'review': prepare(false); break;
      case 'ready':
        inventory = selected.slice();
        display('pending');
        break;
      case 'pending':
        filed = new Set(inventory);
        display('complete');
        break;
      default: restart();
    }
    keepVisible();
  });
  skip.addEventListener('click', () => { prepare(true); keepVisible(); });
  reset.addEventListener('click', () => { restart(); keepVisible(); });
  restart();
  panel.hidden = false;
})();
