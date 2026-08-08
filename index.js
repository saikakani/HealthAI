// ============================================================
// DR. HEALTHAI
// FRONTEND-ONLY HEALTH CHATBOT
// NO API / NO GEMINI / NO BACKEND
// ============================================================

let history = [];
let loading = false;


// ============================================================
// TIME
// ============================================================

function now() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

const initTime = document.getElementById("init-time");

if (initTime) {
    initTime.textContent = now();
}


// ============================================================
// SYMPTOM DATABASE
// ============================================================

const symptoms = {

    fever: {
        keywords: [
            "fever",
            "temperature",
            "high temperature",
            "body temperature",
            "running temperature"
        ],
        severity: "MEDIUM"
    },

    headache: {
        keywords: [
            "headache",
            "head pain",
            "head hurts",
            "pain in head",
            "migraine"
        ],
        severity: "LOW"
    },

    cough: {
        keywords: [
            "cough",
            "coughing",
            "dry cough",
            "wet cough"
        ],
        severity: "LOW"
    },

    sore_throat: {
        keywords: [
            "sore throat",
            "throat pain",
            "painful throat",
            "throat hurts"
        ],
        severity: "LOW"
    },

    nausea: {
        keywords: [
            "nausea",
            "nauseous",
            "feeling sick",
            "sick stomach"
        ],
        severity: "LOW"
    },

    vomiting: {
        keywords: [
            "vomiting",
            "vomit",
            "throwing up",
            "threw up"
        ],
        severity: "MEDIUM"
    },

    dizziness: {
        keywords: [
            "dizzy",
            "dizziness",
            "lightheaded",
            "light headed",
            "feeling dizzy"
        ],
        severity: "MEDIUM"
    },

    fatigue: {
        keywords: [
            "tired",
            "fatigue",
            "weakness",
            "weak",
            "exhausted",
            "no energy",
            "low energy"
        ],
        severity: "LOW"
    },

    stomach_pain: {
        keywords: [
            "stomach pain",
            "stomach ache",
            "stomach hurts",
            "belly pain",
            "abdominal pain"
        ],
        severity: "MEDIUM"
    },

    diarrhea: {
        keywords: [
            "diarrhea",
            "loose motion",
            "loose motions",
            "loose stool",
            "watery stool"
        ],
        severity: "MEDIUM"
    },

    cold: {
        keywords: [
            "cold",
            "common cold",
            "runny nose",
            "blocked nose",
            "stuffy nose"
        ],
        severity: "LOW"
    },

    body_pain: {
        keywords: [
            "body pain",
            "body ache",
            "body aches",
            "muscle pain",
            "muscle ache"
        ],
        severity: "LOW"
    },

    rash: {
        keywords: [
            "rash",
            "skin rash",
            "red spots",
            "itchy skin",
            "skin irritation"
        ],
        severity: "LOW"
    },

    back_pain: {
        keywords: [
            "back pain",
            "backache",
            "back hurts",
            "lower back pain"
        ],
        severity: "LOW"
    },

    eye_pain: {
        keywords: [
            "eye pain",
            "pain in eye",
            "eyes hurt",
            "eye hurts"
        ],
        severity: "MEDIUM"
    },


    // ========================================================
    // EMERGENCY SYMPTOMS
    // ========================================================

    chest_pain: {
        keywords: [
            "chest pain",
            "chest pressure",
            "pressure in chest",
            "pain in chest",
            "chest hurts"
        ],
        severity: "HIGH",
        emergency: true
    },

    breathing_problem: {
        keywords: [
            "difficulty breathing",
            "breathing difficulty",
            "shortness of breath",
            "cannot breathe",
            "cant breathe",
            "can't breathe",
            "breathless",
            "trouble breathing"
        ],
        severity: "HIGH",
        emergency: true
    },

    severe_bleeding: {
        keywords: [
            "heavy bleeding",
            "severe bleeding",
            "blood loss",
            "bleeding heavily"
        ],
        severity: "HIGH",
        emergency: true
    },

    fainting: {
        keywords: [
            "fainted",
            "fainting",
            "passed out",
            "unconscious"
        ],
        severity: "HIGH",
        emergency: true
    },

    seizure: {
        keywords: [
            "seizure",
            "convulsion",
            "having a seizure"
        ],
        severity: "HIGH",
        emergency: true
    }

};


