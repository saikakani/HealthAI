// ============================================================
// DR. HEALTHAI - ADVANCED CONVERSATIONAL ENGINE
// Frontend only - no API required
// ============================================================

let history = [];
let loading = false;

const state = {
    symptoms: {},
    duration: null,
    temperature: null,
    painLevel: null,
    askedFollowUp: false
};


// ============================================================
// INITIALIZATION
// ============================================================

document.getElementById("init-time").textContent = now();

function now() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}


// ============================================================
// SYMPTOM KNOWLEDGE BASE
// ============================================================

const knowledge = {

    fever: {
        keywords: [
            "fever",
            "temperature",
            "high temperature",
            "hot",
            "burning up"
        ],
        weight: 2,
        advice:
            "Rest, drink fluids regularly, and monitor your temperature."
    },

    headache: {
        keywords: [
            "headache",
            "head pain",
            "head hurts",
            "migraine"
        ],
        weight: 1,
        advice:
            "Rest in a comfortable environment, stay hydrated, and monitor whether the headache improves."
    },

    cough: {
        keywords: [
            "cough",
            "coughing",
            "dry cough",
            "wet cough"
        ],
        weight: 1,
        advice:
            "Stay hydrated and monitor whether the cough becomes more frequent or severe."
    },

    sore_throat: {
        keywords: [
            "sore throat",
            "throat pain",
            "throat hurts",
            "painful throat"
        ],
        weight: 1,
        advice:
            "Warm fluids and adequate hydration may help with throat irritation."
    },

    nausea: {
        keywords: [
            "nausea",
            "nauseous",
            "feel sick",
            "feeling sick"
        ],
        weight: 1,
        advice:
            "Try small amounts of fluids and light food if you can tolerate them."
    },

    vomiting: {
        keywords: [
            "vomiting",
            "vomit",
            "throwing up",
            "threw up"
        ],
        weight: 2,
        advice:
            "Take small frequent sips of fluid if you can keep them down and watch for dehydration."
    },

    diarrhea: {
        keywords: [
            "diarrhea",
            "loose motion",
            "loose motions",
            "watery stool",
            "loose stool"
        ],
        weight: 2,
        advice:
            "Replace lost fluids regularly and monitor for signs of dehydration."
    },

    dizziness: {
        keywords: [
            "dizzy",
            "dizziness",
            "lightheaded",
            "light headed"
        ],
        weight: 2,
        advice:
            "Sit or lie down if you feel dizzy and avoid driving or risky activities until you feel better."
    },

    fatigue: {
        keywords: [
            "fatigue",
            "tired",
            "weak",
            "weakness",
            "exhausted",
            "no energy"
        ],
        weight: 1,
        advice:
            "Rest, maintain hydration, and consider whether poor sleep, illness, or reduced food intake may be contributing."
    },

    body_pain: {
        keywords: [
            "body pain",
            "body ache",
            "body aches",
            "muscle pain",
            "muscle ache"
        ],
        weight: 1,
        advice:
            "Rest and stay hydrated while monitoring whether the pain improves."
    },

    stomach_pain: {
        keywords: [
            "stomach pain",
            "stomach ache",
            "belly pain",
            "abdominal pain",
            "stomach hurts"
        ],
        weight: 2,
        advice:
            "Monitor the location and severity of the pain and stay hydrated."
    },

    chest_pain: {
        keywords: [
            "chest pain",
            "chest pressure",
            "pressure in chest",
            "chest hurts",
            "pain in chest"
        ],
        weight: 10,
        emergency: true
    },

    breathing_problem: {
        keywords: [
            "difficulty breathing",
            "breathing difficulty",
            "shortness of breath",
            "breathless",
            "trouble breathing",
            "cannot breathe",
            "cant breathe"
        ],
        weight: 10,
        emergency: true
    },

    severe_bleeding: {
        keywords: [
            "heavy bleeding",
            "severe bleeding",
            "blood loss",
            "bleeding heavily"
        ],
        weight: 10,
        emergency: true
    },

    fainting: {
        keywords: [
            "fainted",
            "fainting",
            "passed out",
            "unconscious"
        ],
        weight: 10,
        emergency: true
    },

    confusion: {
        keywords: [
            "confused",
            "confusion",
            "not thinking clearly",
            "disoriented"
        ],
        weight: 8,
        emergency: true
    },

    seizure: {
        keywords: [
            "seizure",
            "convulsion",
            "fit",
            "fits"
        ],
        weight: 10,
        emergency: true
    },

    rash: {
        keywords: [
            "rash",
            "skin rash",
            "red spots",
            "itchy skin",
            "skin irritation"
        ],
        weight: 2,
        advice:
            "Monitor the rash for spreading, swelling, pain, or other new symptoms."
    }
};


