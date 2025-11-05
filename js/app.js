// Simple auth - armazenar usuários no localStorage
const AUTH_STORAGE = 'agenda_auth_users';
const DEFAULT_USER = 'talita';
const DEFAULT_PASS = '1234';
const DEFAULT_EMAIL = 'talita@exemplo.com';

// Inicializar usuários padrão se não existir
function initAuthStorage(){
  if(!localStorage.getItem(AUTH_STORAGE)){
    const users = {};
    users[DEFAULT_USER] = {
      password: DEFAULT_PASS,
      email: DEFAULT_EMAIL
    };
    localStorage.setItem(AUTH_STORAGE, JSON.stringify(users));
  }
}
initAuthStorage();

// Funções de autenticação
function getUsers(){
  try{
    const data = JSON.parse(localStorage.getItem(AUTH_STORAGE) || '{}');
    // Migrar dados antigos (se houver)
    const migrated = {};
    for(const [username, value] of Object.entries(data)){
      if(typeof value === 'string'){
        // Formato antigo: apenas senha
        migrated[username] = {password: value, email: ''};
      } else {
        // Formato novo: {password, email}
        migrated[username] = value;
      }
    }
    if(JSON.stringify(migrated) !== JSON.stringify(data)){
      saveUsers(migrated);
    }
    return migrated;
  }catch(e){
    return {};
  }
}

function saveUsers(users){
  localStorage.setItem(AUTH_STORAGE, JSON.stringify(users));
}

function validateUser(username, password){
  const users = getUsers();
  const user = users[username];
  if(!user) return false;
  return user.password === password;
}

function createUser(username, email, password){
  const users = getUsers();
  if(users[username]){
    return false; // usuário já existe
  }
  // Verificar se email já está em uso
  for(const [user, data] of Object.entries(users)){
    if(data.email && data.email.toLowerCase() === email.toLowerCase()){
      return {error: 'email_existe'}; // email já cadastrado
    }
  }
  users[username] = {
    password: password,
    email: email.toLowerCase()
  };
  saveUsers(users);
  return true;
}

function findUserByEmail(email){
  const users = getUsers();
  for(const [username, data] of Object.entries(users)){
    if(data.email && data.email.toLowerCase() === email.toLowerCase()){
      return username;
    }
  }
  return null;
}

function updatePasswordByEmail(email, newPassword){
  const username = findUserByEmail(email);
  if(!username) return false;
  const users = getUsers();
  users[username].password = newPassword;
  saveUsers(users);
  return true;
}

function updatePassword(username, newPassword){
  const users = getUsers();
  if(!users[username]){
    return false; // usuário não existe
  }
  users[username].password = newPassword;
  saveUsers(users);
  return true;
}

// Função para enviar email de recuperação (simulada)
function sendRecoveryEmail(email, username){
  // Simular envio de email
  // Em produção, isso seria uma chamada para um servidor que envia email real
  const recoveryToken = Math.random().toString(36).slice(2, 15) + Math.random().toString(36).slice(2, 15);
  
  // Salvar token temporário (válido por 1 hora)
  const recoveryStorage = JSON.parse(localStorage.getItem('recovery_tokens') || '{}');
  recoveryStorage[recoveryToken] = {
    email: email,
    username: username,
    expires: Date.now() + 3600000 // 1 hora
  };
  localStorage.setItem('recovery_tokens', JSON.stringify(recoveryStorage));
  
  // Link de recuperação (simulado - em produção seria um link real enviado por email)
  const recoveryLink = `${window.location.origin}${window.location.pathname}?recovery=${recoveryToken}`;
  
  // Simular envio - mostrar mensagem
  console.log('Email de recuperação enviado para:', email);
  console.log('Link de recuperação:', recoveryLink);
  
  return {
    success: true,
    message: `Email de recuperação enviado para ${email}. Verifique sua caixa de entrada.`,
    recoveryLink: recoveryLink // Para demonstração
  };
}

// Variável global para armazenar usuário logado (apenas durante a sessão)
let currentLoggedUser = null;

// Função auxiliar para atualizar interface após login
function updateUIAfterLogin(username){
  const loginEl = document.getElementById('login');
  const appEl = document.getElementById('app');
  const loginFooter = document.getElementById('loginFooter');
  const mainMenuContainer = document.getElementById('mainMenuContainer');
  
  loginEl.style.display='none';
  appEl.style.display='block';
  if(loginFooter) loginFooter.style.display='none';
  
  // Mostrar menu principal após login
  if(mainMenuContainer) mainMenuContainer.style.display='block';
  
  // Salvar usuário logado na sessão atual (não será removido automaticamente)
  currentLoggedUser = username;
  
  // Salvar no localStorage para manter sessão (só será removido ao clicar em sair)
  localStorage.setItem('agenda_user', username);
  
  // Atualizar menu de conta com informações do usuário
  updateAccountMenu(username);
  
  // Aguardar um pouco para garantir que o DOM está pronto
  setTimeout(() => {
    initApp();
  }, 100);
}

// Função para atualizar o menu de conta com informações do usuário
function updateAccountMenu(username){
  const users = getUsers();
  const user = users[username];
  
  if(user){
    const userNameEl = document.getElementById('accountUserName');
    const userEmailEl = document.getElementById('accountUserEmail');
    
    if(userNameEl) userNameEl.textContent = username;
    if(userEmailEl) userEmailEl.textContent = user.email || 'Email não cadastrado';
  }
}

// Função para abrir/fechar menu de conta
function toggleAccountMenu(){
  const menu = document.getElementById('accountMenu');
  const mainMenu = document.getElementById('mainMenu');
  
  // Fechar menu principal se estiver aberto
  if(mainMenu && mainMenu.style.display === 'block'){
    mainMenu.style.display = 'none';
  }
  
  if(menu){
    if(menu.style.display === 'none' || !menu.style.display){
      menu.style.display = 'block';
    } else {
      menu.style.display = 'none';
    }
  }
}

// Função para abrir/fechar menu principal
function toggleMainMenu(){
  const menu = document.getElementById('mainMenu');
  const accountMenu = document.getElementById('accountMenu');
  
  // Fechar menu de conta se estiver aberto
  if(accountMenu && accountMenu.style.display === 'block'){
    accountMenu.style.display = 'none';
  }
  
  if(menu){
    if(menu.style.display === 'none' || !menu.style.display){
      menu.style.display = 'block';
    } else {
      menu.style.display = 'none';
    }
  }
}

// Fechar menus ao clicar fora
document.addEventListener('click', (event) => {
  const accountMenu = document.getElementById('accountMenu');
  const accountBtn = document.querySelector('.account-menu-btn');
  const mainMenu = document.getElementById('mainMenu');
  const mainBtn = document.querySelector('.main-menu-btn');
  
  if(accountMenu && accountBtn && !accountMenu.contains(event.target) && !accountBtn.contains(event.target)){
    accountMenu.style.display = 'none';
  }
  
  if(mainMenu && mainBtn && !mainMenu.contains(event.target) && !mainBtn.contains(event.target)){
    mainMenu.style.display = 'none';
  }
});

// Função de logout
function logout(){
  if(confirm('Deseja realmente sair?')){
    // Limpar qualquer sessão salva
    localStorage.removeItem('agenda_user');
    currentLoggedUser = null;
    
    // Limpar campos de login
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    
    // Esconder aplicação e mostrar login
    const loginEl = document.getElementById('login');
    const appEl = document.getElementById('app');
    const loginFooter = document.getElementById('loginFooter');
    const mainMenuContainer = document.getElementById('mainMenuContainer');
    
    if(loginEl) loginEl.style.display='block';
    if(appEl) appEl.style.display='none';
    if(loginFooter) loginFooter.style.display='block';
    
    // Esconder menu principal ao fazer logout
    if(mainMenuContainer) mainMenuContainer.style.display='none';
    
    // Fechar menus abertos
    const accountMenu = document.getElementById('accountMenu');
    const mainMenu = document.getElementById('mainMenu');
    if(accountMenu) accountMenu.style.display = 'none';
    if(mainMenu) mainMenu.style.display = 'none';
    
    // Resetar display do usuário no menu
    const userNameEl = document.getElementById('accountUserName');
    const userEmailEl = document.getElementById('accountUserEmail');
    if(userNameEl) userNameEl.textContent = '-';
    if(userEmailEl) userEmailEl.textContent = '-';
  }
}

// Funções para modal de trocar senha
function openChangePassword(){
  if(!currentLoggedUser){
    alert('Você precisa estar logado para trocar a senha');
    return;
  }
  
  const modal = document.getElementById('modalChangePassword');
  if(modal){
    modal.classList.add('open');
    // Limpar campos
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPasswordChange').value = '';
    document.getElementById('confirmPasswordChange').value = '';
    const messageDiv = document.getElementById('changePasswordMessage');
    if(messageDiv){
      messageDiv.style.display = 'none';
      messageDiv.innerHTML = '';
    }
    // Fechar menu de conta
    const menu = document.getElementById('accountMenu');
    if(menu) menu.style.display = 'none';
  }
}

function closeChangePassword(){
  const modal = document.getElementById('modalChangePassword');
  if(modal){
    modal.classList.remove('open');
  }
}

// Event listener para alterar senha
document.getElementById('btnChangePassword').addEventListener('click', ()=>{
  if(!currentLoggedUser){
    alert('Você precisa estar logado para trocar a senha');
    return;
  }
  
  const currentPass = document.getElementById('currentPassword').value.trim();
  const newPass = document.getElementById('newPasswordChange').value.trim();
  const confirmPass = document.getElementById('confirmPasswordChange').value.trim();
  const messageDiv = document.getElementById('changePasswordMessage');
  
  if(!currentPass || !newPass || !confirmPass){
    if(messageDiv){
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#ffe6f2';
      messageDiv.style.color = '#6b0b3a';
      messageDiv.style.border = '1px solid #ff9fcf';
      messageDiv.innerHTML = '<strong>Erro:</strong> Preencha todos os campos.';
    }
    return;
  }
  
  // Verificar senha atual
  if(!validateUser(currentLoggedUser, currentPass)){
    if(messageDiv){
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#ffe6f2';
      messageDiv.style.color = '#6b0b3a';
      messageDiv.style.border = '1px solid #ff9fcf';
      messageDiv.innerHTML = '<strong>Erro:</strong> Senha atual incorreta.';
    }
    return;
  }
  
  // Validar nova senha
  if(!validatePassword(newPass, confirmPass)){
    if(messageDiv){
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#ffe6f2';
      messageDiv.style.color = '#6b0b3a';
      messageDiv.style.border = '1px solid #ff9fcf';
      messageDiv.innerHTML = '<strong>Erro:</strong> As senhas não coincidem ou são muito curtas.';
    }
    return;
  }
  
  // Atualizar senha
  if(updatePassword(currentLoggedUser, newPass)){
    if(messageDiv){
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#e6ffe6';
      messageDiv.style.color = '#006600';
      messageDiv.style.border = '1px solid #90ee90';
      messageDiv.innerHTML = '<strong>✓ Senha alterada com sucesso!</strong>';
    }
    
    // Limpar campos após sucesso
    setTimeout(() => {
      document.getElementById('currentPassword').value = '';
      document.getElementById('newPasswordChange').value = '';
      document.getElementById('confirmPasswordChange').value = '';
      closeChangePassword();
    }, 1500);
  } else {
    if(messageDiv){
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#ffe6f2';
      messageDiv.style.color = '#6b0b3a';
      messageDiv.style.border = '1px solid #ff9fcf';
      messageDiv.innerHTML = '<strong>Erro:</strong> Não foi possível alterar a senha.';
    }
  }
});

