// ============================================================
// DR. HEALTHAI - FRONTEND CHATBOT
// No API / No Gemini / No Backend
// ============================================================

let history = [];
let loading = false;


// ============================================================
// TIME
// ============================================================

function now() {
    return new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });
}

document.getElementById('init-time').textContent = now();


// ============================================================
// SYMPTOM DATABASE
// ============================================================

const symptoms = {

    fever: {
        keywords: [
            "fever",
            "temperature",
            "high temperature",
            "body temperature"
        ],
        severity: "MEDIUM",
        response:
            "Fever can happen because of infections or other causes. Rest, drink plenty of fluids, and monitor your temperature."
    },

    headache: {
        keywords: [
            "headache",
            "head pain",
            "head hurts",
            "migraine"
        ],
        severity: "LOW",
        response:
            "Headaches can have several causes. Try resting, drinking enough water, and getting adequate sleep."
    },

    cough: {
        keywords: [
            "cough",
            "coughing",
            "dry cough",
            "wet cough"
        ],
        severity: "LOW",
        response:
            "A cough can occur with infections, allergies, or irritation. Stay hydrated and monitor whether it gets worse."
    },

    sore_throat: {
        keywords: [
            "sore throat",
            "throat pain",
            "painful throat",
            "throat hurts"
        ],
        severity: "LOW",
        response:
            "A sore throat can be caused by infections or irritation. Drink warm fluids and stay hydrated."
    },

    nausea: {
        keywords: [
            "nausea",
            "nauseous",
            "feeling sick",
            "sick stomach"
        ],
        severity: "LOW",
        response:
            "Nausea can have several causes. Try taking small amounts of fluids and light food if tolerated."
    },

    vomiting: {
        keywords: [
            "vomiting",
            "vomit",
            "throwing up",
            "threw up"
        ],
        severity: "MEDIUM",
        response:
            "Vomiting can cause dehydration. Take small sips of water or oral fluids if you can keep them down."
    },

    dizziness: {
        keywords: [
            "dizzy",
            "dizziness",
            "lightheaded",
            "light headed"
        ],
        severity: "MEDIUM",
        response:
            "Dizziness can have several causes. Sit or lie down and avoid driving until you feel better."
    },

    fatigue: {
        keywords: [
            "tired",
            "fatigue",
            "weakness",
            "weak",
            "exhausted",
            "no energy"
        ],
        severity: "LOW",
        response:
            "Fatigue can be related to poor sleep, illness, stress, dehydration, or other causes. Rest and stay hydrated."
    },

    stomach_pain: {
        keywords: [
            "stomach pain",
            "stomach ache",
            "abdominal pain",
            "belly pain",
            "stomach hurts"
        ],
        severity: "MEDIUM",
        response:
            "Stomach pain can have many causes. Eat light foods, stay hydrated, and monitor whether the pain improves or worsens."
    },

    diarrhea: {
        keywords: [
            "diarrhea",
            "loose motion",
            "loose motions",
            "watery stool",
            "loose stool"
        ],
        severity: "MEDIUM",
        response:
            "Diarrhea can cause dehydration. Drink plenty of fluids and consider oral rehydration fluids if appropriate."
    },

    cold: {
        keywords: [
            "cold",
            "common cold",
            "runny nose",
            "blocked nose",
            "stuffy nose"
        ],
        severity: "LOW",
        response:
            "Cold symptoms are often mild and may improve with rest, fluids, and adequate sleep."
    },

    body_pain: {
        keywords: [
            "body pain",
            "body ache",
            "body aches",
            "muscle pain",
            "muscle ache"
        ],
        severity: "LOW",
        response:
            "Body aches can occur with infections, physical activity, or other causes. Rest and stay hydrated."
    },

    rash: {
        keywords: [
            "rash",
            "skin rash",
            "red spots",
            "itchy skin",
            "skin irritation"
        ],
        severity: "LOW",
        response:
            "A rash can have many causes. Monitor it and seek medical advice if it spreads, becomes painful, or gets worse."
    },

    back_pain: {
        keywords: [
            "back pain",
            "backache",
            "lower back pain",
            "back hurts"
        ],
        severity: "LOW",
        response:
            "Back pain can have many causes. Rest and avoid activities that make the pain worse."
    },


    // ========================================================
    // EMERGENCY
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
        emergency: true,
        response:
            "Chest pain can sometimes be an emergency and should be medically evaluated promptly."
    },

    breathing_problem: {
        keywords: [
            "difficulty breathing",
            "breathing difficulty",
            "shortness of breath",
            "cannot breathe",
            "cant breathe",
            "breathless",
            "trouble breathing"
        ],
        severity: "HIGH",
        emergency: true,
        response:
            "Difficulty breathing can be an emergency. Please seek urgent medical attention."
    },

    severe_bleeding: {
        keywords: [
            "heavy bleeding",
            "severe bleeding",
            "blood loss"
        ],
        severity: "HIGH",
        emergency: true,
        response:
            "Severe bleeding can be an emergency. Seek urgent medical attention."
    },

    fainting: {
        keywords: [
            "fainted",
            "fainting",
            "passed out",
            "unconscious"
        ],
        severity: "HIGH",
        emergency: true,
        response:
            "Loss of consciousness can require urgent medical evaluation."
    }

};


