
  function setLang(lang, btn){
    document.querySelectorAll('.lang-switch button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('[data-en]').forEach(el=>{
      el.innerHTML = el.getAttribute('data-' + lang);
    });
    if(window.appSetLang) window.appSetLang(lang);
  }
  function triggerMic(){
    const bubble = document.getElementById('bubble');
    bubble.classList.add('show');
    document.querySelector('.phone').scrollIntoView({behavior:'smooth', block:'center'});
    setTimeout(()=>{ bubble.classList.remove('show'); }, 4500);
  }
