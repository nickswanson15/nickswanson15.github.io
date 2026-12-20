import { getDocument, GlobalWorkerOptions, TextLayer } from './pdfjs/pdf.min.js';

GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.js', import.meta.url).href;

// Leave the native PDF visible until a full page has been rendered.
async function renderResume() {
  const sheet = document.querySelector('.sheet');
  const bar = document.querySelector('.readerbar');
  const [out, reset, more] = bar.querySelectorAll('button');
  const pdf = await getDocument({url: sheet.querySelector('object').data.split('#')[0]}).promise;
  const page = await pdf.getPage(1);
  const reference = page.getViewport({scale:1});
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Nick Swanson’s résumé');
  const viewport = page.getViewport({scale: 3.5});
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({canvasContext:canvas.getContext('2d'), viewport}).promise;
  sheet.replaceChildren(canvas);
  bar.hidden = false;
  const levels = [75,100,125,150,175,200,250,300];
  let index = 1;
  function zoom(to) {
    index = Math.max(0,Math.min(to,levels.length-1));
    reset.textContent = levels[index] + '%';
    out.disabled = index === 0;
    more.disabled = index === levels.length-1;
    sheet.style.width = reset.textContent;
  }
  reset.onclick = () => zoom(1);
  more.onclick = () => zoom(index+1);
  out.onclick = () => zoom(index-1);

  const text = document.createElement('div');
  text.className = 'textLayer';
  sheet.append(text);
  const content = await page.getTextContent();
  let previous;
  const refresh = () => {
    const scale = sheet.clientWidth / reference.width;
    if (scale === previous) return;
    previous = scale;
    text.style.setProperty('--total-scale-factor',scale);
    const layer = document.createElement('div');
    text.replaceChildren(layer);
    const selectable = new TextLayer({textContentSource:content,container:layer,viewport:page.getViewport({scale})});
    selectable.render().catch(() => layer.remove());
  };
  new ResizeObserver(refresh).observe(sheet);
  refresh();
}
renderResume().catch(() => {
  // The original PDF and direct links remain available when native fallback is needed.
});
