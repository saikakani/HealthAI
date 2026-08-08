// ============================================================
// DR. HEALTHAI
// Frontend-only Health Chatbot
// No API / No Gemini / No Backend
// ============================================================


// ============================================================
// CHAT DATA
// ============================================================

let history = [];
let loading = false;


// ============================================================
// INITIAL TIME
// ============================================================

document.getElementById('init-time').textContent = now();


// ============================================================
// CURRENT TIME
// ============================================================

function now() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}


// ============================================================
// SYMPTOM DATABASE
// ============================================================

const symptoms = {

  fever: {
    keywords: [
      'fever',
      'temperature',
      'high temperature',
      'hot',
      'body temperature'
    ],

    severity: 'MEDIUM',

    response:
      'Fever can happen because of infections or other causes. Rest, drink plenty of fluids, and monitor your temperature.'
  },


  headache: {
    keywords: [
      'headache',
      'head pain',
      'head hurts',
      'migraine',
      'pain in head'
    ],

    severity: 'LOW',

    response:
      'Headaches can have several causes. Try resting, drinking enough water, and getting adequate sleep.'
  },


  cough: {
    keywords: [
      'cough',
      'coughing',
      'dry cough',
      'wet cough'
    ],

    severity: 'LOW',

    response:
      'A cough can occur with infections, allergies, or irritation. Stay hydrated and monitor whether it gets worse.'
  },


  sore_throat: {
    keywords: [
      'sore throat',
      'throat pain',
      'painful throat',
      'throat hurts'
    ],

    severity: 'LOW',

    response:
      'A sore throat can be caused by infections or irritation. Drink warm fluids and stay hydrated.'
  },


  nausea: {
    keywords: [
      'nausea',
      'nauseous',
      'feeling sick',
      'sick stomach'
    ],

    severity: 'LOW',

    response:
      'Nausea can have several causes. Try taking small amounts of fluids and light food if tolerated.'
  },


  vomiting: {
    keywords: [
      'vomiting',
      'vomit',
      'throwing up',
      'threw up'
    ],

    severity: 'MEDIUM',

    response:
      'Vomiting can cause dehydration. Take small sips of water or oral fluids if you can keep them down.'
  },


  dizziness: {
    keywords: [
      'dizzy',
      'dizziness',
      'lightheaded',
      'light headed',
      'feeling dizzy'
    ],

    severity: 'MEDIUM',

    response:
      'Dizziness can have several causes. Sit or lie down and avoid driving until you feel better.'
  },


  fatigue: {
    keywords: [
      'tired',
      'fatigue',
      'weakness',
      'weak',
      'exhausted',
      'no energy',
      'low energy'
    ],

    severity: 'LOW',

    response:
      'Fatigue can be related to poor sleep, illness, stress, dehydration, or other causes. Rest and stay hydrated.'
  },


  stomach_pain: {
    keywords: [
      'stomach pain',
      'stomach ache',
      'abdominal pain',
      'belly pain',
      'stomach hurts'
    ],

    severity: 'MEDIUM',

    response:
      'Stomach pain can have many causes. Eat light foods, stay hydrated, and monitor whether the pain improves or worsens.'
  },


  diarrhea: {
    keywords: [
      'diarrhea',
      'loose motion',
      'loose motions',
      'watery stool',
      'loose stool'
    ],

    severity: 'MEDIUM',

    response:
      'Diarrhea can cause dehydration. Drink plenty of fluids and consider oral rehydration fluids if appropriate.'
  },


  cold: {
    keywords: [
      'cold',
      'common cold',
      'runny nose',
      'blocked nose',
      'stuffy nose'
    ],

    severity: 'LOW',

    response:
      'Cold symptoms are often mild and may improve with rest, fluids, and adequate sleep.'
  },


  body_pain: {
    keywords: [
      'body pain',
      'body ache',
      'body aches',
      'muscle pain',
      'muscle ache'
    ],

    severity: 'LOW',

    response:
      'Body aches can occur with infections, physical activity, or other causes. Rest and stay hydrated.'
  },


  rash: {
    keywords: [
      'rash',
      'skin rash',
      'red spots',
      'itchy skin',
      'skin irritation'
    ],

    severity: 'LOW',

    response:
      'A rash can have many causes. Monitor it and seek medical advice if it spreads, becomes painful, or gets worse.'
  },


  eye_pain: {
    keywords: [
      'eye pain',
      'pain in eye',
      'eyes hurt',
      'eye hurts'
    ],

    severity: 'MEDIUM',

    response:
      'Eye pain can have different causes. Avoid rubbing the eye and seek medical advice if the pain is severe or vision changes.'
  },


  back_pain: {
    keywords: [
      'back pain',
      'backache',
      'lower back pain',
      'back hurts'
    ],

    severity: 'LOW',

    response:
      'Back pain can have many causes. Gentle movement, rest, and avoiding activities that worsen the pain may help.'
  },


  // ==========================================================
  // HIGH-SEVERITY / EMERGENCY SYMPTOMS
  // ==========================================================

  chest_pain: {
    keywords: [
      'chest pain',
      'chest pressure',
      'pressure in chest',
      'pain in chest',
      'chest hurts'
    ],

    severity: 'HIGH',

    emergency: true,

    response:
      'Chest pain can sometimes be an emergency and should be medically evaluated promptly.'
  },


  breathing_problem: {
    keywords: [
      'difficulty breathing',
      'breathing difficulty',
      'shortness of breath',
      'cannot breathe',
      'cant breathe',
      'can not breathe',
      'breathless',
      'trouble breathing'
    ],

    severity: 'HIGH',

    emergency: true,

    response:
      'Difficulty breathing can be an emergency. Please seek urgent medical attention.'
  },


  severe_bleeding: {
    keywords: [
      'heavy bleeding',
      'severe bleeding',
      'blood loss',
      'bleeding heavily'
    ],

    severity: 'HIGH',

    emergency: true,

    response:
      'Severe bleeding can be an emergency. Seek urgent medical attention.'
  },


  fainting: {
    keywords: [
      'fainted',
      'fainting',
      'passed out',
      'unconscious'
    ],

    severity: 'HIGH',

    emergency: true,

    response:
      'Loss of consciousness can require urgent medical evaluation.'
  },


  seizure: {
    keywords: [
      'seizure',
      'convulsion',
      'fits',
      'having a fit'
    ],

    severity: 'HIGH',

    emergency: true,

    response:
      'A seizure can require urgent medical attention, especially if it is prolonged, repeated, or the person does not recover normally.'
  }

};