// Função auxiliar para validar senha
function validatePassword(password, confirm){
  if(password !== confirm){
    alert('As senhas não coincidem');
    return false;
  }
  if(password.length < 4){
    alert('A senha deve ter pelo menos 4 caracteres');
    return false;
  }
  return true;
}

// Login
const loginEl = document.getElementById('login');
const appEl = document.getElementById('app');
const loginFooter = document.getElementById('loginFooter');

document.getElementById('btnLogin').addEventListener('click', ()=>{
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value.trim();
  if(!u || !p){
    alert('Preencha usuário e senha');
    return;
  }
  if(validateUser(u, p)){
    updateUIAfterLogin(u);
  } else {
    alert('Usuário ou senha incorretos');
  }
});

// Sempre solicitar login - não fazer login automático
// NÃO remover sessão automaticamente - apenas quando o usuário clicar em sair
// localStorage.removeItem('agenda_user'); // Removido para não deslogar automaticamente

// Mostrar footer na página de login
if(loginFooter) loginFooter.style.display='block';

// Modal Criar Primeiro Acesso
function openFirstAccess(){
  document.getElementById('modalFirstAccess').classList.add('open');
  document.getElementById('newUsername').value = '';
  document.getElementById('newEmail').value = '';
  document.getElementById('newPassword').value = '';
  document.getElementById('confirmPassword').value = '';
}

function closeFirstAccess(){
  document.getElementById('modalFirstAccess').classList.remove('open');
}

document.getElementById('btnCreateAccess').addEventListener('click', ()=>{
  const username = document.getElementById('newUsername').value.trim();
  const email = document.getElementById('newEmail').value.trim();
  const password = document.getElementById('newPassword').value.trim();
  const confirm = document.getElementById('confirmPassword').value.trim();

  if(!username || !email || !password || !confirm){
    alert('Preencha todos os campos');
    return;
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!emailRegex.test(email)){
    alert('Digite um email válido');
    return;
  }

  if(!validatePassword(password, confirm)){
    return;
  }

  const result = createUser(username, email, password);
  if(result === true){
    alert('Usuário criado com sucesso! Você pode fazer login agora.');
    closeFirstAccess();
    document.getElementById('username').value = username;
  } else if(result && result.error === 'email_existe'){
    alert('Este email já está cadastrado. Use outro email ou recupere sua senha.');
  } else {
    alert('Este usuário já existe. Tente outro nome.');
  }
});

// Modal Esqueci Senha
function openForgotPassword(){
  document.getElementById('modalForgotPassword').classList.add('open');
  document.getElementById('recoverEmail').value = '';
  const messageDiv = document.getElementById('recoveryMessage');
  if(messageDiv) {
    messageDiv.style.display = 'none';
    messageDiv.innerHTML = '';
  }
}

function closeForgotPassword(){
  document.getElementById('modalForgotPassword').classList.remove('open');
  const messageDiv = document.getElementById('recoveryMessage');
  if(messageDiv) {
    messageDiv.style.display = 'none';
    messageDiv.innerHTML = '';
  }
}

document.getElementById('btnRecoverPassword').addEventListener('click', ()=>{
  const email = document.getElementById('recoverEmail').value.trim();
  const messageDiv = document.getElementById('recoveryMessage');

  if(!email){
    alert('Digite seu email cadastrado');
    return;
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!emailRegex.test(email)){
    alert('Digite um email válido');
    return;
  }

  // Buscar usuário pelo email
  const username = findUserByEmail(email);
  if(!username){
    if(messageDiv) {
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#ffe6f2';
      messageDiv.style.color = '#6b0b3a';
      messageDiv.style.border = '1px solid #ff9fcf';
      messageDiv.innerHTML = '<strong>Email não encontrado.</strong> Verifique se o email está correto ou crie uma conta.';
    }
    return;
  }

  // Enviar email de recuperação
  const result = sendRecoveryEmail(email, username);
  
  if(result.success){
    if(messageDiv) {
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#e6ffe6';
      messageDiv.style.color = '#006600';
      messageDiv.style.border = '1px solid #90ee90';
      messageDiv.innerHTML = `<strong>✓ Email enviado!</strong><br>${result.message}<br><br><small>Link de demonstração: <a href="${result.recoveryLink}" target="_blank">Clique aqui para recuperar senha</a></small>`;
    }
    
    // Em produção, o email seria enviado e o usuário clicaria no link
    // Por enquanto, mostramos o link na mensagem
  } else {
    if(messageDiv) {
      messageDiv.style.display = 'block';
      messageDiv.style.background = '#ffe6f2';
      messageDiv.style.color = '#6b0b3a';
      messageDiv.style.border = '1px solid #ff9fcf';
      messageDiv.innerHTML = '<strong>Erro ao enviar email.</strong> Tente novamente.';
    }
  }
});

// Fechar modais ao clicar fora
function setupModalClose(modalId, closeFn){
  const modal = document.getElementById(modalId);
  if(modal){
    modal.addEventListener('click', (ev)=>{
      if(ev.target.id === modalId) closeFn();
    });
  }
}

setupModalClose('modalFirstAccess', closeFirstAccess);
setupModalClose('modalForgotPassword', closeForgotPassword);

// Storage helpers
const STORAGE_KEY = 'agenda_talita_events_v1';
const ROOMS_STORAGE_KEY = 'agenda_talita_rooms_v1';
const DELIVERIES_STORAGE_KEY = 'agenda_talita_deliveries_v1';
function loadEvents(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }catch(e){return []}}
function saveEvents(evts){ localStorage.setItem(STORAGE_KEY, JSON.stringify(evts)); }
function loadRooms(){ try{ return JSON.parse(localStorage.getItem(ROOMS_STORAGE_KEY)||'[]'); }catch(e){return []}}
function saveRooms(rooms){ localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms)); }
function loadDeliveries(){ try{ return JSON.parse(localStorage.getItem(DELIVERIES_STORAGE_KEY)||'[]'); }catch(e){return []}}
function saveDeliveries(deliveries){ localStorage.setItem(DELIVERIES_STORAGE_KEY, JSON.stringify(deliveries)); }

// UID
function uid(){ return 'e_'+Math.random().toString(36).slice(2,9); }

// Calendar rendering
let viewDate = new Date();
function startOfMonth(d){ return new Date(d.getFullYear(), d.getMonth(), 1); }
function endOfMonth(d){ return new Date(d.getFullYear(), d.getMonth()+1, 0); }

