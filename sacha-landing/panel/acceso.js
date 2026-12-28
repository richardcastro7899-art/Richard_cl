/* mostrar la contraseña mientras se escribe */
function sachaAcceso(raiz){
  raiz.querySelectorAll('input[type=password]').forEach(function(i){
    var c=document.createElement('span'),b=document.createElement('button');c.className='clave';b.type='button';b.textContent='Mostrar';
    i.parentNode.insertBefore(c,i);c.appendChild(i);c.appendChild(b);
    b.addEventListener('click',function(){var v=i.type==='password';i.type=v?'text':'password';b.textContent=v?'Ocultar':'Mostrar'})});
}
if(!window.__sacha)sachaAcceso(document);