// ============================================================
// INPUT
// ============================================================

function onType() {

    const input =
        document.getElementById("msgInput");

    if (!input) return;


    if (input.value.length > 500) {

        input.value =
            input.value.substring(0, 500);
    }


    const counter =
        document.getElementById("charCount");

    if (counter) {

        counter.textContent =
            input.value.length + " / 500";
    }


    input.style.height = "42px";

    input.style.height =
        Math.min(
            input.scrollHeight,
            110
        ) + "px";
}


// ============================================================
// ENTER KEY
// ============================================================

function handleKey(event) {

    if (
        event.key === "Enter" &&
        !event.shiftKey
    ) {

        event.preventDefault();

        send();
    }
}


// ============================================================
// CHIP
// ============================================================

function addChip(text) {

    const input =
        document.getElementById("msgInput");

    if (!input) return;


    const current =
        input.value.trim();


    if (current) {

        input.value =
            current + ", " + text;

    } else {

        input.value = text;
    }


    input.focus();

    onType();
}


// ============================================================
// QUICK QUESTION
// ============================================================

function quickAsk(text) {

    const input =
        document.getElementById("msgInput");

    if (!input) return;


    input.value = text;

    onType();

    send();
}


// ============================================================
// CLEAR CHAT
// ============================================================

function clearChat() {

    history = [];


    const messages =
        document.getElementById("messages");

    if (!messages) return;


    messages.innerHTML = `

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

    const bubbles =
        document.querySelectorAll(".bubble");


    let text =
        "HealthAI Chat Export\n";

    text +=
        new Date().toLocaleString();

    text += "\n\n";


    bubbles.forEach((bubble) => {

        const role =
            bubble.classList.contains("user")
                ? "You"
                : "Dr. HealthAI";


        const clean =
            bubble.innerText
                .replace(
                    /\[SEVERITY:(LOW|MEDIUM|HIGH)\]/g,
                    ""
                );


        text +=
            role +
            ": " +
            clean +
            "\n\n";
    });


    const blob =
        new Blob(
            [text],
            {
                type: "text/plain"
            }
        );


    const link =
        document.createElement("a");


    link.href =
        URL.createObjectURL(blob);


    link.download =
        "healthai-chat.txt";


    link.click();


    URL.revokeObjectURL(
        link.href
    );
}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;
}


// ============================================================
// SEVERITY BADGE
// ============================================================

function buildBubble(text) {

    const match =
        text.match(
            /\[SEVERITY:(LOW|MEDIUM|HIGH)\]/
        );


    const severity =
        match
            ? match[1]
            : null;


    const clean =
        text
            .replace(
                /\[SEVERITY:(LOW|MEDIUM|HIGH)\]\n?/,
                ""
            )
            .trim();


    let badge = "";


    if (severity === "LOW") {

        badge = `
            <div class="sev-badge sev-low">
                ✓ Low severity — self-care likely sufficient
            </div>
        `;
    }


    if (severity === "MEDIUM") {

        badge = `
            <div class="sev-badge sev-med">
                ⚠ Moderate — consider seeing a doctor
            </div>
        `;
    }


    if (severity === "HIGH") {

        badge = `
            <div class="sev-badge sev-high">
                🚨 High — seek medical attention soon
            </div>
        `;
    }


    const formatted =
        escapeHTML(clean)
            .replace(
                /\n/g,
                "<br>"
            );


    return badge + formatted;
}


// ============================================================
// ADD MESSAGE
// ============================================================

function appendMsg(role, text) {

    const messages =
        document.getElementById("messages");

    if (!messages) return;


    const isUser =
        role === "user";


    const row =
        document.createElement("div");


    row.className =
        "msg-row" +
        (
            isUser
                ? " user"
                : ""
        );


    const avatar =
        isUser

            ? `<div class="m-avatar user">
                    You
               </div>`

            : `<div class="m-avatar bot">
                    🩺
               </div>`;


    const content =
        isUser

            ? escapeHTML(text)
                .replace(
                    /\n/g,
                    "<br>"
                )

            : buildBubble(text);


    row.innerHTML = `

        ${avatar}

        <div class="bubble-wrap">

            <div class="bubble ${role}">
                ${content}
            </div>

            <div class="msg-time">
                ${now()}
            </div>

        </div>
    `;


    messages.appendChild(row);


    messages.scrollTop =
        messages.scrollHeight;
}


// ============================================================
// TYPING
// ============================================================

function showTyping() {

    const messages =
        document.getElementById("messages");

    if (!messages) return;


    const row =
        document.createElement("div");


    row.className =
        "typing-row";


    row.id =
        "typing";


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


    messages.appendChild(row);


    messages.scrollTop =
        messages.scrollHeight;
}


// ============================================================
// REMOVE TYPING
// ============================================================

function removeTyping() {

    const typing =
        document.getElementById("typing");


    if (typing) {

        typing.remove();
    }
}


// ============================================================
// CLEAN MESSAGE
// ============================================================

function cleanMessage(text) {

    return text
        .toLowerCase()
        .replace(
            /[^\w\s']/gi,
            " "
        )
        .replace(
            /\s+/g,
            " "
        )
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


            if (
                text.includes(
                    keyword
                )
            ) {


                detected.push({

                    name: name,

                    severity:
                        symptom.severity,

                    emergency:
                        symptom.emergency || false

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
            level: "LOW"
        };
    }


    const emergency =
        detected.some(
            symptom =>
                symptom.emergency
        );


    if (emergency) {

        return {
            score: 10,
            level: "HIGH"
        };
    }


    let score = 0;


    detected.forEach(
        symptom => {

            if (
                symptom.severity === "LOW"
            ) {

                score += 1;
            }


            if (
                symptom.severity === "MEDIUM"
            ) {

                score += 2;
            }


            if (
                symptom.severity === "HIGH"
            ) {

                score += 5;
            }

        }
    );


    let level =
        "LOW";


    if (score >= 5) {

        level =
            "HIGH";

    } else if (score >= 3) {

        level =
            "MEDIUM";
    }


    return {
        score,
        level
    };
}


// ============================================================
// GENERATE RESPONSE
// ============================================================

function generateHealthResponse(message) {

    const detected =
        detectSymptoms(message);


    // ========================================================
    // NO SYMPTOM
    // ========================================================

    if (!detected.length) {

        return {

            text:
`[SEVERITY:LOW]

I understand. I need a little more information to help you.

Please tell me:

• What exactly are you feeling?
• When did it start?
• How severe is it?
• Is it getting better or worse?

For example:

"I have had a headache since morning and it gets worse when I look at the screen."

I can then provide general health guidance.

⚠️ I provide general health information only, not a medical diagnosis.`

        };
    }


    // ========================================================
    // ANALYSIS
    // ========================================================

    const analysis =
        calculateSeverity(
            detected
        );


    const names =
        detected.map(
            symptom =>
                symptom.name
                    .replace(
                        /_/g,
                        " "
                    )
        );


    // ========================================================
    // EMERGENCY
    // ========================================================

    const emergency =
        detected.filter(
            symptom =>
                symptom.emergency
        );


    if (emergency.length > 0) {

        let response =
`[SEVERITY:HIGH]

🚨 I noticed a potentially serious symptom in your message.

You mentioned:

${names
    .map(
        name =>
            "• " + name
    )
    .join("\n")}

This should not be ignored.

Please seek urgent medical attention, especially if the symptoms are severe, sudden, or getting worse.

⚠️ This chatbot cannot diagnose medical conditions.`;


        return {
            text: response
        };
    }


    // ========================================================
    // HEADACHE
    // ========================================================

    if (
        names.includes(
            "headache"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

🧠 I understand you're having a headache.

Some common possibilities include:

• Lack of sleep or dehydration
• Stress or prolonged screen time
• Migraine or another type of headache

What you can try:

• Drink enough water
• Rest in a quiet environment
• Take a break from screens
• Get adequate sleep

Watch for:

• Sudden extremely severe headache
• Confusion or fainting
• Vision or speech changes
• Weakness or numbness

If the headache is severe, unusual, keeps returning, or does not improve, consider speaking with a doctor.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // FEVER
    // ========================================================

    if (
        names.includes(
            "fever"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

🌡️ You mentioned having a fever.

Fever can occur with infections and several other conditions.

For now:

• Drink plenty of fluids
• Rest adequately
• Monitor your temperature
• Avoid strenuous activity

Watch for:

• Very high or persistent fever
• Severe weakness
• Difficulty breathing
• Confusion
• Signs of dehydration

If the fever persists, becomes severe, or you develop concerning symptoms, consult a healthcare professional.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // COUGH
    // ========================================================

    if (
        names.includes(
            "cough"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

😮‍💨 You mentioned a cough.

A cough can occur because of infections, allergies, irritation, or other causes.

You can try:

• Staying hydrated
• Getting enough rest
• Avoiding smoke and other irritants
• Using warm fluids if they feel soothing

Watch for:

• Difficulty breathing
• Chest pain
• Coughing up significant blood
• Symptoms becoming rapidly worse

If the cough persists or becomes severe, consider seeing a doctor.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // NAUSEA / VOMITING
    // ========================================================

    if (
        names.includes(
            "nausea"
        ) ||
        names.includes(
            "vomiting"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

🤢 You mentioned nausea or vomiting.

Possible causes can include stomach infections, food-related problems, medications, or other conditions.

Try:

• Taking small sips of fluids
• Eating light food if tolerated
• Getting adequate rest
• Avoiding heavy or greasy meals temporarily

Watch for:

• Severe abdominal pain
• Blood in vomit
• Persistent vomiting
• Signs of dehydration
• Fainting or severe weakness

If vomiting continues or you cannot keep fluids down, seek medical advice.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // DIZZINESS
    // ========================================================

    if (
        names.includes(
            "dizziness"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

😵 You mentioned dizziness.

Dizziness can have many causes, including dehydration, lack of sleep, low blood pressure, illness, or other conditions.

For now:

• Sit or lie down safely
• Drink fluids
• Stand up slowly
• Avoid driving while dizzy

Seek urgent medical attention if dizziness occurs with:

• Chest pain
• Difficulty breathing
• Fainting
• Severe headache
• Weakness or numbness
• Trouble speaking

If it keeps happening, consult a healthcare professional.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // SORE THROAT
    // ========================================================

    if (
        names.includes(
            "sore throat"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

🗣️ You mentioned a sore throat.

A sore throat can be caused by infections, irritation, allergies, or other causes.

You can try:

• Drinking warm fluids
• Staying hydrated
• Getting enough rest
• Avoiding smoke and other irritants

Watch for:

• Difficulty breathing
• Difficulty swallowing
• Severe swelling
• Symptoms getting worse

If symptoms persist or become severe, consult a healthcare professional.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // FATIGUE
    // ========================================================

    if (
        names.includes(
            "fatigue"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

😴 You mentioned fatigue or weakness.

Fatigue can be related to poor sleep, stress, dehydration, illness, or other causes.

You can try:

• Getting adequate sleep
• Drinking enough fluids
• Eating regular balanced meals
• Taking appropriate rest

Watch for:

• Severe or rapidly worsening weakness
• Fainting
• Difficulty breathing
• Chest pain
• Confusion

If fatigue continues for a long time or interferes with daily activities, consider speaking with a doctor.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // STOMACH PAIN
    // ========================================================

    if (
        names.includes(
            "stomach pain"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

🤕 You mentioned stomach pain.

Stomach or abdominal pain can have many possible causes.

For now:

• Stay hydrated
• Eat light foods if tolerated
• Avoid foods that clearly worsen the pain
• Rest and monitor your symptoms

Seek medical attention if the pain is severe, sudden, persistent, or accompanied by repeated vomiting, fainting, blood, or significant weakness.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // RASH
    // ========================================================

    if (
        names.includes(
            "rash"
        )
    ) {


        let response =
`[SEVERITY:${analysis.level}]

🔴 You mentioned a skin rash.

Rashes can have many causes, including irritation, allergies, infections, and other conditions.

For now:

• Avoid scratching the affected area
• Avoid any newly introduced products that may be irritating
• Keep the area clean
• Monitor whether the rash spreads or changes

Seek urgent medical care if a rash is accompanied by difficulty breathing, facial swelling, fainting, or severe illness.

⚠️ This is general health guidance, not a diagnosis.`;


        return {
            text: response
        };
    }


    // ========================================================
    // MULTIPLE / OTHER SYMPTOMS
    // ========================================================

    let response =
`[SEVERITY:${analysis.level}]

I noticed these symptoms in your message:

${names
    .map(
        name =>
            "• " + name
    )
    .join("\n")}

Here's some general guidance:

• Stay hydrated
• Get adequate rest
• Monitor whether your symptoms improve or worsen
• Keep track of when the symptoms started

What to watch for:

• Symptoms becoming severe
• New unusual symptoms
• Difficulty breathing
• Fainting or confusion
• Severe or persistent pain

If your symptoms persist, worsen, or concern you, consult a healthcare professional.

⚠️ This information is for general guidance only and is not a medical diagnosis.`;


    return {
        text: response
    };
}


// ============================================================
// SEND MESSAGE
// ============================================================

async function send() {

    if (loading) return;


    const input =
        document.getElementById(
            "msgInput"
        );


    if (!input) {

        console.error(
            "msgInput not found"
        );

        return;
    }


    const text =
        input.value.trim();


    if (!text) return;


    // --------------------------------------------------------
    // CLEAR INPUT
    // --------------------------------------------------------

    input.value = "";

    input.style.height =
        "42px";


    const counter =
        document.getElementById(
            "charCount"
        );


    if (counter) {

        counter.textContent =
            "0 / 500";
    }


    // --------------------------------------------------------
    // LOADING
    // --------------------------------------------------------

    loading = true;


    const sendButton =
        document.getElementById(
            "sendBtn"
        );


    if (sendButton) {

        sendButton.disabled =
            true;
    }


    // --------------------------------------------------------
    // USER MESSAGE
    // --------------------------------------------------------

    appendMsg(
        "user",
        text
    );


    history.push({

        role: "user",

        content: text

    });


    // --------------------------------------------------------
    // TYPING
    // --------------------------------------------------------

    showTyping();


    // --------------------------------------------------------
    // BOT RESPONSE
    // --------------------------------------------------------

    setTimeout(() => {

        try {

            removeTyping();


            const result =
                generateHealthResponse(
                    text
                );


            history.push({

                role: "assistant",

                content: result.text

            });


            appendMsg(
                "bot",
                result.text
            );


            console.log(
                "HealthAI response:",
                result
            );


        } catch (error) {

            console.error(
                "HealthAI Error:",
                error
            );


            removeTyping();


            appendMsg(
                "bot",
`[SEVERITY:LOW]

Sorry, I couldn't process your message.

Please try describing your symptoms again.`
            );
        }


        loading = false;


        if (sendButton) {

            sendButton.disabled =
                false;
        }


    }, 700);
}


// ============================================================
// TEST MESSAGE IN CONSOLE
// ============================================================

console.log(
    "🔥 Dr. HealthAI JavaScript loaded successfully!"
);