function renderCalendar(){
  const calendar = document.getElementById('calendar');
  if(!calendar) {
    console.error('Elemento #calendar não encontrado para renderizar!');
    return;
  }
  
  console.log('Renderizando calendário...');
  calendar.innerHTML=''; // Limpar calendário anterior
  const monthLabel = document.getElementById('monthLabel');
  if(!monthLabel) {
    console.error('Elemento #monthLabel não encontrado!');
    return;
  }
  
  const start = startOfMonth(viewDate); 
  const end = endOfMonth(viewDate);
  monthLabel.textContent = start.toLocaleString('pt-BR',{month:'long', year:'numeric'});

  // compute first day to show (start on Sunday)
  const firstDay = new Date(start); 
  firstDay.setDate(1 - firstDay.getDay());
  let cur = new Date(firstDay);
  
  console.log('Criando 42 células para o calendário...');
  for(let i=0;i<42;i++){ // 6 weeks = 42 dias
    const cell = document.createElement('div'); 
    cell.className='dayCell';
    
    const dn = document.createElement('div'); 
    dn.className='dayNumber'; 
    dn.textContent = cur.getDate(); // Número do dia
    cell.appendChild(dn);
    
    // Destacar dia atual
    if(cur.toDateString() === new Date().toDateString()) {
      cell.classList.add('today');
    }
    
    // Dias de outros meses ficam com opacidade reduzida
    if(cur.getMonth() !== viewDate.getMonth()) {
      cell.style.opacity=0.5;
    }

    // Buscar eventos do dia
    const evts = loadEvents().filter(e => {
      const d = new Date(e.datetime);
      return d.getFullYear()===cur.getFullYear() && 
             d.getMonth()===cur.getMonth() && 
             d.getDate()===cur.getDate();
    });
    
    // Buscar agendamentos de sala do dia
    const rooms = loadRooms().filter(r => {
      const d = new Date(r.datetime);
      return d.getFullYear()===cur.getFullYear() && 
             d.getMonth()===cur.getMonth() && 
             d.getDate()===cur.getDate();
    });
    
    // Buscar entregas do dia
    const deliveries = loadDeliveries().filter(d => {
      const date = new Date(d.datetime);
      return date.getFullYear()===cur.getFullYear() && 
             date.getMonth()===cur.getMonth() && 
             date.getDate()===cur.getDate();
    });
    
    // Combinar eventos, agendamentos e entregas
    const allItems = [
      ...evts.map(e => ({...e, type:'event'})), 
      ...rooms.map(r => ({...r, type:'room'})),
      ...deliveries.map(d => ({...d, type:'delivery'}))
    ];
    
    // Ordenar por horário
    allItems.sort((a,b)=> new Date(a.datetime)-new Date(b.datetime));
    
    // Adicionar eventos, agendamentos e entregas ao calendário dentro de cada dia
    for(const item of allItems){ 
      const eventLink = document.createElement('a'); 
      const time = new Date(item.datetime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      
      if(item.type === 'room'){
        eventLink.className = 'event room-event';
        eventLink.textContent = time + ' — 🏢 ' + (item.roomName||'Sala'); 
        eventLink.href='#'; 
        eventLink.onclick=(ev)=>{ 
          ev.preventDefault(); 
          ev.stopPropagation();
          openRoomModal(item.id); 
        }; 
      } else if(item.type === 'delivery'){
        eventLink.className = 'event delivery-event';
        eventLink.textContent = time + ' — 📦 ' + (item.deliveryFrom||'Entrega'); 
        eventLink.href='#'; 
        eventLink.onclick=(ev)=>{ 
          ev.preventDefault(); 
          ev.stopPropagation();
          openDeliveryModal(item.id); 
        }; 
      } else {
        // Adicionar classe de status ao evento
        const status = item.status || 'pendente';
        eventLink.className = 'event status-' + status;
        eventLink.textContent = time + ' — ' + (item.assunto||'Sem assunto'); 
        eventLink.href='#'; 
        eventLink.onclick=(ev)=>{ 
          ev.preventDefault(); 
          ev.stopPropagation();
          openModal(item.id); 
        }; 
      }
      cell.appendChild(eventLink); 
    }

    // click para adicionar evento rápido no dia
    cell.onclick = (ev)=>{ 
      if(ev.target===cell || ev.target===dn) {
        quickAddAt(cur); 
      }
    };
    
    calendar.appendChild(cell); 
    cur.setDate(cur.getDate()+1);
  }
  
  console.log('Calendário renderizado! Total de células criadas:', calendar.children.length);
  console.log('Total de eventos carregados:', loadEvents().length);
  
  // Atualizar lista do dia atual
  renderDayList(new Date());
}

// Navigation - Configurar apenas quando os elementos existirem
let navigationSetup = false;
function setupCalendarNavigation(){
  if(navigationSetup) return; // Evitar duplicação
  navigationSetup = true;
  
  const prevMonthBtn = document.getElementById('prevMonth');
  const nextMonthBtn = document.getElementById('nextMonth');
  const todayBtn = document.getElementById('todayBtn');
  
  if(prevMonthBtn){
    prevMonthBtn.addEventListener('click', ()=>{ 
      viewDate.setMonth(viewDate.getMonth()-1); 
      renderCalendar(); 
    });
  }
  
  if(nextMonthBtn){
    nextMonthBtn.addEventListener('click', ()=>{ 
      viewDate.setMonth(viewDate.getMonth()+1); 
      renderCalendar(); 
    });
  }
  
  if(todayBtn){
    todayBtn.addEventListener('click', ()=>{ 
      viewDate=new Date(); 
      renderCalendar(); 
    });
  }
}

// Função para adicionar evento
async function addEvent(){
  const dt = document.getElementById('dateTime').value; 
  if(!dt){ 
    alert('Informe data e hora'); 
    return; 
  }
  const assunto = document.getElementById('assunto').value;
  const ticket = document.getElementById('ticket').value;
  const nucleo = document.getElementById('nucleo').value;
  const status = document.getElementById('status').value || 'pendente';
  const obs = document.getElementById('obs').value;
  const links = (document.getElementById('links').value||'').split(',').map(s=>s.trim()).filter(Boolean);
  const files = document.getElementById('fileInput').files;
  const attachments = [];
  for(const f of files){ 
    const base = await fileToBase64(f); 
    attachments.push({name:f.name,type:f.type,data:base}); 
  }
  const evts = loadEvents(); 
  const e = {
    id:uid(), 
    datetime:dt, 
    assunto,
    ticket,
    nucleo,
    status: status || 'pendente',
    obs, 
    links, 
    attachments
  }; 
  evts.push(e); 
  saveEvents(evts);
  clearNewForm(); 
  renderCalendar(); // Atualizar calendário após adicionar evento
  checkNotifications(); // Verificar notificações após adicionar
}

// Add event - Configurar apenas quando o elemento existir
function setupAddEventButton(){
  const addEventBtn = document.getElementById('addEventBtn');
  if(!addEventBtn) return;
  
  addEventBtn.addEventListener('click', addEvent);
}

// Função para adicionar agendamento de sala
async function addRoom(){
  const dt = document.getElementById('roomDateTime').value; 
  if(!dt){ 
    alert('Informe data e hora'); 
    return; 
  }
  const roomName = document.getElementById('roomName').value.trim();
  const bookedBy = document.getElementById('roomBookedBy').value.trim();
  const obs = document.getElementById('roomObs').value.trim();
  
  if(!roomName || !bookedBy){
    alert('Preencha pelo menos a sala e quem agendou');
    return;
  }
  
  const rooms = loadRooms(); 
  const room = {
    id: uid(), 
    datetime: dt, 
    roomName,
    bookedBy,
    obs
  }; 
  rooms.push(room); 
  saveRooms(rooms);
  clearRoomForm(); 
  renderRoomList();
  renderCalendar(); // Atualizar calendário para mostrar agendamento
}

function clearRoomForm(){
  document.getElementById('roomDateTime').value = '';
  document.getElementById('roomName').value = '';
  document.getElementById('roomBookedBy').value = '';
  document.getElementById('roomObs').value = '';
}

// Função para renderizar lista de salas agendadas
function renderRoomList(){
  const roomList = document.getElementById('roomList');
  if(!roomList) return;
  
  roomList.innerHTML = '';
  const rooms = loadRooms();
  
  // Ordenar por data
  rooms.sort((a,b)=> new Date(a.datetime)-new Date(b.datetime));
  
  if(rooms.length === 0){
    roomList.innerHTML = '<em>Nenhuma sala agendada.</em>';
    return;
  }
  
  for(const room of rooms){
    const div = document.createElement('div'); 
    div.className='listItem'; 
    const date = new Date(room.datetime);
    div.innerHTML = `
      <strong>${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})} — ${room.roomName}</strong>
      <div style="margin-top:4px;font-size:12px;color:#666">Agendado por: ${room.bookedBy}</div>
      ${room.obs ? `<div style="margin-top:6px;font-size:12px">${room.obs.slice(0,100)}${room.obs.length>100 ? '...' : ''}</div>` : ''}
      <div style="margin-top:6px;display:flex;gap:4px">
        <button onclick="editRoom('${room.id}')" style="font-size:11px;padding:4px 8px;background:#ff9fcf;color:#fff">Editar</button>
        <button onclick="deleteRoom('${room.id}')" style="font-size:11px;padding:4px 8px;background:#ff6b9d;color:#fff">Excluir</button>
      </div>
    `; 
    roomList.appendChild(div); 
  }
}

// Função para editar agendamento de sala
function editRoom(roomId){
  const rooms = loadRooms();
  const room = rooms.find(r => r.id === roomId);
  if(!room) return;
  
  document.getElementById('roomDateTime').value = room.datetime;
  document.getElementById('roomName').value = room.roomName;
  document.getElementById('roomBookedBy').value = room.bookedBy;
  document.getElementById('roomObs').value = room.obs || '';
  
  // Trocar botão para "Salvar alterações"
  const btn = document.getElementById('addRoomBtn');
  btn.textContent = 'Salvar alterações';
  btn.onclick = async () => {
    const dt = document.getElementById('roomDateTime').value; 
    if(!dt){ 
      alert('Informe data e hora'); 
      return; 
    }
    const roomName = document.getElementById('roomName').value.trim();
    const bookedBy = document.getElementById('roomBookedBy').value.trim();
    const obs = document.getElementById('roomObs').value.trim();
    
    if(!roomName || !bookedBy){
      alert('Preencha pelo menos a sala e quem agendou');
      return;
    }
    
    room.datetime = dt;
    room.roomName = roomName;
    room.bookedBy = bookedBy;
    room.obs = obs;
    
    const updatedRooms = rooms.map(r => r.id === roomId ? room : r);
    saveRooms(updatedRooms);
    clearRoomForm();
    renderRoomList();
    renderCalendar();
    
    // Restaurar botão
    btn.textContent = 'Agendar Sala';
    btn.onclick = addRoom;
  };
  
  // Scroll para o formulário
  document.getElementById('roomDateTime').scrollIntoView({behavior:'smooth', block:'center'});
}

// Função para excluir agendamento de sala
function deleteRoom(roomId){
  if(!confirm('Excluir agendamento de sala?')) return;
  
  const rooms = loadRooms();
  const filteredRooms = rooms.filter(r => r.id !== roomId);
  saveRooms(filteredRooms);
  renderRoomList();
  renderCalendar();
}

// Configurar botão de agendamento de sala
function setupAddRoomButton(){
  const addRoomBtn = document.getElementById('addRoomBtn');
  if(!addRoomBtn) return;
  
  addRoomBtn.addEventListener('click', addRoom);
}

// Função para adicionar entrega
async function addDelivery(){
  const dt = document.getElementById('deliveryDateTime').value; 
  if(!dt){ 
    alert('Informe data e hora'); 
    return; 
  }
  const deliveryFrom = document.getElementById('deliveryFrom').value.trim();
  const receivedBy = document.getElementById('deliveryReceivedBy').value.trim();
  const obs = document.getElementById('deliveryObs').value.trim();
  
  if(!deliveryFrom || !receivedBy){
    alert('Preencha pelo menos a origem da entrega e quem recebeu');
    return;
  }
  
  const deliveries = loadDeliveries(); 
  const delivery = {
    id: uid(), 
    datetime: dt, 
    deliveryFrom,
    receivedBy,
    obs
  }; 
  deliveries.push(delivery); 
  saveDeliveries(deliveries);
  clearDeliveryForm(); 
  renderDeliveryList();
  renderCalendar(); // Atualizar calendário para mostrar entrega
}

function clearDeliveryForm(){
  document.getElementById('deliveryDateTime').value = '';
  document.getElementById('deliveryFrom').value = '';
  document.getElementById('deliveryReceivedBy').value = '';
  document.getElementById('deliveryObs').value = '';
}

// Função para renderizar lista de entregas
function renderDeliveryList(){
  const deliveryList = document.getElementById('deliveryList');
  if(!deliveryList) return;
  
  deliveryList.innerHTML = '';
  const deliveries = loadDeliveries();
  
  // Ordenar por data
  deliveries.sort((a,b)=> new Date(a.datetime)-new Date(b.datetime));
  
  if(deliveries.length === 0){
    deliveryList.innerHTML = '<em>Nenhuma entrega registrada.</em>';
    return;
  }
  
  for(const delivery of deliveries){
    const div = document.createElement('div'); 
    div.className='listItem'; 
    const date = new Date(delivery.datetime);
    div.innerHTML = `
      <strong>${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})} — ${delivery.deliveryFrom}</strong>
      <div style="margin-top:4px;font-size:12px;color:#666">Recebido por: ${delivery.receivedBy}</div>
      ${delivery.obs ? `<div style="margin-top:6px;font-size:12px">${delivery.obs.slice(0,100)}${delivery.obs.length>100 ? '...' : ''}</div>` : ''}
      <div style="margin-top:6px;display:flex;gap:4px">
        <button onclick="editDelivery('${delivery.id}')" style="font-size:11px;padding:4px 8px;background:#ff9fcf;color:#fff">Editar</button>
        <button onclick="deleteDelivery('${delivery.id}')" style="font-size:11px;padding:4px 8px;background:#ff6b9d;color:#fff">Excluir</button>
      </div>
    `; 
    deliveryList.appendChild(div); 
  }
}

// Função para editar entrega
function editDelivery(deliveryId){
  const deliveries = loadDeliveries();
  const delivery = deliveries.find(d => d.id === deliveryId);
  if(!delivery) return;
  
  document.getElementById('deliveryDateTime').value = delivery.datetime;
  document.getElementById('deliveryFrom').value = delivery.deliveryFrom;
  document.getElementById('deliveryReceivedBy').value = delivery.receivedBy;
  document.getElementById('deliveryObs').value = delivery.obs || '';
  
  // Trocar botão para "Salvar alterações"
  const btn = document.getElementById('addDeliveryBtn');
  btn.textContent = 'Salvar alterações';
  btn.onclick = async () => {
    const dt = document.getElementById('deliveryDateTime').value; 
    if(!dt){ 
      alert('Informe data e hora'); 
      return; 
    }
    const deliveryFrom = document.getElementById('deliveryFrom').value.trim();
    const receivedBy = document.getElementById('deliveryReceivedBy').value.trim();
    const obs = document.getElementById('deliveryObs').value.trim();
    
    if(!deliveryFrom || !receivedBy){
      alert('Preencha pelo menos a origem da entrega e quem recebeu');
      return;
    }
    
    delivery.datetime = dt;
    delivery.deliveryFrom = deliveryFrom;
    delivery.receivedBy = receivedBy;
    delivery.obs = obs;
    
    const updatedDeliveries = deliveries.map(d => d.id === deliveryId ? delivery : d);
    saveDeliveries(updatedDeliveries);
    clearDeliveryForm();
    renderDeliveryList();
    renderCalendar();
    
    // Restaurar botão
    btn.textContent = 'Registrar Entrega';
    btn.onclick = addDelivery;
  };
  
  // Scroll para o formulário
  document.getElementById('deliveryDateTime').scrollIntoView({behavior:'smooth', block:'center'});
}

// Função para excluir entrega
function deleteDelivery(deliveryId){
  if(!confirm('Excluir registro de entrega?')) return;
  
  const deliveries = loadDeliveries();
  const filteredDeliveries = deliveries.filter(d => d.id !== deliveryId);
  saveDeliveries(filteredDeliveries);
  renderDeliveryList();
  renderCalendar();
}

// Configurar botão de registrar entrega
function setupAddDeliveryButton(){
  const addDeliveryBtn = document.getElementById('addDeliveryBtn');
  if(!addDeliveryBtn) return;
  
  addDeliveryBtn.addEventListener('click', addDelivery);
}

function clearNewForm(){ document.getElementById('dateTime').value=''; document.getElementById('assunto').value=''; document.getElementById('ticket').value=''; document.getElementById('nucleo').value=''; document.getElementById('status').value='pendente'; document.getElementById('obs').value=''; document.getElementById('fileInput').value=''; document.getElementById('links').value=''; }

// quick add when clicking a cell
function quickAddAt(date){ const iso = new Date(date.getFullYear(),date.getMonth(),date.getDate(), new Date().getHours(),0,0); document.getElementById('dateTime').value = iso.toISOString().slice(0,16); window.scrollTo({top:0,behavior:'smooth'}); }

// Modal details
const modal = document.getElementById('modal'); const modalBody = document.getElementById('modalBody'); const modalTitle = document.getElementById('modalTitle');
document.getElementById('closeModal').addEventListener('click',()=>{ modal.classList.remove('open'); });
function openModal(id){ const e = loadEvents().find(x=>x.id===id); if(!e) return; modalTitle.textContent = e.assunto || 'Detalhes do atendimento';
  const statusLabels = {
    'pendente': 'Pendente',
    'em_andamento': 'Em Andamento',
    'concluido': 'Concluído',
    'cancelado': 'Cancelado'
  };
  const statusColors = {
    'pendente': '#ffb366',
    'em_andamento': '#4d9fff',
    'concluido': '#90ee90',
    'cancelado': '#ff6b9d'
  };
  const status = e.status || 'pendente';
  modalBody.innerHTML = `<div class="row"><div class="col"><strong>Data:</strong> ${new Date(e.datetime).toLocaleString()}<br><strong>Ticket:</strong> ${e.ticket||'-'}<br><strong>Núcleo:</strong> ${e.nucleo||'-'}<br><strong>Status:</strong> <span style="background:${statusColors[status]};color:#fff;padding:4px 8px;border-radius:4px;font-size:12px">${statusLabels[status] || 'Pendente'}</span></div></div><div style="margin-top:8px"><strong>Observações:</strong><div>${(e.obs||'').replace(/\n/g,'<br>')}</div></div>`;
  if(e.links && e.links.length){ modalBody.innerHTML += '<div style="margin-top:8px"><strong>Links:</strong><ul>' + e.links.map(l=>`<li><a href="${l}" target="_blank">${l}</a></li>`).join('') + '</ul></div>'; }
  if(e.attachments && e.attachments.length){ modalBody.innerHTML += '<div style="margin-top:8px"><strong>Anexos:</strong><ul>' + e.attachments.map((a,idx)=>`<li><a href="" data-idx="${idx}" class="attLink">${a.name}</a></li>`).join('') + '</ul></div>'; }
  modalBody.innerHTML += `<div style="margin-top:12px;text-align:right"><button id="editEvt">Editar</button> <button id="delEvt">Excluir</button></div>`;
  modal.classList.add('open');
  // attach handlers
  setTimeout(()=>{
    modalBody.querySelectorAll('.attLink').forEach(el=>el.addEventListener('click', (ev)=>{ ev.preventDefault(); const idx = el.dataset.idx; const att = e.attachments[idx]; const w = window.open(); w.document.write(`<img src="${att.data}" style="max-width:96%;"/>`); }));
    document.getElementById('editEvt').onclick = ()=>{ modal.classList.remove('open'); openEditForm(e); };
    document.getElementById('delEvt').onclick = ()=>{ if(confirm('Excluir atendimento?')){ const evts = loadEvents().filter(x=>x.id!==e.id); saveEvents(evts); modal.classList.remove('open'); renderCalendar(); }};
  },10);
}

function openEditForm(e){ 
  document.getElementById('dateTime').value = e.datetime; 
  document.getElementById('assunto').value = e.assunto; 
  document.getElementById('ticket').value = e.ticket; 
  document.getElementById('nucleo').value = e.nucleo; 
  document.getElementById('status').value = e.status || 'pendente';
  document.getElementById('obs').value = e.obs; 
  
  const addEventBtn = document.getElementById('addEventBtn');
  if(!addEventBtn) return;
  
  // convert add to update
  addEventBtn.textContent='Salvar alterações';
  addEventBtn.onclick = async ()=>{
    const dt = document.getElementById('dateTime').value; 
    if(!dt){ 
      alert('Informe data e hora'); 
      return; 
    }
    e.datetime = dt; 
    e.assunto = document.getElementById('assunto').value; 
    e.ticket = document.getElementById('ticket').value; 
    e.nucleo = document.getElementById('nucleo').value; 
    e.status = document.getElementById('status').value || 'pendente';
    e.obs = document.getElementById('obs').value; 
    e.links = (document.getElementById('links').value||'').split(',').map(s=>s.trim()).filter(Boolean);
    // new files appended
    const files = document.getElementById('fileInput').files; 
    for(const f of files){ 
      const base = await fileToBase64(f); 
      e.attachments = e.attachments||[]; 
      e.attachments.push({name:f.name,type:f.type,data:base}); 
    }
    const evts = loadEvents().map(x=> x.id===e.id?e:x); 
    saveEvents(evts); 
    addEventBtn.textContent='Adicionar'; 
    addEventBtn.onclick = addEvent; 
    clearNewForm(); 
    renderCalendar();
    checkNotifications(); // Verificar notificações após editar
  };
  window.scrollTo({top:0,behavior:'smooth'});
}

// Day list
function renderDayList(date){ const d = new Date(date); const list = document.getElementById('dayList'); list.innerHTML=''; const evts = loadEvents().filter(e=>{ const dd = new Date(e.datetime); return dd.getFullYear()===d.getFullYear() && dd.getMonth()===d.getMonth() && dd.getDate()===d.getDate(); }); evts.sort((a,b)=> new Date(a.datetime)-new Date(b.datetime)); for(const e of evts){ const div = document.createElement('div'); div.className='listItem'; div.innerHTML = `<strong>${(new Date(e.datetime)).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})} — ${e.assunto||'-'}</strong><div>Ticket: ${e.ticket||'-'} | Núcleo: ${e.nucleo||'-'}</div><div style="margin-top:6px">${(e.obs||'').slice(0,120)}${(e.obs&&e.obs.length>120? '...':'' )}</div>`; div.onclick=()=>openModal(e.id); list.appendChild(div); }
  if(evts.length===0) list.innerHTML='<em>Sem atendimentos para hoje.</em>';
}

// Report generation
// Configurar campos de relatório baseado no tipo
document.getElementById('reportType').addEventListener('change', ()=>{
  const type = document.getElementById('reportType').value;
  const diarioFields = document.getElementById('reportDiarioFields');
  const semanalFields = document.getElementById('reportSemanalFields');
  const mensalFields = document.getElementById('reportMensalFields');
  
  diarioFields.style.display = type === 'diario' ? 'block' : 'none';
  semanalFields.style.display = type === 'semanal' ? 'block' : 'none';
  mensalFields.style.display = type === 'mensal' ? 'block' : 'none';
  
  // Preencher com valores padrão
  if(type === 'diario'){
    const today = new Date();
    document.getElementById('reportDate').value = today.toISOString().slice(0,10);
  } else if(type === 'semanal'){
    const today = new Date();
    const week = getWeekNumber(today);
    document.getElementById('reportWeek').value = `${today.getFullYear()}-W${week.toString().padStart(2,'0')}`;
  } else if(type === 'mensal'){
    document.getElementById('reportMonth').value = new Date().toISOString().slice(0,7);
  }
});

// Função auxiliar para obter número da semana
function getWeekNumber(date){
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  return Math.ceil((((d - yearStart) / 86400000) + 1)/7);
}

document.getElementById('genReport').addEventListener('click', ()=>{
  const type = document.getElementById('reportType').value;
  let start, end, title;
  
  if(type === 'diario'){
    const dateStr = document.getElementById('reportDate').value;
    if(!dateStr){
      alert('Selecione a data');
      return;
    }
    start = new Date(dateStr);
    start.setHours(0,0,0,0);
    end = new Date(start);
    end.setHours(23,59,59,999);
    title = `Relatório Diário — ${start.toLocaleDateString('pt-BR')}`;
  } else if(type === 'semanal'){
    const weekStr = document.getElementById('reportWeek').value;
    if(!weekStr){
      alert('Selecione a semana');
      return;
    }
    const [year, week] = weekStr.split('-W').map(Number);
    start = getDateFromWeek(year, week);
    start.setHours(0,0,0,0);
    end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23,59,59,999);
    title = `Relatório Semanal — ${start.toLocaleDateString('pt-BR')} a ${end.toLocaleDateString('pt-BR')}`;
  } else {
    const m = document.getElementById('reportMonth').value;
    if(!m){
      alert('Selecione o mês');
      return;
    }
    const [y,mo] = m.split('-').map(Number);
    start = new Date(y,mo-1,1);
    end = endOfMonth(start);
    title = `Relatório Mensal — ${start.toLocaleString('pt-BR',{month:'long',year:'numeric'})}`;
  }
  
  const evts = loadEvents().filter(e=>{
    const d=new Date(e.datetime);
    return d>=start && d<=end;
  }).sort((a,b)=> new Date(a.datetime)-new Date(b.datetime));
  
  // Incluir salas e entregas no relatório
  const rooms = loadRooms().filter(r=>{
    const d=new Date(r.datetime);
    return d>=start && d<=end;
  }).sort((a,b)=> new Date(a.datetime)-new Date(b.datetime));
  
  const deliveries = loadDeliveries().filter(d=>{
    const date=new Date(d.datetime);
    return date>=start && date<=end;
  }).sort((a,b)=> new Date(a.datetime)-new Date(b.datetime));
  
  const html = buildReportHtml(evts, rooms, deliveries, title, start, end);
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  
  // Salvar referência da janela do relatório para impressão
  window.lastReportWindow = w;
  
  // Aguardar um pouco para garantir que a janela está pronta
  setTimeout(() => {
    w.focus();
  }, 100);
});

