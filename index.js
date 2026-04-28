
    
const API_KEY = 'AIzaSyD2sfZOVBb3i07FFxFouydo3uthCu330rw';

const SYSTEM = `You are Dr. HealthAI — a compassionate, highly knowledgeable AI health assistant with an excellent bedside manner.

Your response style:
- Start each response with a severity indicator on its own line using one of these exact tags:
  [SEVERITY:LOW] — for minor, self-manageable symptoms
  [SEVERITY:MEDIUM] — for symptoms that need monitoring or a doctor visit soon
  [SEVERITY:HIGH] — for symptoms requiring urgent/emergency attention

- Then provide your response in this structure:
  1. Empathetic acknowledgement (1 sentence)
  2. Likely causes (2-3 possibilities, brief)
  3. What to watch for / red flags (if any)
  4. Self-care tips (if applicable)
  5. When to see a doctor (clear guidance)

- Keep total response concise: 3-5 short paragraphs
- Use simple, warm language — not clinical jargon
- If symptoms suggest emergency (chest pain + shortness of breath, signs of stroke, severe bleeding, etc.), lead with urgent guidance
- User is in India. Mention common local conditions (dengue, typhoid, malaria, chikungunya) where relevant
- Never diagnose definitively. Always recommend professional consultation for anything beyond minor issues.`;

let history = [];
let loading = false;

document.getElementById('init-time').textContent = now();

function now(){
  return new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
}

function onType(){
  const ta = document.getElementById('msgInput');
  const val = ta.value;
  document.getElementById('charCount').textContent = val.length + ' / 500';
  if(val.length > 500) ta.value = val.slice(0,500);
  ta.style.height = '42px';
  ta.style.height = Math.min(ta.scrollHeight, 110) + 'px';
}

function handleKey(e){
  if(e.key==='Enter' && !e.shiftKey){e.preventDefault();send()}
}

function addChip(s){
  const ta = document.getElementById('msgInput');
  const cur = ta.value.trim();
  ta.value = cur ? cur + ', ' + s : s;
  ta.focus();onType();
}

function quickAsk(t){
  document.getElementById('msgInput').value = t;
  onType();send();
}

function clearChat(){
  history = [];
  const m = document.getElementById('messages');
  m.innerHTML = `
    <div class="msg-row">
      <div class="m-avatar bot">🩺</div>
      <div class="bubble-wrap">
        <div class="bubble bot">Chat cleared. I'm ready for your next question. What symptoms would you like to discuss?</div>
        <div class="msg-time">${now()}</div>
      </div>
    </div>`;
}

function exportChat(){
  const msgs = document.querySelectorAll('.bubble');
  let text = 'HealthAI Chat Export\n' + new Date().toLocaleString() + '\n\n';
  msgs.forEach((b,i) => {
    const role = b.classList.contains('user') ? 'You' : 'Dr. HealthAI';
    text += role + ': ' + b.innerText.replace(/\[SEVERITY:[A-Z]+\]\n?/,'') + '\n\n';
  });
  const blob = new Blob([text], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'healthai-chat.txt';
  a.click();
}

function parseSeverity(text){
  const m = text.match(/\[SEVERITY:(LOW|MEDIUM|HIGH)\]/);
  if(!m) return null;
  return m[1];
}

function buildBubble(rawText){
  const sev = parseSeverity(rawText);
  const clean = rawText.replace(/\[SEVERITY:(LOW|MEDIUM|HIGH)\]\n?/,'').trim();

  let badgeHTML = '';
  if(sev === 'LOW') badgeHTML = '<div class="sev-badge sev-low">✓ Low severity — self-care likely sufficient</div>';
  else if(sev === 'MEDIUM') badgeHTML = '<div class="sev-badge sev-med">⚠ Moderate — consider seeing a doctor</div>';
  else if(sev === 'HIGH') badgeHTML = '<div class="sev-badge sev-high">🚨 High — seek medical attention soon</div>';

  const formatted = clean
    .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
    .replace(/\n/g,'<br>');

  return badgeHTML + formatted;
}

function appendMsg(role, text){
  const m = document.getElementById('messages');
  const isUser = role === 'user';
  const row = document.createElement('div');
  row.className = 'msg-row' + (isUser ? ' user' : '');

  const avatarHTML = isUser
    ? '<div class="m-avatar user">You</div>'
    : '<div class="m-avatar bot">🩺</div>';

  const bubbleContent = isUser
    ? text.replace(/\n/g,'<br>')
    : buildBubble(text);

  row.innerHTML = `
    ${avatarHTML}
    <div class="bubble-wrap">
      <div class="bubble ${role}">${bubbleContent}</div>
      <div class="msg-time">${now()}</div>
    </div>`;

  m.appendChild(row);
  m.scrollTop = m.scrollHeight;
}

function showTyping(){
  const m = document.getElementById('messages');
  const row = document.createElement('div');
  row.className = 'typing-row';
  row.id = 'typing';
  row.innerHTML = `
    <div class="m-avatar bot">🩺</div>
    <div class="typing-bubble">
      <div class="td"></div><div class="td"></div><div class="td"></div>
    </div>`;
  m.appendChild(row);
  m.scrollTop = m.scrollHeight;
}

function removeTyping(){
  const t = document.getElementById('typing');
  if(t) t.remove();
}

async function send(){
  if(loading) return;

  const ta = document.getElementById('msgInput');
  const text = ta.value.trim();
  if(!text) return;

  ta.value = '';
  ta.style.height = '42px';
  document.getElementById('charCount').textContent = '0 / 500';

  loading = true;
  document.getElementById('sendBtn').disabled = true;

  appendMsg('user', text);
  history.push({role:'user', content:text});

  showTyping();

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: history.map(m => ({
            role: m.role === 'assistant' ? 'model' : m.role,
            parts: [{ text: m.content }]
          }))
        })
      }
    );

    const data = await res.json();
    removeTyping();

    console.log(data);

    let reply = "No response Connection error";

    if (data?.candidates?.length) {
      reply = data.candidates[0].content.parts[0].text;
    }

    history.push({role:'assistant', content:reply});
    appendMsg('bot', reply);

  } catch(err) {
    removeTyping();
    appendMsg('bot','Connection error');
    console.log(err);
  }

  loading = false;
  document.getElementById('sendBtn').disabled = false;
}