// ============================================================
// TYPING / INPUT HANDLER
// ============================================================

function onType() {

  const ta = document.getElementById('msgInput');

  if (!ta) return;

  let val = ta.value;

  if (val.length > 500) {
    ta.value = val.slice(0, 500);
    val = ta.value;
  }

  const counter = document.getElementById('charCount');

  if (counter) {
    counter.textContent = val.length + ' / 500';
  }

  ta.style.height = '42px';

  ta.style.height =
    Math.min(ta.scrollHeight, 110) + 'px';
}


// ============================================================
// ENTER KEY
// ============================================================

function handleKey(e) {

  if (e.key === 'Enter' && !e.shiftKey) {

    e.preventDefault();

    send();
  }
}


// ============================================================
// QUICK SYMPTOM CHIP
// ============================================================

function addChip(s) {

  const ta = document.getElementById('msgInput');

  if (!ta) return;

  const cur = ta.value.trim();

  ta.value = cur
    ? cur + ', ' + s
    : s;

  ta.focus();

  onType();
}


// ============================================================
// QUICK QUESTIONS
// ============================================================

function quickAsk(t) {

  const ta = document.getElementById('msgInput');

  if (!ta) return;

  ta.value = t;

  onType();

  send();
}


// ============================================================
// CLEAR CHAT
// ============================================================

