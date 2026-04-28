
function showPage(name){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById(name).classList.add('active');
  document.querySelectorAll('.nav-link').forEach(l=>l.classList.remove('active'));
  document.getElementById('nav-'+name).classList.add('active');
}

function switchTab(name){
  ['profile','health','plan','settings'].forEach(t=>{
    document.getElementById('panel-'+t).style.display = t===name?'block':'none';
    document.getElementById('tab-'+t).classList.toggle('active', t===name);
  });
}

function toggleTag(el){
  el.classList.toggle('selected');
}

let toastTimer;
function showToast(msg){
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('show'), 3000);
}

// Set nav active on load
document.getElementById('nav-about').classList.add('active');
