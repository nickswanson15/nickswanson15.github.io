import { getDocument, GlobalWorkerOptions, TextLayer } from './pdfjs/pdf.min.js';

GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.js', import.meta.url).href;

// Canvas rendering omits PDF links. Use the annotation bounds as percentages
// of the page so the hit areas stay aligned through zoom and resizing.
function pageLinks(annotations, viewport) {
  const links = document.createDocumentFragment();
  for (const {subtype, url, rect} of annotations) {
    if (subtype !== 'Link' || !url) continue;
    const target = new URL(url);
    if (target.protocol !== 'mailto:' && target.protocol !== 'https:') continue;
    const link = document.createElement('a');
    link.className = 'pdf-link';
    link.href = target.href;
    link.setAttribute('aria-label', target.protocol === 'mailto:'
      ? 'Email ' + target.pathname : target.host + target.pathname);
    const [x1,y1] = viewport.convertToViewportPoint(rect[0], rect[1]);
    const [x2,y2] = viewport.convertToViewportPoint(rect[2], rect[3]);
    link.style.left = 100 * Math.min(x1,x2) / viewport.width + '%';
    link.style.top = 100 * Math.min(y1,y2) / viewport.height + '%';
    link.style.width = 100 * Math.abs(x2-x1) / viewport.width + '%';
    link.style.height = 100 * Math.abs(y2-y1) / viewport.height + '%';
    links.append(link);
  }
  return links;
}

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
  const [annotations] = await Promise.all([
    page.getAnnotations(),
    page.render({canvasContext:canvas.getContext('2d'), viewport}).promise
  ]);
  const text = document.createElement('div');
  text.className = 'textLayer';
  sheet.replaceChildren(canvas, text, pageLinks(annotations, reference));
  bar.hidden = false;
  const levels = [75,100,125,150,175,200,250,300];
  let index = 1;
  function zoom(to) {
    index = Math.max(0,Math.min(to,levels.length-1));
    reset.textContent = levels[index] + '%';
    reset.setAttribute('aria-label', reset.textContent + ', fit to page width');
    out.disabled = index === 0;
    more.disabled = index === levels.length-1;
    sheet.style.width = reset.textContent;
  }
  zoom(index);
  reset.onclick = () => zoom(1);
  more.onclick = () => zoom(index+1);
  out.onclick = () => zoom(index-1);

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