// Função auxiliar para obter data do início da semana
function getDateFromWeek(year, week){
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if(dow <= 4){
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  } else {
    ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  }
  return ISOweekStart;
}

function buildReportHtml(evts, rooms, deliveries, title, start, end){
  let html = `<div style="font-family:Arial,sans-serif;padding:20px"><h2 style="color:#6b0b3a">${title}</h2>`;
  
  // Estatísticas resumidas
  const statusCount = {
    pendente: 0,
    em_andamento: 0,
    concluido: 0,
    cancelado: 0
  };
  evts.forEach(e => {
    const status = e.status || 'pendente';
    if(statusCount[status] !== undefined){
      statusCount[status]++;
    }
  });
  
  html += `<div style="margin-bottom:20px;padding:12px;background:#fffaf8;border-radius:6px;border:1px solid #fde6ef">
    <strong style="color:#6b0b3a">Resumo:</strong> ${evts.length} atendimento(s), ${rooms.length} sala(s) agendada(s), ${deliveries.length} entrega(s) registrada(s)<br>
    <small style="color:#666">Status: ${statusCount.pendente} Pendente, ${statusCount.em_andamento} Em Andamento, ${statusCount.concluido} Concluído, ${statusCount.cancelado} Cancelado</small>
  </div>`;
  
  // Atendimentos
  if(evts.length===0){
    html += '<p style="color:#666">Sem atendimentos no período selecionado.</p>';
  } else {
    html += '<h3 style="color:#6b0b3a;margin-top:20px">Atendimentos</h3>';
    html += '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%;margin-bottom:20px"><thead><tr style="background:#ffd9e8"><th>Data/Hora</th><th>Assunto</th><th>Status</th><th>Ticket</th><th>Núcleo</th><th>Observações</th><th>Anexos</th></tr></thead><tbody>';
    for(const e of evts){
      const statusLabels = {
        'pendente': 'Pendente',
        'em_andamento': 'Em Andamento',
        'concluido': 'Concluído',
        'cancelado': 'Cancelado'
      };
      const statusColors = {
        'pendente': '#ffb366',
        'em_andamento': '#4d9fff',
        'concluido': '#90ee90',
        'cancelado': '#ff6b9d'
      };
      const status = e.status || 'pendente';
      html += `<tr><td>${new Date(e.datetime).toLocaleString('pt-BR')}</td><td>${escapeHtml(e.assunto||'')}</td><td><span style="background:${statusColors[status]};color:#fff;padding:4px 8px;border-radius:4px;font-size:11px">${statusLabels[status]}</span></td><td>${escapeHtml(e.ticket||'')}</td><td>${escapeHtml(e.nucleo||'')}</td><td>${escapeHtml(e.obs||'').replace(/\n/g,'<br>')}</td><td>`;
      if(e.attachments && e.attachments.length){
        for(const a of e.attachments){
          if(a.type.startsWith('image/')){
            html += `<div style="margin-bottom:6px"><strong>${a.name}</strong><br><img src="${a.data}" style="max-width:180px;border:1px solid #f5cfe0;padding:6px;border-radius:6px"/></div>`;
          } else {
            html += `<div><a href="${a.data}" download="${a.name}">${a.name}</a></div>`;
          }
        }
      }
      html += `</td></tr>`;
    }
    html += '</tbody></table>';
  }
  
  // Salas Agendadas
  if(rooms.length > 0){
    html += '<h3 style="color:#6b0b3a;margin-top:20px">Salas Agendadas</h3>';
    html += '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%;margin-bottom:20px"><thead><tr style="background:#e6f2ff"><th>Data/Hora</th><th>Sala</th><th>Agendado por</th><th>Observações</th></tr></thead><tbody>';
    for(const r of rooms){
      html += `<tr><td>${new Date(r.datetime).toLocaleString('pt-BR')}</td><td>${escapeHtml(r.roomName||'')}</td><td>${escapeHtml(r.bookedBy||'')}</td><td>${escapeHtml(r.obs||'').replace(/\n/g,'<br>')}</td></tr>`;
    }
    html += '</tbody></table>';
  }
  
  // Entregas
  if(deliveries.length > 0){
    html += '<h3 style="color:#6b0b3a;margin-top:20px">Entregas</h3>';
    html += '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%;margin-bottom:20px"><thead><tr style="background:#fff4e6"><th>Data/Hora</th><th>Origem</th><th>Recebido por</th><th>Observações</th></tr></thead><tbody>';
    for(const d of deliveries){
      html += `<tr><td>${new Date(d.datetime).toLocaleString('pt-BR')}</td><td>${escapeHtml(d.deliveryFrom||'')}</td><td>${escapeHtml(d.receivedBy||'')}</td><td>${escapeHtml(d.obs||'').replace(/\n/g,'<br>')}</td></tr>`;
    }
    html += '</tbody></table>';
  }
  
  html += '</div>';
  return html;
}

