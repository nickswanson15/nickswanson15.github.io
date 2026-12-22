const get=id=>document.getElementById(id);
const template=[
 ['Night Ferry','Nora Lane',1992,247,'Mystery'],
 ['The Map Room','André Bell',2015,314,'History'],
 ['Salt and Cedar','Sofia Vale',2021,188,'Fiction'],
 ['A Short Orbit','Ravi Shin',2007,405,'Science'],
 ['Snow Line','Mei Park',1999,231,'Travel']
];
const checks=[...document.querySelectorAll('input')];
const bytes=data=>new TextEncoder().encode(JSON.stringify(data)).length;
const fmt=n=>n.toLocaleString('en-US');
function update(){
 const keys=checks.filter(input=>input.checked).map(input=>input.value);
 const n=Number(get('books').value);
 const all=Array.from({length:n},(_,i)=>{
  const [base,author,year,pages,genre]=template[i%template.length];
  return {title:base+' '+(i+1),author,year,pages,genre};
 });
 const picked=all.map(book=>Object.fromEntries(keys.map(k=>[k,book[k]])));
 const sizes={full:bytes(all),sparse:keys.length?bytes(picked):0,graph:keys.length?bytes({data:{books:picked}}):0};
 const max=Math.max(...Object.values(sizes));
 for(const [key,value] of Object.entries(sizes)){
  get(key).style.width=(100*value/max)+'%';
  get(key+'value').textContent=value?fmt(value)+' B':'—';
 }
 if(!keys.length){get('summary').textContent='Select a field to compare valid requests.';get('example').textContent='Choose at least one field.';return;}
 const diff=sizes.full-sizes.sparse;
 const start=diff?'Selecting '+keys.length+' of 5 fields saves '+fmt(diff)+' bytes in book data ('+(diff*100/sizes.full).toFixed(1)+'%).':'With all five fields selected, the book data is identical in every response.';
 get('summary').textContent=start+' The GraphQL wrapper adds '+(sizes.graph-sizes.sparse)+' bytes per response in this example.';
 const getBooks='GET /books?limit='+n;
 get('example').textContent=[
 getBooks,JSON.stringify([all[0]]),'',
 getBooks+'&fields='+keys.join(','),JSON.stringify([picked[0]]),'',
 'query { books(limit: '+n+') { '+keys.join(' ')+' } }',JSON.stringify({data:{books:[picked[0]]}})
 ].join('\n');
}
checks.forEach(c=>c.addEventListener('change',update));
get('books').addEventListener('change',update);
update();
// History navigation can restore form values after the initial calculation.
window.addEventListener('pageshow', () => requestAnimationFrame(update));
