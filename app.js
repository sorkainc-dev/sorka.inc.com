// Basit sepet ve animasyon yönetimi
(function(){
  const yearEl = document.getElementById('y');
  if(yearEl){ yearEl.textContent = new Date().getFullYear(); }

  // Scroll reveal
  const reveals = document.querySelectorAll('.fade-up');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  },{threshold:0.12});
  reveals.forEach(el=>io.observe(el));

  // Stagger grupları
  const staggers = document.querySelectorAll('.stagger');
  const io2 = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('visible');
        io2.unobserve(e.target);
      }
    });
  }, {threshold:0.15});
  staggers.forEach(el=>io2.observe(el));

  // Sayaç animasyonları
  const counters = document.querySelectorAll('.counter');
  const io3 = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.getAttribute('data-target')) || 0;
      const start = performance.now();
      const duration = 1200;
      function tick(now){
        const t = Math.min(1, (now - start) / duration);
        const val = Math.floor(target * (0.5 - Math.cos(Math.PI * t)/2));
        el.textContent = String(val);
        if(t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io3.unobserve(el);
    });
  }, {threshold:0.6});
  counters.forEach(el=>io3.observe(el));

  // Auth modal/selectors
  const authOverlay = document.getElementById('auth-overlay');
  const authModal = document.getElementById('auth-modal');
  const openAuthBtn = document.getElementById('open-auth');
  const closeAuthBtn = document.getElementById('close-auth');
  const authTabs = document.querySelectorAll('.auth-tab');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const loginMsg = document.getElementById('login-msg');
  const registerMsg = document.getElementById('register-msg');
  const userShell = document.getElementById('user-shell');
  const userAvatar = document.getElementById('user-avatar');
  const userMenu = document.getElementById('user-menu');
  const umName = document.getElementById('um-name');
  const logoutBtn = document.getElementById('logout-btn');
  const themeToggle = document.getElementById('theme-toggle');
  const adminNav = document.getElementById('admin-nav');
  const adminNavMobile = document.getElementById('admin-nav-mobile');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileOverlay = document.getElementById('mobile-overlay');

  function openAuth(){
    authOverlay.hidden = false;
    setTimeout(()=>authOverlay.classList.add('open'), 0);
    authModal.classList.add('open');
    authModal.setAttribute('aria-hidden','false');
  }
  function closeAuth(){
    authModal.classList.remove('open');
    authOverlay.classList.remove('open');
    authModal.setAttribute('aria-hidden','true');
    setTimeout(()=> authOverlay.hidden = true, 250);
  }

  openAuthBtn && openAuthBtn.addEventListener('click', openAuth);
  closeAuthBtn && closeAuthBtn.addEventListener('click', closeAuth);
  authOverlay && authOverlay.addEventListener('click', closeAuth);

  authTabs.forEach(tab=>{
    tab.addEventListener('click', ()=>{
      authTabs.forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      loginForm.classList.toggle('active', isLogin);
      registerForm.classList.toggle('active', !isLogin);
    });
  });

  // Basit auth (DEMO)
  function getUsers(){
    try{ return JSON.parse(localStorage.getItem('users')||'[]'); }catch{ return []; }
  }
  function setUsers(list){ localStorage.setItem('users', JSON.stringify(list)); }
  let runtimeSession = null;
  function setSession(user, remember){
    runtimeSession = user;
    if(remember){
      localStorage.setItem('session', JSON.stringify(user));
    } else {
      localStorage.removeItem('session');
    }
  }
  function getSession(){
    try{ return runtimeSession || JSON.parse(localStorage.getItem('session')||'null'); }catch{ return null; }
  }
  function clearSession(){ runtimeSession = null; localStorage.removeItem('session'); }

  function updateUiAuth(){
    const me = getSession();
    const openAuthVisible = !me;
    if(openAuthBtn) openAuthBtn.hidden = !openAuthVisible;
    if(userShell) userShell.hidden = openAuthVisible;
    if(me && umName){
      const label = me.role === 'ceo' ? `CEO ${me.name || me.email}` : (me.name || me.email);
      umName.textContent = label;
    }
    const canSeeAdmin = !!me && (me.role === 'ceo' || (me && me.email === 'arasdogangil@gmail.com'));
    if(adminNav) adminNav.hidden = !canSeeAdmin;
    if(adminNavMobile) adminNavMobile.hidden = !canSeeAdmin;
  }
  updateUiAuth();
  // Sayfa açılınca auth modali göster (remember yoksa her girişte gelir)
  if(!getSession()){
    setTimeout(()=>{ if(typeof openAuth === 'function') openAuth(); }, 120);
  }

  loginForm && loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    loginMsg.textContent = '';
    const data = new FormData(loginForm);
    const email = String(data.get('email')||'').trim().toLowerCase();
    const password = String(data.get('password')||'');
    // CEO özel hesabı
    if(email === 'arasdogangil@gmail.com' && password === 'ara.spro123'){
      const remember = Boolean(data.get('remember'));
      setSession({ email, name: 'Aras Doğangil', role: 'ceo' }, remember);
      updateUiAuth();
      closeAuth();
      return;
    }
    const users = getUsers();
    const u = users.find(x=> x.email === email && x.password === password);
    if(!u){ loginMsg.textContent = 'E‑posta veya şifre hatalı.'; return; }
    const remember = Boolean(data.get('remember'));
    setSession({ email: u.email, name: u.name }, remember);
    updateUiAuth();
    closeAuth();
  });

  registerForm && registerForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    registerMsg.textContent = '';
    const data = new FormData(registerForm);
    const name = String(data.get('name')||'').trim();
    const email = String(data.get('email')||'').trim().toLowerCase();
    const password = String(data.get('password')||'');
    const confirm = String(data.get('confirm')||'');
    if(password.length < 6){ registerMsg.textContent = 'Şifre en az 6 karakter olmalı.'; return; }
    if(password !== confirm){ registerMsg.textContent = 'Şifreler eşleşmiyor.'; return; }
    const users = getUsers();
    if(users.some(x=> x.email === email)){ registerMsg.textContent = 'Bu e‑posta zaten kayıtlı.'; return; }
    users.push({ name, email, password });
    setUsers(users);
    registerMsg.textContent = 'Kayıt başarılı, şimdi giriş yapabilirsiniz.';
    // otomatik tab değiştir
    document.querySelector('.auth-tab[data-tab="login"]').click();
  });

  userAvatar && userAvatar.addEventListener('click', ()=>{
    const expanded = userAvatar.getAttribute('aria-expanded') === 'true';
    userAvatar.setAttribute('aria-expanded', String(!expanded));
    userMenu.classList.toggle('open');
  });
  logoutBtn && logoutBtn.addEventListener('click', ()=>{
    clearSession();
    updateUiAuth();
  });

  // Tema toggle
  function applyTheme(theme){
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if(themeToggle) themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
  }
  const savedTheme = localStorage.getItem('theme') || 'dark';
  applyTheme(savedTheme);
  themeToggle && themeToggle.addEventListener('click', ()=>{
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Mobile drawer events
  function openMobile(){
    mobileOverlay.hidden = false;
    setTimeout(()=> mobileOverlay.classList.add('open'), 0);
    mobileDrawer.classList.add('open');
  }
  function closeMobile(){
    mobileDrawer.classList.remove('open');
    mobileOverlay.classList.remove('open');
    setTimeout(()=> mobileOverlay.hidden = true, 200);
  }
  mobileToggle && mobileToggle.addEventListener('click', openMobile);
  mobileOverlay && mobileOverlay.addEventListener('click', closeMobile);

  function updateCart(delta){
    cartCount += delta;
    if(cartCount < 0) cartCount = 0;
    if(cartCountEl) cartCountEl.textContent = String(cartCount);
    if(floatingCountEl) floatingCountEl.textContent = String(cartCount);
    floatingCart.classList.add('pulse');
    setTimeout(()=>floatingCart.classList.remove('pulse'), 500);
  }

  document.querySelectorAll('.add-to-cart').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const name = btn.getAttribute('data-name');
      const price = Number(btn.getAttribute('data-price'));
      // Görseli karttan tahmin et (aynı hiyerarşi içinde img varsa)
      let img = null;
      const pc = btn.closest('.product-card');
      if(pc){
        const im = pc.querySelector('img');
        if(im) img = im.src;
      }
      addToCart({name, price, img});
      // Uçan nokta animasyonu
      const dot = document.createElement('span');
      dot.className = 'fly-dot';
      const rect = btn.getBoundingClientRect();
      dot.style.left = rect.left + rect.width/2 + 'px';
      dot.style.top = rect.top + window.scrollY + 'px';
      document.body.appendChild(dot);
      const targetRect = floatingCart.getBoundingClientRect();
      const dx = (targetRect.left + targetRect.width/2) - (rect.left + rect.width/2);
      const dy = (targetRect.top + window.scrollY) - (rect.top + window.scrollY);
      dot.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(.4)`, opacity: 0.2 }
      ], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = ()=> dot.remove();
    });
  });

  // Carousel autoplay (yumuşak)
  const carousels = document.querySelectorAll('.carousel[data-autoplay="true"]');
  carousels.forEach(carousel=>{
    let pos = 0;
    let rafId;
    function tick(){
      pos += 0.3; // hız
      if(pos >= carousel.scrollWidth - carousel.clientWidth){ pos = 0; }
      carousel.scrollTo({left: pos, behavior:'smooth'});
      rafId = requestAnimationFrame(tick);
    }
    let isHover = false;
    carousel.addEventListener('mouseenter', ()=>{ isHover = true; cancelAnimationFrame(rafId); });
    carousel.addEventListener('mouseleave', ()=>{ if(!isHover) return; isHover = false; rafId = requestAnimationFrame(tick); });
    rafId = requestAnimationFrame(tick);
  });

  // Scroll progress
  const sp = document.getElementById('scroll-progress-bar');
  function onScroll(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const p = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
    if(sp){ sp.style.width = p + '%'; }
  }
  document.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Parallax hafif hareket
  const parallaxAreas = document.querySelectorAll('.parallax-area');
  parallaxAreas.forEach(area=>{
    area.addEventListener('mousemove', (e)=>{
      const rect = area.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width - .5;
      const ry = (e.clientY - rect.top) / rect.height - .5;
      area.style.transform = `translateY(${ry * -6}px) translateX(${rx * -6}px)`;
    });
    area.addEventListener('mouseleave', ()=>{
      area.style.transform = 'translate(0,0)';
    });
  });
})();