document.getElementById('printReport').addEventListener('click', ()=>{
  // Verificar se há uma janela de relatório aberta
  if(window.lastReportWindow && !window.lastReportWindow.closed){
    // Imprimir o relatório
    window.lastReportWindow.focus();
    window.lastReportWindow.print();
  } else {
    // Se não houver relatório aberto, gerar um primeiro
    alert('Por favor, gere um relatório primeiro clicando em "Gerar Relatório"');
    document.getElementById('genReport').click();
  }
});

// helpers
function escapeHtml(s){ return (s||'').replace(/[&<>]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;' }[c])); }
function fileToBase64(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(); r.readAsDataURL(file); }); }

// Função para abrir modal de agendamento de sala
function openRoomModal(roomId){
  const rooms = loadRooms();
  const room = rooms.find(r => r.id === roomId);
  if(!room) return;
  
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modalBody');
  const modalTitle = document.getElementById('modalTitle');
  
  modalTitle.textContent = 'Agendamento de Sala — ' + (room.roomName || 'Sala');
  const date = new Date(room.datetime);
  modalBody.innerHTML = `
    <div class="row">
      <div class="col">
        <strong>Data/Hora:</strong> ${date.toLocaleString('pt-BR')}<br>
        <strong>Sala:</strong> ${room.roomName || '-'}<br>
        <strong>Agendado por:</strong> ${room.bookedBy || '-'}
      </div>
    </div>
    ${room.obs ? `<div style="margin-top:8px"><strong>Observações:</strong><div>${(room.obs||'').replace(/\n/g,'<br>')}</div></div>` : ''}
    <div style="margin-top:12px;text-align:right">
      <button onclick="editRoom('${room.id}'); modal.classList.remove('open');">Editar</button>
      <button onclick="deleteRoom('${room.id}'); modal.classList.remove('open');">Excluir</button>
    </div>
  `;
  modal.classList.add('open');
}

// Função para abrir modal de entrega
function openDeliveryModal(deliveryId){
  const deliveries = loadDeliveries();
  const delivery = deliveries.find(d => d.id === deliveryId);
  if(!delivery) return;
  
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modalBody');
  const modalTitle = document.getElementById('modalTitle');
  
  modalTitle.textContent = 'Entrega — ' + (delivery.deliveryFrom || 'Entrega');
  const date = new Date(delivery.datetime);
  modalBody.innerHTML = `
    <div class="row">
      <div class="col">
        <strong>Data/Hora:</strong> ${date.toLocaleString('pt-BR')}<br>
        <strong>De onde é a entrega:</strong> ${delivery.deliveryFrom || '-'}<br>
        <strong>Quem recebeu:</strong> ${delivery.receivedBy || '-'}
      </div>
    </div>
    ${delivery.obs ? `<div style="margin-top:8px"><strong>Observações:</strong><div>${(delivery.obs||'').replace(/\n/g,'<br>')}</div></div>` : ''}
    <div style="margin-top:12px;text-align:right">
      <button onclick="editDelivery('${delivery.id}'); modal.classList.remove('open');">Editar</button>
      <button onclick="deleteDelivery('${delivery.id}'); modal.classList.remove('open');">Excluir</button>
    </div>
  `;
  modal.classList.add('open');
}

// init
function initApp(){ 
  // Garantir que os elementos existem antes de usar
  const calendarEl = document.getElementById('calendar');
  const reportMonthEl = document.getElementById('reportMonth');
  
  if(calendarEl) {
    console.log('Calendário encontrado, renderizando...');
    // Renderizar calendário com todos os eventos
    renderCalendar();
    
    // Configurar navegação do calendário
    setupCalendarNavigation();
    
    // Configurar botão de adicionar evento
    setupAddEventButton();
    
    // Configurar botão de agendamento de sala
    setupAddRoomButton();
    
    // Configurar botão de registrar entrega
    setupAddDeliveryButton();
    
    // Renderizar lista de salas agendadas
    renderRoomList();
    
    // Renderizar lista de entregas
    renderDeliveryList();
    
    // calendar day click should show that day's list
    calendarEl.addEventListener('click', ()=>{ renderDayList(new Date()); });
  } else {
    console.error('Elemento #calendar não encontrado!');
  }
  
  // Configurar valores padrão dos relatórios
  const reportTypeEl = document.getElementById('reportType');
  if(reportTypeEl){
    // Configurar campos iniciais
    const diarioFields = document.getElementById('reportDiarioFields');
    const semanalFields = document.getElementById('reportSemanalFields');
    const mensalFields = document.getElementById('reportMensalFields');
    
    if(diarioFields) diarioFields.style.display = 'none';
    if(semanalFields) semanalFields.style.display = 'none';
    if(mensalFields) mensalFields.style.display = 'block';
    
    // Preencher valores padrão
    const today = new Date();
    const reportDate = document.getElementById('reportDate');
    const reportWeek = document.getElementById('reportWeek');
    const reportMonthEl = document.getElementById('reportMonth');
    
    if(reportDate) reportDate.value = today.toISOString().slice(0,10);
    if(reportWeek){
      const week = getWeekNumber(today);
      reportWeek.value = `${today.getFullYear()}-W${week.toString().padStart(2,'0')}`;
    }
    if(reportMonthEl) reportMonthEl.value = new Date().toISOString().slice(0,7);
  }
}