// ============================================================
// INPUT HANDLING
// ============================================================

function onType() {

    const input = document.getElementById("msgInput");

    if (!input) return;

    if (input.value.length > 500) {
        input.value = input.value.slice(0, 500);
    }

    document.getElementById("charCount").textContent =
        input.value.length + " / 500";

    input.style.height = "42px";

    input.style.height =
        Math.min(input.scrollHeight, 110) + "px";
}


// ============================================================
// ENTER TO SEND
// ============================================================

function handleKey(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        send();
    }
}


// ============================================================
// SYMPTOM CHIPS
// ============================================================

function addChip(symptom) {

    const input =
        document.getElementById("msgInput");

    if (!input) return;

    const current =
        input.value.trim();

    input.value =
        current
            ? current + ", " + symptom
            : symptom;

    input.focus();

    onType();
}


// ============================================================
// QUICK QUESTIONS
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
        new Date().toLocaleString() +
        "\n\n";


    bubbles.forEach((bubble) => {

        const role =
            bubble.classList.contains("user")
                ? "You"
                : "Dr. HealthAI";

        text +=
            role +
            ": " +
            bubble.innerText +
            "\n\n";
    });


    const blob =
        new Blob(
            [text],
            { type: "text/plain" }
        );


    const link =
        document.createElement("a");

    link.href =
        URL.createObjectURL(blob);

    link.download =
        "healthai-chat.txt";

    link.click();

    URL.revokeObjectURL(link.href);
}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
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
        (isUser ? " user" : "");


    const avatar =
        isUser
            ? '<div class="m-avatar user">You</div>'
            : '<div class="m-avatar bot">🩺</div>';


    let content;


    if (isUser) {

        content =
            escapeHTML(text)
                .replace(/\n/g, "<br>");

    } else {

        content =
            buildBubble(text);
    }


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
// SEVERITY BADGE
// ============================================================

function buildBubble(text) {

    const match =
        text.match(
            /\[SEVERITY:(LOW|MEDIUM|HIGH)\]/
        );


    const severity =
        match ? match[1] : null;


    const cleanText =
        text
            .replace(
                /\[SEVERITY:(LOW|MEDIUM|HIGH)\]\n?/,
                ""
            )
            .trim();


    let badge = "";


    if (severity === "LOW") {

        badge =
            `<div class="sev-badge sev-low">
                ✓ Low severity — self-care likely sufficient
             </div>`;
    }


    if (severity === "MEDIUM") {

        badge =
            `<div class="sev-badge sev-med">
                ⚠ Moderate — consider seeing a doctor
             </div>`;
    }


    if (severity === "HIGH") {

        badge =
            `<div class="sev-badge sev-high">
                🚨 High — seek medical attention soon
             </div>`;
    }


    const formatted =
        escapeHTML(cleanText)
            .replace(/\n/g, "<br>");


    return badge + formatted;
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
        .replace(/[^\w\s]/gi, " ")
        .replace(/\s+/g, " ")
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
            level: "LOW"
        };
    }


    // Emergency check

    if (
        detected.some(
            symptom =>
                symptom.emergency === true
        )
    ) {

        return {
            score: 10,
            level: "HIGH"
        };
    }


    let score = 0;


    detected.forEach(symptom => {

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

    });


    let level = "LOW";


    if (score >= 5) {

        level = "HIGH";

    } else if (score >= 3) {

        level = "MEDIUM";
    }


    return {
        score: score,
        level: level
    };
}


