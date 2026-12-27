// Full-size image viewer, shared by every page.
window.openViewer = (() => {
  const box = document.querySelector('#viewer'), img = box.querySelector('img'), cap = box.querySelector('figcaption'), nav = box.querySelector('.vnav'), fig = box.querySelector('figure');
  let list = [], at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    const [src, text] = list[at];
    img.src = src; img.alt = text; cap.textContent = text; fig.scrollTop = 0;
  };
  img.onload = () => box.classList.toggle('tall', img.naturalWidth / img.naturalHeight < .5);
  box.querySelector('.x').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box || e.target === fig) box.close(); });
  nav.addEventListener('click', e => e.target.dataset.v && show(at + +e.target.dataset.v));
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && list.length > 1) { e.preventDefault(); show(at + d); } });
  return (items, i = 0) => { list = items; nav.hidden = items.length < 2; show(i); box.showModal(); };
})();