// ensure modal close on background click
modal.addEventListener('click', (ev)=>{ if(ev.target===modal) modal.classList.remove('open'); });

// Fechar modal de trocar senha ao clicar fora
const modalChangePassword = document.getElementById('modalChangePassword');
if(modalChangePassword){
  modalChangePassword.addEventListener('click', (ev)=>{
    if(ev.target === modalChangePassword){
      closeChangePassword();
    }
  });
}

// Verificar se há token de recuperação na URL
function checkRecoveryToken(){
  const urlParams = new URLSearchParams(window.location.search);
  const recoveryToken = urlParams.get('recovery');
  
  if(recoveryToken){
    const recoveryStorage = JSON.parse(localStorage.getItem('recovery_tokens') || '{}');
    const recoveryData = recoveryStorage[recoveryToken];
    
    if(recoveryData && recoveryData.expires > Date.now()){
      // Token válido - mostrar modal de redefinição de senha
      const newPassword = prompt('Digite sua nova senha:');
      if(newPassword && newPassword.length >= 4){
        const confirmPassword = prompt('Confirme sua nova senha:');
        if(newPassword === confirmPassword){
          if(updatePassword(recoveryData.username, newPassword)){
            alert('Senha alterada com sucesso! Você pode fazer login agora.');
            // Remover token usado
            delete recoveryStorage[recoveryToken];
            localStorage.setItem('recovery_tokens', JSON.stringify(recoveryStorage));
            // Limpar URL
            window.history.replaceState({}, document.title, window.location.pathname);
            // Preencher usuário no login
            document.getElementById('username').value = recoveryData.username;
          } else {
            alert('Erro ao alterar senha. Tente novamente.');
          }
        } else {
          alert('As senhas não coincidem.');
        }
      } else if(newPassword){
        alert('A senha deve ter pelo menos 4 caracteres.');
      }
    } else {
      alert('Link de recuperação inválido ou expirado. Solicite um novo link.');
      // Limpar URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }
}

// Verificar token de recuperação ao carregar a página
checkRecoveryToken();

// Funções de navegação do menu
function scrollToCalendar(){
  const calendar = document.querySelector('.card');
  if(calendar){
    calendar.scrollIntoView({behavior:'smooth', block:'start'});
  }
}

function scrollToAttendments(){
  const attendForm = document.getElementById('dateTime');
  if(attendForm){
    attendForm.scrollIntoView({behavior:'smooth', block:'center'});
  }
}

function scrollToRooms(){
  const roomForm = document.getElementById('roomDateTime');
  if(roomForm){
    roomForm.scrollIntoView({behavior:'smooth', block:'center'});
  }
}

function scrollToDeliveries(){
  const deliveryForm = document.getElementById('deliveryDateTime');
  if(deliveryForm){
    deliveryForm.scrollIntoView({behavior:'smooth', block:'center'});
  }
}

function scrollToReports(){
  const reportForm = document.getElementById('reportMonth');
  if(reportForm){
    reportForm.scrollIntoView({behavior:'smooth', block:'center'});
  }
}

// Função para imprimir apenas o calendário
function printCalendar(){
  // Criar uma nova janela para impressão
  const printWindow = window.open('', '_blank');
  const calendar = document.getElementById('calendar');
  const monthLabel = document.getElementById('monthLabel');
  
  if(!calendar || !monthLabel) {
    alert('Calendário não encontrado');
    return;
  }
  
  // Obter todos os eventos, salas e entregas do mês atual
  const start = startOfMonth(viewDate);
  const end = endOfMonth(viewDate);
  
  const events = loadEvents().filter(e => {
    const d = new Date(e.datetime);
    return d >= start && d <= end;
  });
  
  const rooms = loadRooms().filter(r => {
    const d = new Date(r.datetime);
    return d >= start && d <= end;
  });
  
  const deliveries = loadDeliveries().filter(d => {
    const date = new Date(d.datetime);
    return date >= start && date <= end;
  });
  
  // Criar HTML para impressão
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Agenda - ${monthLabel.textContent}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #6b0b3a; text-align: center; }
        .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; margin-top: 20px; }
        .day-cell { border: 1px solid #ddd; padding: 8px; min-height: 100px; background: #fff; }
        .day-number { font-weight: bold; color: #6b0b3a; margin-bottom: 4px; }
        .event { font-size: 11px; margin: 2px 0; padding: 2px 4px; border-radius: 3px; }
        .event-attend { background: #ffe6f2; }
        .event-room { background: #e6f2ff; }
        .event-delivery { background: #fff4e6; }
        .weekday { font-weight: bold; text-align: center; padding: 8px; background: #ffd9e8; }
        @media print {
          body { padding: 0; }
          .day-cell { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <h1>Agenda - ${monthLabel.textContent}</h1>
      <div class="calendar-grid">
  `;
  
  // Adicionar dias da semana
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  for(const day of weekdays){
    html += `<div class="weekday">${day}</div>`;
  }
  
  // Calcular primeiro dia do calendário
  const firstDay = new Date(start);
  firstDay.setDate(1 - firstDay.getDay());
  let cur = new Date(firstDay);
  
  // Adicionar células do calendário
  for(let i = 0; i < 42; i++){
    const dayEvents = events.filter(e => {
      const d = new Date(e.datetime);
      return d.getFullYear() === cur.getFullYear() && 
             d.getMonth() === cur.getMonth() && 
             d.getDate() === cur.getDate();
    });
    
    const dayRooms = rooms.filter(r => {
      const d = new Date(r.datetime);
      return d.getFullYear() === cur.getFullYear() && 
             d.getMonth() === cur.getMonth() && 
             d.getDate() === cur.getDate();
    });
    
    const dayDeliveries = deliveries.filter(d => {
      const date = new Date(d.datetime);
      return date.getFullYear() === cur.getFullYear() && 
             date.getMonth() === cur.getMonth() && 
             date.getDate() === cur.getDate();
    });
    
    const opacity = cur.getMonth() !== viewDate.getMonth() ? 'opacity: 0.5;' : '';
    
    html += `<div class="day-cell" style="${opacity}">`;
    html += `<div class="day-number">${cur.getDate()}</div>`;
    
    // Adicionar eventos
    for(const e of dayEvents){
      const time = new Date(e.datetime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      html += `<div class="event event-attend">${time} — ${e.assunto || 'Sem assunto'}</div>`;
    }
    
    // Adicionar salas
    for(const r of dayRooms){
      const time = new Date(r.datetime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      html += `<div class="event event-room">${time} — 🏢 ${r.roomName || 'Sala'}</div>`;
    }
    
    // Adicionar entregas
    for(const d of dayDeliveries){
      const time = new Date(d.datetime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      html += `<div class="event event-delivery">${time} — 📦 ${d.deliveryFrom || 'Entrega'}</div>`;
    }
    
    html += `</div>`;
    cur.setDate(cur.getDate() + 1);
  }
  
  html += `
      </div>
    </body>
    </html>
  `;
  
  printWindow.document.write(html);
  printWindow.document.close();
  
  // Aguardar um pouco antes de imprimir
  setTimeout(() => {
    printWindow.print();
  }, 250);
}

// ==================== DASHBOARD DE ESTATÍSTICAS ====================
function openDashboard(){
  const modal = document.getElementById('modalDashboard');
  if(!modal) return;
  
  const events = loadEvents();
  const rooms = loadRooms();
  const deliveries = loadDeliveries();
  
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayEnd = new Date(today);
  todayEnd.setHours(23,59,59,999);
  
  // Estatísticas do dia
  const todayEvents = events.filter(e => {
    const d = new Date(e.datetime);
    return d >= today && d <= todayEnd;
  });
  
  // Estatísticas por status
  const statusCount = {
    pendente: 0,
    em_andamento: 0,
    concluido: 0,
    cancelado: 0
  };
  
  events.forEach(e => {
    const status = e.status || 'pendente';
    if(statusCount[status] !== undefined){
      statusCount[status]++;
    }
  });
  
  // Estatísticas por núcleo
  const nucleoCount = {};
  events.forEach(e => {
    const nucleo = e.nucleo || 'Sem núcleo';
    nucleoCount[nucleo] = (nucleoCount[nucleo] || 0) + 1;
  });
  
  // Estatísticas de salas
  const roomCount = {};
  rooms.forEach(r => {
    const roomName = r.roomName || 'Sem nome';
    roomCount[roomName] = (roomCount[roomName] || 0) + 1;
  });
  
  // Criar HTML do dashboard
  let html = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px">
      <div style="background:linear-gradient(135deg,#ffe6f2,#ffd9e8);padding:16px;border-radius:8px;border:2px solid #ff9fcf">
        <div style="font-size:32px;font-weight:700;color:#6b0b3a">${events.length}</div>
        <div style="font-size:14px;color:#6b0b3a;margin-top:4px">Total de Atendimentos</div>
      </div>
      <div style="background:linear-gradient(135deg,#e6f2ff,#d9e8ff);padding:16px;border-radius:8px;border:2px solid #4d9fff">
        <div style="font-size:32px;font-weight:700;color:#003366">${rooms.length}</div>
        <div style="font-size:14px;color:#003366;margin-top:4px">Salas Agendadas</div>
      </div>
      <div style="background:linear-gradient(135deg,#fff4e6,#ffe6d9);padding:16px;border-radius:8px;border:2px solid #ffb366">
        <div style="font-size:32px;font-weight:700;color:#664400">${deliveries.length}</div>
        <div style="font-size:14px;color:#664400;margin-top:4px">Entregas Registradas</div>
      </div>
      <div style="background:linear-gradient(135deg,#e6ffe6,#d9ffd9);padding:16px;border-radius:8px;border:2px solid #90ee90">
        <div style="font-size:32px;font-weight:700;color:#006600">${todayEvents.length}</div>
        <div style="font-size:14px;color:#006600;margin-top:4px">Atendimentos Hoje</div>
      </div>
    </div>
    
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px">
      <div style="background:#fff;padding:16px;border-radius:8px;border:1px solid #fde6ef">
        <h4 style="margin:0 0 12px 0;color:#6b0b3a">Status de Atendimentos</h4>
        <div style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="background:#ffb366;color:#fff;padding:4px 8px;border-radius:4px;font-size:12px">Pendente</span>
            <strong style="color:#6b0b3a">${statusCount.pendente}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="background:#4d9fff;color:#fff;padding:4px 8px;border-radius:4px;font-size:12px">Em Andamento</span>
            <strong style="color:#6b0b3a">${statusCount.em_andamento}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="background:#90ee90;color:#fff;padding:4px 8px;border-radius:4px;font-size:12px">Concluído</span>
            <strong style="color:#6b0b3a">${statusCount.concluido}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="background:#ff6b9d;color:#fff;padding:4px 8px;border-radius:4px;font-size:12px">Cancelado</span>
            <strong style="color:#6b0b3a">${statusCount.cancelado}</strong>
          </div>
        </div>
      </div>
      
      <div style="background:#fff;padding:16px;border-radius:8px;border:1px solid #fde6ef">
        <h4 style="margin:0 0 12px 0;color:#6b0b3a">Top Núcleos</h4>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${Object.entries(nucleoCount).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([nucleo, count]) => `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:13px">${nucleo}</span>
              <strong style="color:#6b0b3a">${count}</strong>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
    
    <div style="background:#fff;padding:16px;border-radius:8px;border:1px solid #fde6ef">
      <h4 style="margin:0 0 12px 0;color:#6b0b3a">Top Salas Agendadas</h4>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${Object.keys(roomCount).length > 0 ? Object.entries(roomCount).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([room, count]) => `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:13px">🏢 ${room}</span>
            <strong style="color:#003366">${count}</strong>
          </div>
        `).join('') : '<em style="color:#666">Nenhuma sala agendada ainda</em>'}
      </div>
    </div>
  `;
  
  document.getElementById('dashboardContent').innerHTML = html;
  modal.classList.add('open');
}

// Função para exportar Dashboard para Word
function exportDashboardToWord(){
  const events = loadEvents();
  const rooms = loadRooms();
  const deliveries = loadDeliveries();
  
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayEnd = new Date(today);
  todayEnd.setHours(23,59,59,999);
  
  // Estatísticas do dia
  const todayEvents = events.filter(e => {
    const d = new Date(e.datetime);
    return d >= today && d <= todayEnd;
  });
  
  // Estatísticas por status
  const statusCount = {
    pendente: 0,
    em_andamento: 0,
    concluido: 0,
    cancelado: 0
  };
  
  events.forEach(e => {
    const status = e.status || 'pendente';
    if(statusCount[status] !== undefined){
      statusCount[status]++;
    }
  });
  
  // Estatísticas por núcleo
  const nucleoCount = {};
  events.forEach(e => {
    const nucleo = e.nucleo || 'Sem núcleo';
    nucleoCount[nucleo] = (nucleoCount[nucleo] || 0) + 1;
  });
  
  // Estatísticas de salas
  const roomCount = {};
  rooms.forEach(r => {
    const roomName = r.roomName || 'Sem nome';
    roomCount[roomName] = (roomCount[roomName] || 0) + 1;
  });
  
  // Estatísticas de entregas
  const deliveryCount = {};
  deliveries.forEach(d => {
    const from = d.deliveryFrom || 'Sem origem';
    deliveryCount[from] = (deliveryCount[from] || 0) + 1;
  });
  
  // Criar HTML para Word
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Dashboard de Estatísticas - ${new Date().toLocaleDateString('pt-BR')}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        h1 { color: #6b0b3a; border-bottom: 3px solid #ff9fcf; padding-bottom: 10px; }
        h2 { color: #6b0b3a; margin-top: 30px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
        .stat-card { padding: 15px; border: 2px solid #ddd; border-radius: 8px; text-align: center; }
        .stat-number { font-size: 32px; font-weight: bold; margin: 10px 0; }
        .stat-label { font-size: 14px; color: #666; }
        .status-list { margin: 15px 0; }
        .status-item { display: flex; justify-content: space-between; padding: 8px; border-bottom: 1px solid #eee; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background-color: #ffd9e8; color: #6b0b3a; font-weight: bold; }
        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
        @media print {
          body { padding: 10px; }
          .stat-card { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <h1>📊 Dashboard de Estatísticas</h1>
      <p><strong>Data do Relatório:</strong> ${new Date().toLocaleDateString('pt-BR', {day: '2-digit', month: 'long', year: 'numeric'})}</p>
      
      <h2>Visão Geral</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-number" style="color: #6b0b3a">${events.length}</div>
          <div class="stat-label">Total de Atendimentos</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" style="color: #003366">${rooms.length}</div>
          <div class="stat-label">Salas Agendadas</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" style="color: #664400">${deliveries.length}</div>
          <div class="stat-label">Entregas Registradas</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" style="color: #006600">${todayEvents.length}</div>
          <div class="stat-label">Atendimentos Hoje</div>
        </div>
      </div>
      
      <h2>Status de Atendimentos</h2>
      <div class="status-list">
        <div class="status-item">
          <span><strong>Pendente:</strong></span>
          <span>${statusCount.pendente}</span>
        </div>
        <div class="status-item">
          <span><strong>Em Andamento:</strong></span>
          <span>${statusCount.em_andamento}</span>
        </div>
        <div class="status-item">
          <span><strong>Concluído:</strong></span>
          <span>${statusCount.concluido}</span>
        </div>
        <div class="status-item">
          <span><strong>Cancelado:</strong></span>
          <span>${statusCount.cancelado}</span>
        </div>
      </div>
      
      <h2>Top Núcleos</h2>
      <table>
        <thead>
          <tr>
            <th>Núcleo</th>
            <th>Quantidade de Atendimentos</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(nucleoCount).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([nucleo, count]) => `
            <tr>
              <td>${nucleo}</td>
              <td>${count}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      ${Object.keys(roomCount).length > 0 ? `
        <h2>Top Salas Agendadas</h2>
        <table>
          <thead>
            <tr>
              <th>Sala</th>
              <th>Quantidade de Agendamentos</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(roomCount).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([room, count]) => `
              <tr>
                <td>${room}</td>
                <td>${count}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
      
      ${Object.keys(deliveryCount).length > 0 ? `
        <h2>Top Origens de Entrega</h2>
        <table>
          <thead>
            <tr>
              <th>Origem</th>
              <th>Quantidade de Entregas</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(deliveryCount).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([from, count]) => `
              <tr>
                <td>${from}</td>
                <td>${count}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
      
      <div class="footer">
        <p>Gerado em ${new Date().toLocaleString('pt-BR')}</p>
        <p>© 2025 Agenda Online - Sistema de Gerenciamento de Atendimentos</p>
      </div>
    </body>
    </html>
  `;
  
  // Criar arquivo Word
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Dashboard_Estatisticas_${new Date().toISOString().slice(0,10)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==================== BUSCA E FILTROS AVANÇADOS ====================
function openSearch(){
  const modal = document.getElementById('modalSearch');
  if(!modal) return;
  
  // Limpar campos
  document.getElementById('searchInput').value = '';
  document.getElementById('filterType').value = '';
  document.getElementById('filterStatus').value = '';
  document.getElementById('filterDateStart').value = '';
  document.getElementById('filterDateEnd').value = '';
  document.getElementById('filterNucleo').value = '';
  document.getElementById('searchResults').innerHTML = '<em>Digite ou selecione filtros para buscar</em>';
  
  modal.classList.add('open');
}

function applySearch(){
  const searchText = document.getElementById('searchInput').value.toLowerCase().trim();
  const filterType = document.getElementById('filterType').value;
  const filterStatus = document.getElementById('filterStatus').value;
  const filterDateStart = document.getElementById('filterDateStart').value;
  const filterDateEnd = document.getElementById('filterDateEnd').value;
  const filterNucleo = document.getElementById('filterNucleo').value.toLowerCase().trim();
  
  let results = [];
  
  // Buscar atendimentos
  if(!filterType || filterType === 'event'){
    const events = loadEvents();
    events.forEach(e => {
      const matchText = !searchText || 
        (e.assunto && e.assunto.toLowerCase().includes(searchText)) ||
        (e.ticket && e.ticket.toLowerCase().includes(searchText)) ||
        (e.nucleo && e.nucleo.toLowerCase().includes(searchText)) ||
        (e.obs && e.obs.toLowerCase().includes(searchText));
      
      const matchStatus = !filterStatus || (e.status || 'pendente') === filterStatus;
      const matchNucleo = !filterNucleo || (e.nucleo && e.nucleo.toLowerCase().includes(filterNucleo));
      
      const date = new Date(e.datetime);
      const matchDateStart = !filterDateStart || date >= new Date(filterDateStart);
      const matchDateEnd = !filterDateEnd || date <= new Date(filterDateEnd + 'T23:59:59');
      
      if(matchText && matchStatus && matchNucleo && matchDateStart && matchDateEnd){
        results.push({...e, type:'event', displayType:'Atendimento'});
      }
    });
  }
  
  // Buscar salas
  if(!filterType || filterType === 'room'){
    const rooms = loadRooms();
    rooms.forEach(r => {
      const matchText = !searchText || 
        (r.roomName && r.roomName.toLowerCase().includes(searchText)) ||
        (r.bookedBy && r.bookedBy.toLowerCase().includes(searchText)) ||
        (r.obs && r.obs.toLowerCase().includes(searchText));
      
      const date = new Date(r.datetime);
      const matchDateStart = !filterDateStart || date >= new Date(filterDateStart);
      const matchDateEnd = !filterDateEnd || date <= new Date(filterDateEnd + 'T23:59:59');
      
      if(matchText && matchDateStart && matchDateEnd){
        results.push({...r, type:'room', displayType:'Sala Agendada'});
      }
    });
  }
  
  // Buscar entregas
  if(!filterType || filterType === 'delivery'){
    const deliveries = loadDeliveries();
    deliveries.forEach(d => {
      const matchText = !searchText || 
        (d.deliveryFrom && d.deliveryFrom.toLowerCase().includes(searchText)) ||
        (d.receivedBy && d.receivedBy.toLowerCase().includes(searchText)) ||
        (d.obs && d.obs.toLowerCase().includes(searchText));
      
      const date = new Date(d.datetime);
      const matchDateStart = !filterDateStart || date >= new Date(filterDateStart);
      const matchDateEnd = !filterDateEnd || date <= new Date(filterDateEnd + 'T23:59:59');
      
      if(matchText && matchDateStart && matchDateEnd){
        results.push({...d, type:'delivery', displayType:'Entrega'});
      }
    });
  }
  
  // Ordenar por data
  results.sort((a,b) => new Date(b.datetime) - new Date(a.datetime));
  
  // Exibir resultados
  const resultsDiv = document.getElementById('searchResults');
  if(results.length === 0){
    resultsDiv.innerHTML = '<em>Nenhum resultado encontrado</em>';
    return;
  }
  
  let html = '<div style="display:flex;flex-direction:column;gap:8px">';
  results.forEach(item => {
    const date = new Date(item.datetime);
    const statusLabels = {
      'pendente': 'Pendente',
      'em_andamento': 'Em Andamento',
      'concluido': 'Concluído',
      'cancelado': 'Cancelado'
    };
    const statusColors = {
      'pendente': '#ffb366',
      'em_andamento': '#4d9fff',
      'concluido': '#90ee90',
      'cancelado': '#ff6b9d'
    };
    
    html += `<div style="border:1px solid #fde6ef;padding:12px;border-radius:6px;cursor:pointer;transition:all 0.2s" onmouseover="this.style.background='#fffaf8'" onmouseout="this.style.background=''" onclick="openSearchItem('${item.type}','${item.id}')">`;
    html += `<div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:4px">`;
    html += `<div><strong style="color:#6b0b3a">${item.displayType}</strong>`;
    if(item.type === 'event' && item.status){
      html += ` <span style="background:${statusColors[item.status]};color:#fff;padding:2px 6px;border-radius:3px;font-size:11px;margin-left:8px">${statusLabels[item.status]}</span>`;
    }
    html += `</div>`;
    html += `<span style="font-size:12px;color:#666">${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>`;
    html += `</div>`;
    
    if(item.type === 'event'){
      html += `<div style="font-size:13px;margin-top:4px"><strong>${item.assunto || 'Sem assunto'}</strong></div>`;
      html += `<div style="font-size:12px;color:#666;margin-top:2px">Ticket: ${item.ticket || '-'} | Núcleo: ${item.nucleo || '-'}</div>`;
    } else if(item.type === 'room'){
      html += `<div style="font-size:13px;margin-top:4px"><strong>🏢 ${item.roomName || 'Sala'}</strong></div>`;
      html += `<div style="font-size:12px;color:#666;margin-top:2px">Agendado por: ${item.bookedBy || '-'}</div>`;
    } else if(item.type === 'delivery'){
      html += `<div style="font-size:13px;margin-top:4px"><strong>📦 ${item.deliveryFrom || 'Entrega'}</strong></div>`;
      html += `<div style="font-size:12px;color:#666;margin-top:2px">Recebido por: ${item.receivedBy || '-'}</div>`;
    }
    html += `</div>`;
  });
  html += '</div>';
  
  resultsDiv.innerHTML = html;
}

function clearSearch(){
  document.getElementById('searchInput').value = '';
  document.getElementById('filterType').value = '';
  document.getElementById('filterStatus').value = '';
  document.getElementById('filterDateStart').value = '';
  document.getElementById('filterDateEnd').value = '';
  document.getElementById('filterNucleo').value = '';
  document.getElementById('searchResults').innerHTML = '<em>Digite ou selecione filtros para buscar</em>';
}

function openSearchItem(type, id){
  const modal = document.getElementById('modalSearch');
  if(modal) modal.classList.remove('open');
  
  if(type === 'event'){
    openModal(id);
  } else if(type === 'room'){
    openRoomModal(id);
  } else if(type === 'delivery'){
    openDeliveryModal(id);
  }
}

// Busca em tempo real quando o usuário digita
setTimeout(() => {
  const searchInput = document.getElementById('searchInput');
  if(searchInput){
    searchInput.addEventListener('input', () => {
      if(searchInput.value.length > 2){
        applySearch();
      }
    });
  }
}, 1000);

// ==================== NOTIFICAÇÕES E LEMBRETES ====================
const NOTIFICATIONS_STORAGE = 'agenda_notifications_v1';

function loadNotifications(){
  try{
    return JSON.parse(localStorage.getItem(NOTIFICATIONS_STORAGE) || '[]');
  }catch(e){
    return [];
  }
}

function saveNotifications(notifications){
  localStorage.setItem(NOTIFICATIONS_STORAGE, JSON.stringify(notifications));
}

function checkNotifications(){
  if(!currentLoggedUser) return;
  
  let notifications = loadNotifications();
  const now = new Date();
  
  // Limpar notificações antigas (mais de 7 dias)
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  let filteredNotifications = notifications.filter(n => new Date(n.date) > sevenDaysAgo);
  
  // Verificar eventos próximos (15 minutos antes)
  const events = loadEvents();
  const rooms = loadRooms();
  
  const fifteenMinutesFromNow = new Date(now.getTime() + 15 * 60 * 1000);
  
  // Verificar atendimentos próximos
  events.forEach(e => {
    const eventDate = new Date(e.datetime);
    if(eventDate > now && eventDate <= fifteenMinutesFromNow){
      const notificationId = 'event_' + e.id;
      const exists = filteredNotifications.find(n => n.id === notificationId);
      if(!exists){
        filteredNotifications.push({
          id: notificationId,
          type: 'event',
          itemId: e.id,
          title: 'Atendimento próximo',
          message: `${e.assunto || 'Atendimento'} em ${eventDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`,
          date: now.toISOString(),
          read: false
        });
      }
    }
  });
  
  // Verificar salas agendadas próximas
  rooms.forEach(r => {
    const roomDate = new Date(r.datetime);
    if(roomDate > now && roomDate <= fifteenMinutesFromNow){
      const notificationId = 'room_' + r.id;
      const exists = filteredNotifications.find(n => n.id === notificationId);
      if(!exists){
        filteredNotifications.push({
          id: notificationId,
          type: 'room',
          itemId: r.id,
          title: 'Sala agendada próxima',
          message: `Sala ${r.roomName || 'Sala'} em ${roomDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`,
          date: now.toISOString(),
          read: false
        });
      }
    }
  });
  
  // Verificar atendimentos atrasados (pendentes ou em andamento que já passaram)
  events.forEach(e => {
    const eventDate = new Date(e.datetime);
    const status = e.status || 'pendente';
    if((status === 'pendente' || status === 'em_andamento') && eventDate < now){
      const notificationId = 'overdue_' + e.id;
      const exists = filteredNotifications.find(n => n.id === notificationId);
      if(!exists){
        filteredNotifications.push({
          id: notificationId,
          type: 'overdue',
          itemId: e.id,
          title: '⚠️ Atendimento atrasado',
          message: `${e.assunto || 'Atendimento'} estava marcado para ${eventDate.toLocaleString('pt-BR')}`,
          date: now.toISOString(),
          read: false
        });
      }
    }
  });
  
  saveNotifications(filteredNotifications);
  renderNotifications();
  updateNotificationBadge();
}

function renderNotifications(){
  const notifications = loadNotifications();
  const list = document.getElementById('notificationsList');
  
  if(!list) return;
  
  if(notifications.length === 0){
    list.innerHTML = '<em style="color:#666;display:block;text-align:center;padding:20px">Nenhuma notificação</em>';
    return;
  }
  
  // Ordenar por data (mais recentes primeiro)
  const sortedNotifications = [...notifications].sort((a,b) => new Date(b.date) - new Date(a.date));
  
  let html = '';
  sortedNotifications.forEach(notif => {
    const date = new Date(notif.date);
    const bgColor = notif.read ? '#fff' : '#fffaf8';
    const borderColor = notif.read ? '#fde6ef' : '#ff9fcf';
    
    html += `
      <div style="border:1px solid ${borderColor};background:${bgColor};padding:12px;border-radius:6px;margin-bottom:8px;cursor:pointer;transition:all 0.2s" 
           onmouseover="this.style.background='#ffe6f2'" 
           onmouseout="this.style.background='${bgColor}'"
           onclick="openNotificationItem('${notif.type}','${notif.itemId}','${notif.id}')">
        <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:4px">
          <strong style="color:#6b0b3a;font-size:14px">${notif.title}</strong>
          ${!notif.read ? '<span style="background:#ff6b9d;color:#fff;width:8px;height:8px;border-radius:50%;display:inline-block"></span>' : ''}
        </div>
        <div style="font-size:13px;color:#666;margin-top:4px">${notif.message}</div>
        <div style="font-size:11px;color:#999;margin-top:4px">${date.toLocaleString('pt-BR')}</div>
      </div>
    `;
  });
  
  list.innerHTML = html;
}

function openNotificationItem(type, itemId, notificationId){
  // Marcar como lida
  const notifications = loadNotifications();
  const notif = notifications.find(n => n.id === notificationId);
  if(notif){
    notif.read = true;
    saveNotifications(notifications);
    renderNotifications();
    updateNotificationBadge();
  }
  
  // Fechar modal de notificações
  const modal = document.getElementById('modalNotifications');
  if(modal) modal.classList.remove('open');
  
  // Abrir item correspondente
  if(type === 'event' || type === 'overdue'){
    openModal(itemId);
  } else if(type === 'room'){
    openRoomModal(itemId);
  }
}

function openNotifications(){
  const modal = document.getElementById('modalNotifications');
  if(!modal) return;
  
  checkNotifications(); // Verificar novas notificações
  renderNotifications();
  modal.classList.add('open');
}

function clearAllNotifications(){
  if(confirm('Limpar todas as notificações?')){
    saveNotifications([]);
    renderNotifications();
    updateNotificationBadge();
  }
}

function updateNotificationBadge(){
  const notifications = loadNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;
  
  // Adicionar badge no botão de notificações se houver não lidas
  const menuItems = document.querySelectorAll('.main-menu-item');
  menuItems.forEach(item => {
    if(item.textContent.includes('🔔 Notificações')){
      if(unreadCount > 0){
        if(!item.querySelector('.notification-badge')){
          const badge = document.createElement('span');
          badge.className = 'notification-badge';
          badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
          badge.style.cssText = 'background:#ff6b9d;color:#fff;border-radius:50%;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;margin-left:8px';
          item.appendChild(badge);
        } else {
          item.querySelector('.notification-badge').textContent = unreadCount > 9 ? '9+' : unreadCount;
        }
      } else {
        const badge = item.querySelector('.notification-badge');
        if(badge) badge.remove();
      }
    }
  });
}

// Verificar notificações periodicamente (a cada minuto)
setInterval(() => {
  if(currentLoggedUser){
    checkNotifications();
  }
}, 60000);

// Verificar notificações ao carregar a página
setTimeout(() => {
  if(currentLoggedUser){
    checkNotifications();
  }
}, 2000);

// restore styling color theme easily changeable
document.documentElement.style.setProperty('--primary','#ff9fcf');