// ============================================================
// GENERATE RESPONSE
// ============================================================

function generateHealthResponse(message) {

    const detected =
        detectSymptoms(message);


    // --------------------------------------------------------
    // NO SYMPTOM
    // --------------------------------------------------------

    if (!detected.length) {

        return {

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


    // --------------------------------------------------------
    // SEVERITY
    // --------------------------------------------------------

    const analysis =
        calculateSeverity(detected);


    // --------------------------------------------------------
    // EMERGENCY
    // --------------------------------------------------------

    const emergency =
        detected.filter(
            symptom =>
                symptom.emergency === true
        );


    if (emergency.length > 0) {

        let response =
`[SEVERITY:HIGH]

⚠️ Some symptoms you described may require urgent medical attention.

`;


        emergency.forEach(
            symptom => {

                response +=
                    "• " +
                    symptom.response +
                    "\n";
            }
        );


        response +=
`
Please seek urgent professional medical care, especially if the symptoms are severe, sudden, or getting worse.

If you believe you are experiencing a life-threatening emergency, contact your local emergency medical service.

This chatbot is for general information only and is not a medical diagnosis.`;


        return {
            text: response
        };
    }


    // --------------------------------------------------------
    // NORMAL RESPONSE
    // --------------------------------------------------------

    let response =
        `[SEVERITY:${analysis.level}]\n\n`;


    const names =
        detected.map(
            symptom =>
                symptom.name
                    .replace(/_/g, " ")
        );


    response +=
        "I understand you're experiencing " +
        names.join(", ") +
        ".\n\n";


    response +=
        "Here is some general guidance:\n\n";


    detected
        .slice(0, 4)
        .forEach(symptom => {

            response +=
                "• " +
                symptom.response +
                "\n";
        });


    // --------------------------------------------------------
    // WATCH FOR
    // --------------------------------------------------------

    response +=
        "\nWhat to watch for:\n";


    if (
        analysis.level === "MEDIUM"
    ) {

        response +=
            "• Symptoms becoming significantly worse\n" +
            "• Persistent or worsening fever\n" +
            "• Severe weakness or dehydration\n" +
            "• New concerning symptoms\n";

    } else {

        response +=
            "• Symptoms becoming severe\n" +
            "• Symptoms continuing for a long time\n" +
            "• New or unusual symptoms\n";
    }


    // --------------------------------------------------------
    // DOCTOR
    // --------------------------------------------------------

    response +=
        "\nWhen to see a doctor:\n";


    if (
        analysis.level === "MEDIUM"
    ) {

        response +=
            "Consider speaking with a doctor if your symptoms persist, worsen, or concern you.";

    } else {

        response +=
            "If your symptoms do not improve or you are concerned, consult a healthcare professional.";
    }


    response +=
`
    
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
        document.getElementById("msgInput");


    if (!input) {

        console.error(
            "msgInput not found"
        );

        return;
    }


    const text =
        input.value.trim();


    if (!text) return;


    // Clear input

    input.value = "";

    input.style.height =
        "42px";


    document.getElementById(
        "charCount"
    ).textContent =
        "0 / 500";


    // Loading

    loading = true;


    const sendButton =
        document.getElementById(
            "sendBtn"
        );


    if (sendButton) {

        sendButton.disabled =
            true;
    }


    // User message

    appendMsg(
        "user",
        text
    );


    history.push({
        role: "user",
        content: text
    });


    // Typing

    showTyping();


    // Response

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
                "HealthAI:",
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

Sorry, I couldn't process that message.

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
// JS LOADED CHECK
// ============================================================

console.log(
    "🔥 Dr. HealthAI JavaScript loaded successfully!"
);