function clearChat() {

  history = [];

  const m = document.getElementById('messages');

  if (!m) return;

  m.innerHTML = `
    <div class="msg-row">

      <div class="m-avatar bot">
        🩺
      </div>

      <div class="bubble-wrap">

        <div class="bubble bot">
          Chat cleared. I'm ready for your next question.
          What symptoms would you like to discuss?
        </div>

        <div class="msg-time">
          ${now()}
        </div>

      </div>

    </div>
  `;
}


// ============================================================
// EXPORT CHAT
// ============================================================

function exportChat() {

  const msgs = document.querySelectorAll('.bubble');

  let text =
    'HealthAI Chat Export\n' +
    new Date().toLocaleString() +
    '\n\n';

  msgs.forEach((b) => {

    const role =
      b.classList.contains('user')
        ? 'You'
        : 'Dr. HealthAI';

    text +=
      role +
      ': ' +
      b.innerText
        .replace(/\[SEVERITY:[A-Z]+\]\n?/, '') +
      '\n\n';
  });


  const blob = new Blob(
    [text],
    {
      type: 'text/plain'
    }
  );


  const a = document.createElement('a');

  a.href =
    URL.createObjectURL(blob);

  a.download =
    'healthai-chat.txt';

  a.click();

  URL.revokeObjectURL(a.href);
}


// ============================================================
// SEVERITY PARSER
// ============================================================

function parseSeverity(text) {

  const m =
    text.match(
      /\[SEVERITY:(LOW|MEDIUM|HIGH)\]/
    );

  if (!m) return null;

  return m[1];
}


// ============================================================
// BOT BUBBLE FORMATTER
// ============================================================

function buildBubble(rawText) {

  const sev =
    parseSeverity(rawText);

  const clean =
    rawText
      .replace(
        /\[SEVERITY:(LOW|MEDIUM|HIGH)\]\n?/,
        ''
      )
      .trim();


  let badgeHTML = '';


  if (sev === 'LOW') {

    badgeHTML =
      '<div class="sev-badge sev-low">' +
      '✓ Low severity — self-care likely sufficient' +
      '</div>';
  }


  else if (sev === 'MEDIUM') {

    badgeHTML =
      '<div class="sev-badge sev-med">' +
      '⚠ Moderate — consider seeing a doctor' +
      '</div>';
  }


  else if (sev === 'HIGH') {

    badgeHTML =
      '<div class="sev-badge sev-high">' +
      '🚨 High — seek medical attention soon' +
      '</div>';
  }


  const formatted =
    clean
      .replace(
        /\*\*(.*?)\*\*/g,
        '<strong>$1</strong>'
      )
      .replace(
        /\n/g,
        '<br>'
      );


  return badgeHTML + formatted;
}


// ============================================================
// ADD MESSAGE
// ============================================================

function appendMsg(role, text) {

  const m =
    document.getElementById('messages');

  if (!m) return;

  const isUser =
    role === 'user';


  const row =
    document.createElement('div');

  row.className =
    'msg-row' +
    (isUser ? ' user' : '');


  const avatarHTML = isUser

    ? '<div class="m-avatar user">You</div>'

    : '<div class="m-avatar bot">🩺</div>';


  const bubbleContent = isUser

    ? escapeHTML(text).replace(
        /\n/g,
        '<br>'
      )

    : buildBubble(text);


  row.innerHTML = `
    ${avatarHTML}

    <div class="bubble-wrap">

      <div class="bubble ${role}">
        ${bubbleContent}
      </div>

      <div class="msg-time">
        ${now()}
      </div>

    </div>
  `;


  m.appendChild(row);

  m.scrollTop =
    m.scrollHeight;
}


// ============================================================
// ESCAPE HTML
// Prevents user messages from injecting HTML
// ============================================================

function escapeHTML(text) {

  const div =
    document.createElement('div');

  div.textContent = text;

  return div.innerHTML;
}