// ============================================================
// TEXT NORMALIZATION
// ============================================================

function normalize(text) {

    return text
        .toLowerCase()
        .replace(/[^\w\s°.-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}


// ============================================================
// EXTRACT TEMPERATURE
// ============================================================

function extractTemperature(text) {

    const fahrenheit =
        text.match(
            /(\d{2,3}(?:\.\d+)?)\s*(?:°?\s*f|fahrenheit)/i
        );

    if (fahrenheit) {
        return {
            value: parseFloat(fahrenheit[1]),
            unit: "F"
        };
    }


    const celsius =
        text.match(
            /(\d{2}(?:\.\d+)?)\s*(?:°?\s*c|celsius)/i
        );

    if (celsius) {
        return {
            value: parseFloat(celsius[1]),
            unit: "C"
        };
    }

    return null;
}


// ============================================================
// EXTRACT DURATION
// ============================================================

function extractDuration(text) {

    const patterns = [

        /(\d+)\s*(day|days)\b/i,

        /(\d+)\s*(hour|hours)\b/i,

        /(\d+)\s*(week|weeks)\b/i,

        /since\s+(yesterday|today|last night)/i

    ];


    for (const pattern of patterns) {

        const match = text.match(pattern);

        if (!match) continue;


        if (match[2]) {

            return {
                value: parseInt(match[1]),
                unit: match[2]
            };

        }


        if (match[1]) {

            return {
                value: match[1],
                unit: "recent"
            };
        }
    }


    if (text.includes("yesterday")) {
        return {
            value: 1,
            unit: "day"
        };
    }


    return null;
}


// ============================================================
// EXTRACT PAIN SCORE
// ============================================================

function extractPain(text) {

    const match =
        text.match(
            /(?:pain|pain level|pain is)\s*(?:is|of)?\s*(\d{1,2})\s*(?:\/\s*10|out of 10)?/i
        );


    if (!match) return null;


    const value =
        parseInt(match[1]);


    if (value < 0 || value > 10) {
        return null;
    }


    return value;
}


// ============================================================
// DETECT SYMPTOMS
// ============================================================

function detectSymptoms(text) {

    const message =
        normalize(text);


    const detected = [];


    Object.entries(knowledge)
        .forEach(([name, data]) => {

            const found =
                data.keywords.some(
                    keyword =>
                        message.includes(
                            keyword
                        )
                );


            if (found) {

                detected.push({
                    name,
                    ...data
                });
            }

        });


    return detected;
}


// ============================================================
// SYMPTOM COMBINATIONS
// ============================================================

function analyzePattern(symptoms) {

    const names =
        symptoms.map(
            symptom => symptom.name
        );


    const patterns = [];


    if (
        names.includes("fever") &&
        names.includes("cough") &&
        names.includes("sore_throat")
    ) {

        patterns.push(
            "fever_respiratory"
        );
    }


    if (
        names.includes("fever") &&
        names.includes("body_pain") &&
        names.includes("headache")
    ) {

        patterns.push(
            "fever_body_aches"
        );
    }


    if (
        names.includes("fever") &&
        names.includes("rash") &&
        names.includes("body_pain")
    ) {

        patterns.push(
            "fever_rash"
        );
    }


    if (
        names.includes("stomach_pain") &&
        names.includes("nausea") &&
        names.includes("vomiting")
    ) {

        patterns.push(
            "digestive"
        );
    }


    if (
        names.includes("dizziness") &&
        names.includes("fatigue")
    ) {

        patterns.push(
            "dizziness_fatigue"
        );
    }


    return patterns;
}


// ============================================================
// SEVERITY ENGINE
// ============================================================

function calculateSeverity(symptoms, temperature, pain) {

    let score = 0;


    symptoms.forEach(symptom => {

        score += symptom.weight || 1;

    });


    if (temperature) {

        if (
            temperature.unit === "F" &&
            temperature.value >= 103
        ) {

            score += 3;
        }

        else if (
            temperature.unit === "F" &&
            temperature.value >= 101
        ) {

            score += 2;
        }
    }


    if (pain !== null) {

        if (pain >= 8) {
            score += 4;
        }

        else if (pain >= 6) {
            score += 2;
        }
    }


    if (
        symptoms.some(
            symptom =>
                symptom.emergency
        )
    ) {

        return {
            score,
            level: "HIGH"
        };
    }


    if (score >= 7) {

        return {
            score,
            level: "HIGH"
        };
    }


    if (score >= 3) {

        return {
            score,
            level: "MEDIUM"
        };
    }


    return {
        score,
        level: "LOW"
    };
}


// ============================================================
// FOLLOW-UP ENGINE
// ============================================================

function getFollowUp(symptoms, temperature, duration, pain) {

    if (!symptoms.length) {

        return null;
    }


    if (
        symptoms.some(
            s => s.name === "fever"
        ) &&
        !temperature
    ) {

        return "What is your current temperature, if you have measured it?";
    }


    if (
        symptoms.some(
            s => s.name === "stomach_pain"
        ) &&
        pain === null
    ) {

        return "How severe is the stomach pain from 1 to 10, and where exactly is the pain?";
    }


    if (
        symptoms.some(
            s => s.name === "headache"
        ) &&
        pain === null
    ) {

        return "How severe is the headache from 1 to 10?";
    }


    if (!duration) {

        return "How long have you been experiencing these symptoms?";
    }


    return null;
}


// ============================================================
// RESPONSE BUILDER
// ============================================================

function generateResponse(userText) {

    const symptoms =
        detectSymptoms(userText);


    const temperature =
        extractTemperature(userText) ||
        state.temperature;


    const duration =
        extractDuration(userText) ||
        state.duration;


    const pain =
        extractPain(userText);


    if (temperature) {
        state.temperature = temperature;
    }


    if (duration) {
        state.duration = duration;
    }


    if (pain !== null) {
        state.painLevel = pain;
    }


    // --------------------------------------------------------
    // NO SYMPTOMS
    // --------------------------------------------------------

    if (!symptoms.length) {

        return {
            level: "LOW",

            text:
`[SEVERITY:LOW]

I can help you assess your symptoms, but I need a little more information.

Try telling me:
• What you are feeling
• When it started
• How severe it is
• Any other symptoms happening at the same time

For example:

"I have had fever and headache for two days, and my temperature is 102°F."

⚠️ I provide general health information, not a medical diagnosis.`
        };
    }


    // --------------------------------------------------------
    // EMERGENCY
    // --------------------------------------------------------

    const emergency =
        symptoms.filter(
            symptom =>
                symptom.emergency
        );


    if (emergency.length) {

        let response =
`[SEVERITY:HIGH]

🚨 Some of the symptoms you've described may need urgent medical attention.

`;


        emergency.forEach(symptom => {

            response +=
                "• " +
                symptom.name
                    .replace(/_/g, " ") +
                ": " +
                symptom.response +
                "\n";
        });


        response +=
`
Please seek urgent professional medical care rather than relying on this chatbot.

If the situation feels immediately life-threatening, contact emergency medical services.

⚠️ This is general information and not a diagnosis.`;


        return {
            level: "HIGH",
            text: response
        };
    }


    // --------------------------------------------------------
    // ANALYSIS
    // --------------------------------------------------------

    const severity =
        calculateSeverity(
            symptoms,
            temperature,
            pain
        );


    const patterns =
        analyzePattern(symptoms);


    let response =
        `[SEVERITY:${severity.level}]\n\n`;


    // --------------------------------------------------------
    // ACKNOWLEDGEMENT
    // --------------------------------------------------------

    response +=
        "I understand what you're describing. ";


    if (severity.level === "MEDIUM") {

        response +=
            "Your symptoms are worth monitoring closely.\n\n";

    } else {

        response +=
            "Here is a structured assessment based on what you've told me.\n\n";
    }


    // --------------------------------------------------------
    // SUMMARY
    // --------------------------------------------------------

    response +=
        "YOUR SYMPTOMS\n";


    symptoms.forEach(symptom => {

        response +=
            "• " +
            symptom.name
                .replace(/_/g, " ") +
            "\n";
    });


    if (temperature) {

        response +=
            "• Temperature: " +
            temperature.value +
            "°" +
            temperature.unit +
            "\n";
    }


    if (duration) {

        response +=
            "• Duration: " +
            duration.value +
            " " +
            duration.unit +
            "\n";
    }


    if (pain !== null) {

        response +=
            "• Pain level: " +
            pain +
            "/10\n";
    }


    // --------------------------------------------------------
    // POSSIBLE EXPLANATIONS
    // --------------------------------------------------------

    response +=
        "\nPOSSIBLE EXPLANATIONS\n";


    if (
        patterns.includes(
            "fever_respiratory"
        )
    ) {

        response +=
            "The combination of fever, cough and sore throat can occur with several respiratory infections. Symptoms alone cannot determine the exact cause.\n";

    }

    else if (
        patterns.includes(
            "fever_body_aches"
        )
    ) {

        response +=
            "Fever with headache and body aches can occur with several infections and other conditions. The symptoms overlap, so they should not be used to make a definite diagnosis.\n";

    }

    else if (
        patterns.includes(
            "fever_rash"
        )
    ) {

        response +=
            "Fever combined with a rash and body aches deserves closer attention because several illnesses can produce this pattern. A clinician may need to examine you to determine the cause.\n";

    }

    else if (
        patterns.includes(
            "digestive"
        )
    ) {

        response +=
            "Stomach pain with nausea or vomiting can have several causes. The location, duration and severity of the pain are particularly important.\n";

    }

    else {

        response +=
            "These symptoms can have multiple possible causes. Symptoms alone are not enough to make a reliable diagnosis.\n";
    }


    // --------------------------------------------------------
    // SELF CARE
    // --------------------------------------------------------

    response +=
        "\nWHAT YOU CAN DO NOW\n";


    symptoms
        .filter(
            s => s.advice
        )
        .slice(0, 4)
        .forEach(symptom => {

            response +=
                "• " +
                symptom.advice +
                "\n";
        });


    // --------------------------------------------------------
    // RED FLAGS
    // --------------------------------------------------------

    response +=
        "\nWATCH FOR\n";


    response +=
        "• Symptoms that suddenly become much worse\n" +
        "• Difficulty breathing\n" +
        "• Fainting, confusion, or unusual drowsiness\n" +
        "• Severe or persistent vomiting\n" +
        "• Signs of significant dehydration\n";


    if (
        symptoms.some(
            s => s.name === "fever"
        )
    ) {

        response +=
            "• Fever that remains high or continues to worsen\n";
    }


    // --------------------------------------------------------
    // WHEN TO SEE DOCTOR
    // --------------------------------------------------------

    response +=
        "\nWHEN TO GET MEDICAL ADVICE\n";


    if (
        severity.level === "HIGH"
    ) {

        response +=
            "Please seek medical attention promptly.";

    }

    else if (
        severity.level === "MEDIUM"
    ) {

        response +=
            "Consider speaking with a healthcare professional if symptoms persist, worsen, or interfere significantly with normal activities.";

    }

    else {

        response +=
            "If symptoms don't improve, keep returning, or concern you, consult a healthcare professional.";
    }


    // --------------------------------------------------------
    // FOLLOW-UP
    // --------------------------------------------------------

    const followUp =
        getFollowUp(
            symptoms,
            temperature,
            duration,
            pain
        );


    if (followUp) {

        response +=
            "\n\nONE QUESTION FOR YOU\n" +
            followUp;
    }


    response +=
`
    
⚠️ This information is for general guidance only and is not a medical diagnosis.`;


    return {
        level: severity.level,
        text: response
    };
}


// ============================================================
// MAIN SEND FUNCTION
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


    input.value = "";

    input.style.height =
        "42px";


    document.getElementById(
        "charCount"
    ).textContent =
        "0 / 500";


    loading = true;


    const sendButton =
        document.getElementById(
            "sendBtn"
        );


    if (sendButton) {

        sendButton.disabled =
            true;
    }


    appendMsg(
        "user",
        text
    );


    history.push({
        role: "user",
        content: text
    });


    showTyping();


    setTimeout(() => {

        try {

            removeTyping();


            const result =
                generateResponse(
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
                "HealthAI Analysis:",
                result
            );

        }

        catch (error) {

            console.error(
                "HealthAI Error:",
                error
            );


            removeTyping();


            appendMsg(
                "bot",
`[SEVERITY:LOW]

I couldn't process that message correctly.

Please try describing your symptoms again.`
            );
        }


        loading = false;


        if (sendButton) {

            sendButton.disabled =
                false;
        }

    }, 650);
}


// ============================================================
// UI FUNCTIONS
// ============================================================

function appendMsg(role, text) {

    const messages =
        document.getElementById(
            "messages"
        );


    if (!messages) return;


    const isUser =
        role === "user";


    const row =
        document.createElement(
            "div"
        );


    row.className =
        "msg-row" +
        (isUser ? " user" : "");


    const avatar =
        isUser
            ? '<div class="m-avatar user">You</div>'
            : '<div class="m-avatar bot">🩺</div>';


    const content =
        isUser
            ? escapeHTML(text)
                .replace(/\n/g, "<br>")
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


function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        text;

    return div.innerHTML;
}


function buildBubble(text) {

    const match =
        text.match(
            /\[SEVERITY:(LOW|MEDIUM|HIGH)\]/
        );


    const severity =
        match ? match[1] : null;


    const clean =
        text
            .replace(
                /\[SEVERITY:(LOW|MEDIUM|HIGH)\]\n?/,
                ""
            )
            .trim();


    let badge = "";


    if (severity === "LOW") {

        badge =
            '<div class="sev-badge sev-low">' +
            '✓ Low severity — self-care likely sufficient' +
            '</div>';
    }


    if (severity === "MEDIUM") {

        badge =
            '<div class="sev-badge sev-med">' +
            '⚠ Moderate — consider seeing a doctor' +
            '</div>';
    }


    if (severity === "HIGH") {

        badge =
            '<div class="sev-badge sev-high">' +
            '🚨 High — seek medical attention soon' +
            '</div>';
    }


    return (
        badge +
        escapeHTML(clean)
            .replace(/\n/g, "<br>")
    );
}


// ============================================================
// TYPING INDICATOR
// ============================================================

function showTyping() {

    const messages =
        document.getElementById(
            "messages"
        );


    if (!messages) return;


    const row =
        document.createElement(
            "div"
        );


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
        document.getElementById(
            "typing"
        );


    if (typing) {
        typing.remove();
    }
}


// ============================================================
// DEBUG
// ============================================================

console.log(
    "🔥 Advanced Dr. HealthAI loaded successfully"
);
