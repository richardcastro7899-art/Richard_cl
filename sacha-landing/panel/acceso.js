/* mostrar la contraseña mientras se escribe y confirmar antes de quitar un acceso */
document.querySelectorAll('input[type=password]').forEach(function(i){
  var c=document.createElement('span'),b=document.createElement('button');c.className='clave';b.type='button';b.textContent='Mostrar';
  i.parentNode.insertBefore(c,i);c.appendChild(i);c.appendChild(b);
  b.addEventListener('click',function(){var v=i.type==='password';i.type=v?'text':'password';b.textContent=v?'Ocultar':'Mostrar'})});
document.querySelectorAll('[data-confirma]').forEach(function(f){f.addEventListener('submit',function(e){if(f.dataset.ya)return;e.preventDefault();f.dataset.ya=1;var b=f.querySelector('button'),t=b.textContent;b.textContent=f.dataset.confirma;setTimeout(function(){delete f.dataset.ya;b.textContent=t},4000)})});