// ============================================================
// TYPING ANIMATION
// ============================================================

function showTyping() {

  const m =
    document.getElementById('messages');

  if (!m) return;


  const row =
    document.createElement('div');

  row.className =
    'typing-row';

  row.id =
    'typing';


  row.innerHTML = `

    <div class="m-avatar bot">
      🩺
    </div>

    <div class="typing-bubble">

      <div class="td"></div>

      <div class="td"></div>

      <div class="td"></div>

    </div>
  `;


  m.appendChild(row);

  m.scrollTop =
    m.scrollHeight;
}


// ============================================================
// REMOVE TYPING
// ============================================================

function removeTyping() {

  const t =
    document.getElementById('typing');

  if (t) {
    t.remove();
  }
}


// ============================================================
// CLEAN USER TEXT
// ============================================================

function cleanMessage(text) {

  return text
    .toLowerCase()
    .replace(/[^\w\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}


// ============================================================
// DETECT SYMPTOMS
// ============================================================

function detectSymptoms(message) {

  const text =
    cleanMessage(message);

  const detected = [];


  for (
    const [name, symptom]
    of Object.entries(symptoms)
  ) {

    for (
      const keyword
      of symptom.keywords
    ) {

      if (text.includes(keyword)) {

        detected.push({
          name: name,
          ...symptom
        });

        break;
      }
    }
  }


  return detected;
}


// ============================================================
// CALCULATE SEVERITY
// ============================================================

function calculateSeverity(detected) {

  if (!detected.length) {

    return {
      score: 0,
      level: 'LOW'
    };
  }


  // Emergency first

  const emergency =
    detected.some(
      symptom =>
        symptom.emergency === true
    );


  if (emergency) {

    return {
      score: 10,
      level: 'HIGH'
    };
  }


  let score = 0;


  detected.forEach(symptom => {

    if (symptom.severity === 'LOW') {
      score += 1;
    }

    else if (
      symptom.severity === 'MEDIUM'
    ) {
      score += 2;
    }

    else if (
      symptom.severity === 'HIGH'
    ) {
      score += 5;
    }

  });


  let level = 'LOW';


  if (score >= 5) {

    level = 'HIGH';

  }

  else if (score >= 3) {

    level = 'MEDIUM';

  }


  return {
    score: score,
    level: level
  };
}


// ============================================================
// GENERATE HEALTH RESPONSE
// ============================================================

function generateHealthResponse(message) {

  const detected =
    detectSymptoms(message);


  // ----------------------------------------------------------
  // NOTHING DETECTED
  // ----------------------------------------------------------

  if (!detected.length) {

    return {
      severity: 'LOW',

      text:
`[SEVERITY:LOW]

I couldn't identify a specific symptom from your message.

Please describe:
• What symptoms you are experiencing
• How long you have had them
• How severe they are
• Whether they are getting better or worse

For example:
"I have fever and headache since yesterday."

I can then provide general health guidance.

⚠️ This chatbot does not provide a medical diagnosis.`
    };
  }


  // ----------------------------------------------------------
  // CALCULATE
  // ----------------------------------------------------------

  const analysis =
    calculateSeverity(detected);


  // ----------------------------------------------------------
  // EMERGENCY
  // ----------------------------------------------------------

  const emergency =
    detected.filter(
      symptom =>
        symptom.emergency === true
    );


  if (emergency.length > 0) {

    let emergencyText =
`[SEVERITY:HIGH]

⚠️ Some symptoms you described may require urgent medical attention.

`;


    emergency.forEach(symptom => {

      emergencyText +=
        '• ' +
        symptom.response +
        '\n';

    });


    emergencyText +=
`
Please seek urgent professional medical care, especially if the symptoms are severe, sudden, or getting worse.

If you believe you are experiencing a life-threatening emergency, contact your local emergency medical service.

This chatbot is for general information only and is not a medical diagnosis.`;


    return {
      severity: 'HIGH',
      text: emergencyText
    };
  }


  // ----------------------------------------------------------
  // NORMAL RESPONSE
  // ----------------------------------------------------------

  let response =
    `[SEVERITY:${analysis.level}]\n\n`;


  // Acknowledgement

  response +=
    `I understand you're experiencing `;


  const symptomNames =
    detected.map(
      symptom =>
        symptom.name
          .replace(/_/g, ' ')
    );


  response +=
    symptomNames.join(', ') +
    '.\n\n';


  // General guidance

  response +=
    'Here is some general guidance:\n\n';


  detected
    .slice(0, 4)
    .forEach(symptom => {

      response +=
        '• ' +
        symptom.response +
        '\n';

    });


  // ----------------------------------------------------------
  // WHAT TO WATCH FOR
  // ----------------------------------------------------------

  response +=
    '\nWhat to watch for:\n';


  if (analysis.level === 'MEDIUM') {

    response +=
      '• Symptoms becoming significantly worse\n' +
      '• Persistent or worsening fever\n' +
      '• Severe weakness or dehydration\n' +
      '• New concerning symptoms\n';

  }

  else {

    response +=
      '• Symptoms becoming severe\n' +
      '• Symptoms continuing for a long time\n' +
      '• New or unusual symptoms\n';

  }


  // ----------------------------------------------------------
  // WHEN TO SEE DOCTOR
  // ----------------------------------------------------------

  response +=
    '\nWhen to see a doctor:\n';


  if (analysis.level === 'MEDIUM') {

    response +=
      'Consider speaking with a doctor if your symptoms persist, worsen, or concern you.';

  }

  else {

    response +=
      'If your symptoms do not improve or you are concerned, consult a healthcare professional.';

  }


  response +=
`
    
⚠️ This information is for general guidance only and is not a medical diagnosis.`;


  return {
    severity: analysis.level,
    text: response
  };
}


// ============================================================
// MAIN SEND FUNCTION
// ============================================================

async function send() {

  if (loading) return;


  const ta =
    document.getElementById('msgInput');


  if (!ta) {

    console.error(
      'msgInput element not found.'
    );

    return;
  }


  const text =
    ta.value.trim();


  if (!text) return;


  // ----------------------------------------------------------
  // CLEAR INPUT
  // ----------------------------------------------------------

  ta.value = '';

  ta.style.height =
    '42px';


  const counter =
    document.getElementById('charCount');


  if (counter) {

    counter.textContent =
      '0 / 500';
  }


  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  loading = true;


  const sendBtn =
    document.getElementById('sendBtn');


  if (sendBtn) {

    sendBtn.disabled =
      true;
  }


  // ----------------------------------------------------------
  // USER MESSAGE
  // ----------------------------------------------------------

  appendMsg(
    'user',
    text
  );


  history.push({
    role: 'user',
    content: text
  });


  // ----------------------------------------------------------
  // TYPING
  // ----------------------------------------------------------

  showTyping();


  // ----------------------------------------------------------
  // CREATE RESPONSE
  // ----------------------------------------------------------

  setTimeout(() => {

    try {

      removeTyping();


      const result =
        generateHealthResponse(text);


      const reply =
        result.text;


      // Save bot response

      history.push({
        role: 'assistant',
        content: reply
      });


      // Display bot response

      appendMsg(
        'bot',
        reply
      );


      // Console information

      console.log(
        'HealthAI Result:',
        result
      );


    }

    catch (error) {

      console.error(
        'HealthAI Error:',
        error
      );


      removeTyping();


      appendMsg(
        'bot',
`[SEVERITY:LOW]

Sorry, I couldn't process that message.

Please try describing your symptoms again.`
      );

    }


    // --------------------------------------------------------
    // FINISH
    // --------------------------------------------------------

    loading = false;


    if (sendBtn) {

      sendBtn.disabled =
        false;
    }


  }, 700);
}
