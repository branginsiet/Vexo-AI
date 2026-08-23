// ======================================================
// SMART TEACHER CHARACTER INTERACTIVE ENGINE
// ======================================================

// State Management
const state = {
    pose: 'idle',           // idle, wave, point_up, explain, read, laptop_desk, backpack_pose, thumbs_up, walk, write
    expression: 'happy',    // happy, talking, surprised, nervous, sad, focused
    objects: {
        book: false,
        pointer: false,
        pen: false,
        laptop: false,
        backpack: false,
        plant: false,
        desk: false
    },
    isListening: false,
    isSpeaking: false,
    talkFrame: 0,
    talkInterval: null
};

// SVG Character Template Render Engine
const characterContainer = document.getElementById('character-container');
const deskOverlay = document.getElementById('desk-overlay');
const equippedSummaryList = document.getElementById('equippedObjectsList');
const currentGestureName = document.getElementById('currentGestureName');

// Speech Recognition & Synthesis Init
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
}

// Render Character SVG
function renderCharacter() {
    const isSitting = state.pose === 'laptop_desk';
    const hasBackpack = state.objects.backpack || state.pose === 'backpack_pose';
    const hasBook = state.objects.book || state.pose === 'read' || state.pose === 'explain' || state.pose === 'teach_board';
    const hasPointer = state.objects.pointer || state.pose === 'explain' || state.pose === 'teach_board';
    const hasPen = state.objects.pen || state.pose === 'write';
    const hasLaptop = state.objects.laptop || state.pose === 'laptop_desk';
    const hasDesk = state.objects.desk || state.pose === 'laptop_desk';
    const hasPlant = state.objects.plant;

    // Toggle container classes for animations
    characterContainer.className = 'character-wrapper';
    if (state.pose === 'idle') characterContainer.classList.add('idle-anim');
    if (state.pose === 'wave') characterContainer.classList.add('wave-active');
    if (state.pose === 'write') characterContainer.classList.add('writing-active');
    if (state.pose === 'teach_board') characterContainer.classList.add('teaching-board-active');

    // Build SVG
    const svgHTML = `
    <svg class="teacher-svg" viewBox="0 0 500 650" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <!-- Skin Gradient -->
            <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffdbac"/>
                <stop offset="100%" stop-color="#f1c27d"/>
            </linearGradient>
            
            <!-- Hair Gradient -->
            <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#2d2d2d"/>
                <stop offset="100%" stop-color="#121212"/>
            </linearGradient>

            <!-- Shirt Gradient -->
            <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="100%" stop-color="#e2e8f0"/>
            </linearGradient>

            <!-- Tie Gradient -->
            <linearGradient id="tieGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#1e3a8a"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>

            <!-- Pants Gradient -->
            <linearGradient id="pantsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#1e293b"/>
                <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>

            <!-- Shoe Gradient -->
            <linearGradient id="shoeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#5c3a21"/>
                <stop offset="100%" stop-color="#362112"/>
            </linearGradient>

            <!-- Book Cover Gradient -->
            <linearGradient id="bookGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#1d4ed8"/>
                <stop offset="100%" stop-color="#1e3a8a"/>
            </linearGradient>

            <!-- Soft Drop Shadow -->
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="6" stdDeviation="4" flood-opacity="0.3"/>
            </filter>
        </defs>

        <!-- Floor Shadow -->
        <ellipse cx="250" cy="${isSitting ? '580' : '620'}" rx="${isSitting ? '140' : '100'}" ry="14" fill="rgba(0,0,0,0.3)" />

        <!-- FULL CHARACTER BODY (Turns Facing Whiteboard when state.pose === 'teach_board') -->
        <g id="teacher-full-character" transform="${state.pose === 'teach_board' ? 'translate(500, 0) scale(-1, 1)' : ''}">

        <!-- BACKPACK (Rendered Behind Body if Equipped) -->
        ${hasBackpack ? `
        <g id="backpack-bg" filter="url(#shadow)">
            <rect x="175" y="240" width="150" height="180" rx="30" fill="#2563eb"/>
            <rect x="195" y="260" width="110" height="130" rx="15" fill="#1d4ed8" stroke="#60a5fa" stroke-width="2"/>
            <path d="M 210 240 Q 250 200 290 240" stroke="#1e40af" stroke-width="12" fill="none" stroke-linecap="round"/>
        </g>
        ` : ''}

        <!-- LOWER BODY / LEGS -->
        <g id="lower-body">
            ${isSitting ? `
                <!-- Seated Legs Pose -->
                <rect x="190" y="450" width="45" height="110" rx="10" fill="url(#pantsGrad)"/>
                <rect x="265" y="450" width="45" height="110" rx="10" fill="url(#pantsGrad)"/>
                <!-- Seated Shoes -->
                <path d="M 180 550 L 235 550 C 240 575 175 580 180 550 Z" fill="url(#shoeGrad)"/>
                <path d="M 260 550 L 315 550 C 320 575 255 580 260 550 Z" fill="url(#shoeGrad)"/>
            ` : state.pose === 'walk' ? `
                <!-- Walking Legs Pose -->
                <g transform="rotate(-15, 250, 430)">
                    <rect x="205" y="430" width="40" height="160" rx="12" fill="url(#pantsGrad)"/>
                    <path d="M 200 580 L 250 580 C 255 605 190 605 200 580 Z" fill="url(#shoeGrad)"/>
                </g>
                <g transform="rotate(18, 250, 430)">
                    <rect x="255" y="430" width="40" height="160" rx="12" fill="url(#pantsGrad)"/>
                    <path d="M 255 580 L 305 580 C 310 605 245 605 255 580 Z" fill="url(#shoeGrad)"/>
                </g>
            ` : `
                <!-- Normal Standing Legs -->
                <rect x="205" y="430" width="40" height="170" rx="12" fill="url(#pantsGrad)"/>
                <rect x="255" y="430" width="40" height="170" rx="12" fill="url(#pantsGrad)"/>
                <!-- Shoes -->
                <path d="M 195 590 L 245 590 C 250 615 185 615 195 590 Z" fill="url(#shoeGrad)"/>
                <path d="M 255 590 L 305 590 C 310 615 245 615 255 590 Z" fill="url(#shoeGrad)"/>
            `}
        </g>

        <!-- UPPER BODY / TORSO -->
        <g id="upper-body" filter="url(#shadow)">
            <!-- White Shirt -->
            <path d="M 185 240 L 315 240 L 330 430 L 170 430 Z" fill="url(#shirtGrad)"/>
            <!-- Shirt Seams & Buttons -->
            <line x1="250" y1="240" x2="250" y2="430" stroke="#cbd5e1" stroke-width="2"/>
            <circle cx="250" cy="300" r="3" fill="#94a3b8"/>
            <circle cx="250" cy="340" r="3" fill="#94a3b8"/>
            <circle cx="250" cy="380" r="3" fill="#94a3b8"/>
            <!-- Shirt Pocket -->
            <rect x="275" y="270" width="28" height="32" rx="3" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            
            <!-- Belt -->
            <rect x="170" y="420" width="160" height="16" fill="#1e1e1e"/>
            <rect x="238" y="417" width="24" height="22" fill="#d97706" rx="2"/>
            <rect x="242" y="421" width="16" height="14" fill="#fbbf24" rx="1"/>

            <!-- Neck collar & Tie -->
            <polygon points="215,240 250,265 230,240" fill="#e2e8f0"/>
            <polygon points="285,240 250,265 270,240" fill="#e2e8f0"/>
            <!-- Blue Tie -->
            <polygon points="242,248 258,248 263,390 250,405 237,390" fill="url(#tieGrad)"/>
        </g>

        <!-- LEFT ARM -->
        <g id="left-arm">
            ${state.pose === 'read' ? `
                <!-- Reading Book Pose Left Arm -->
                <path d="M 185 240 Q 150 320 220 330" stroke="url(#shirtGrad)" stroke-width="32" fill="none" stroke-linecap="round"/>
                <circle cx="220" cy="330" r="16" fill="url(#skinGrad)"/>
            ` : state.pose === 'explain' || hasBook ? `
                <!-- Holding Book under left arm -->
                <path d="M 185 240 Q 145 310 200 340" stroke="url(#shirtGrad)" stroke-width="32" fill="none" stroke-linecap="round"/>
                <circle cx="200" cy="340" r="16" fill="url(#skinGrad)"/>
            ` : `
                <!-- Relaxed Left Arm -->
                <path d="M 185 240 L 160 360" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <circle cx="160" cy="370" r="15" fill="url(#skinGrad)"/>
            `}
        </g>

        <!-- RIGHT ARM & HELD OBJECTS -->
        <g id="right-arm">
            ${state.pose === 'wave' ? `
                <!-- Waving Arm -->
                <path d="M 315 240 Q 360 170 340 120" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <!-- Waving Hand -->
                <g transform="translate(340, 110)">
                    <circle cx="0" cy="0" r="16" fill="url(#skinGrad)"/>
                    <rect x="-12" y="-18" width="6" height="16" rx="3" fill="url(#skinGrad)"/>
                    <rect x="-5" y="-22" width="6" height="20" rx="3" fill="url(#skinGrad)"/>
                    <rect x="2" y="-20" width="6" height="18" rx="3" fill="url(#skinGrad)"/>
                    <rect x="9" y="-16" width="5" height="14" rx="3" fill="url(#skinGrad)"/>
                </g>
            ` : state.pose === 'point_up' ? `
                <!-- Pointing Up Arm -->
                <path d="M 315 240 Q 370 200 360 120" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <!-- Pointing Hand -->
                <g transform="translate(360, 110)">
                    <circle cx="0" cy="10" r="15" fill="url(#skinGrad)"/>
                    <rect x="-3" y="-18" width="7" height="24" rx="3" fill="url(#skinGrad)"/>
                </g>
            ` : state.pose === 'teach_board' ? `
                <!-- Teacher Turning to Board & Pointing Pointer Stick -->
                <path d="M 315 240 Q 230 160 170 110" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <circle cx="170" cy="110" r="16" fill="url(#skinGrad)"/>
                <!-- Pointer Stick pointing directly at the Whiteboard -->
                <g transform="translate(160, 100) rotate(-140)">
                    <rect x="0" y="-4" width="165" height="8" rx="2" fill="#854d0e"/>
                    <polygon points="165,-6 180,0 165,6" fill="#fbbf24"/>
                </g>
            ` : state.pose === 'explain' || hasPointer ? `
                <!-- Holding Pointer Arm -->
                <path d="M 315 240 Q 380 280 400 240" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <circle cx="400" cy="240" r="16" fill="url(#skinGrad)"/>
                <!-- Pointer Stick Object -->
                <g transform="translate(390, 240) rotate(-35)">
                    <rect x="0" y="-4" width="140" height="8" rx="2" fill="#854d0e"/>
                    <polygon points="140,-6 155,0 140,6" fill="#fbbf24"/>
                </g>
            ` : state.pose === 'write' || hasPen ? `
                <!-- Writing Arm -->
                <path d="M 315 240 Q 370 260 390 200" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <circle cx="390" cy="200" r="15" fill="url(#skinGrad)"/>
                <!-- Pen Object -->
                <g transform="translate(385, 190) rotate(45)">
                    <rect x="0" y="0" width="8" height="35" rx="2" fill="#1e293b"/>
                    <polygon points="0,35 8,35 4,45" fill="#00e5ff"/>
                </g>
            ` : state.pose === 'thumbs_up' ? `
                <!-- Thumbs Up Arm -->
                <path d="M 315 240 Q 370 270 375 230" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <g transform="translate(375, 220)">
                    <circle cx="0" cy="8" r="14" fill="url(#skinGrad)"/>
                    <rect x="-3" y="-14" width="8" height="18" rx="4" fill="url(#skinGrad)"/>
                </g>
            ` : state.pose === 'read' ? `
                <!-- Reading Arm Right -->
                <path d="M 315 240 Q 350 320 280 330" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <circle cx="280" cy="330" r="16" fill="url(#skinGrad)"/>
            ` : `
                <!-- Relaxed Right Arm -->
                <path d="M 315 240 L 340 360" stroke="url(#shirtGrad)" stroke-width="30" fill="none" stroke-linecap="round"/>
                <circle cx="340" cy="370" r="15" fill="url(#skinGrad)"/>
            `}
        </g>

        <!-- OBJECT: BOOK (When equipped or reading/explaining) -->
        ${hasBook ? `
            ${state.pose === 'read' ? `
                <!-- Open Book in Hands -->
                <g transform="translate(200, 280)" filter="url(#shadow)">
                    <path d="M 0 20 Q 50 0 100 20 L 100 80 Q 50 60 0 80 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
                    <path d="M 100 20 Q 150 0 200 20 L 200 80 Q 150 60 100 80 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
                    <!-- Book Spine & Cover -->
                    <path d="M -5 22 Q 50 2 100 22 L 100 85 Q 50 65 -5 85 Z" fill="url(#bookGrad)" opacity="0.4"/>
                    <!-- Text lines -->
                    <line x1="20" y1="35" x2="80" y2="35" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="20" y1="45" x2="75" y2="45" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="20" y1="55" x2="85" y2="55" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="120" y1="35" x2="180" y2="35" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="120" y1="45" x2="175" y2="45" stroke="#94a3b8" stroke-width="2"/>
                </g>
            ` : `
                <!-- Closed Book held under Left Arm -->
                <g transform="translate(145, 300) rotate(10)" filter="url(#shadow)">
                    <rect x="0" y="0" width="70" height="95" rx="5" fill="url(#bookGrad)"/>
                    <rect x="62" y="0" width="8" height="95" fill="#f8fafc"/>
                    <rect x="15" y="20" width="40" height="6" fill="#fbbf24" rx="2"/>
                    <line x1="15" y1="40" x2="45" y2="40" stroke="#93c5fd" stroke-width="3"/>
                </g>
            `}
        ` : ''}

        <!-- HEAD & FACE -->
        <g id="head-group" filter="url(#shadow)">
            <!-- Neck -->
            <rect x="232" y="200" width="36" height="45" fill="url(#skinGrad)" rx="8"/>

            <!-- Hair Back -->
            <path d="M 185 150 Q 250 70 315 150 L 315 180 L 185 180 Z" fill="url(#hairGrad)"/>

            <!-- Face Base -->
            <ellipse cx="250" cy="165" rx="55" ry="60" fill="url(#skinGrad)"/>

            <!-- Ears -->
            <ellipse cx="193" cy="168" rx="10" ry="14" fill="url(#skinGrad)"/>
            <ellipse cx="307" cy="168" rx="10" ry="14" fill="url(#skinGrad)"/>

            <!-- Hair Top Styling (Smart Pompadour) -->
            <path d="M 180 150 C 180 80, 230 65, 270 70 C 310 75, 325 100, 320 150 C 300 120, 270 120, 250 125 C 220 130, 200 125, 180 150 Z" fill="url(#hairGrad)"/>

            <!-- EYEBROWS -->
            <g id="eyebrows">
                ${state.expression === 'surprised' ? `
                    <path d="M 215 130 Q 230 115 245 130" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>
                    <path d="M 255 130 Q 270 115 285 130" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>
                ` : state.expression === 'sad' || state.expression === 'nervous' ? `
                    <path d="M 215 130 Q 230 140 245 130" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>
                    <path d="M 255 130 Q 270 140 285 130" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>
                ` : state.expression === 'focused' ? `
                    <path d="M 215 135 L 245 140" stroke="#121212" stroke-width="4" stroke-linecap="round"/>
                    <path d="M 255 140 L 285 135" stroke="#121212" stroke-width="4" stroke-linecap="round"/>
                ` : `
                    <!-- Normal Eyebrows -->
                    <path d="M 215 135 Q 230 128 245 135" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>
                    <path d="M 255 135 Q 270 128 285 135" stroke="#121212" stroke-width="4" fill="none" stroke-linecap="round"/>
                `}
            </g>

            <!-- EYES -->
            <g id="eyes">
                <!-- Eye Whites -->
                <ellipse cx="230" cy="152" rx="11" ry="9" fill="#ffffff"/>
                <ellipse cx="270" cy="152" rx="11" ry="9" fill="#ffffff"/>
                <!-- Pupils -->
                <circle cx="231" cy="152" r="5" fill="#1e293b"/>
                <circle cx="271" cy="152" r="5" fill="#1e293b"/>
                <!-- Catchlights -->
                <circle cx="229" cy="150" r="2" fill="#ffffff"/>
                <circle cx="269" cy="150" r="2" fill="#ffffff"/>
            </g>

            <!-- GLASSES (Signature Smart Teacher Glasses) -->
            <g id="glasses">
                <rect x="212" y="140" width="36" height="24" rx="6" fill="none" stroke="#000000" stroke-width="3.5"/>
                <rect x="252" y="140" width="36" height="24" rx="6" fill="none" stroke="#000000" stroke-width="3.5"/>
                <line x1="248" y1="150" x2="252" y2="150" stroke="#000000" stroke-width="3.5"/>
                <line x1="195" y1="148" x2="212" y2="148" stroke="#000000" stroke-width="3.5"/>
                <line x1="288" y1="148" x2="305" y2="148" stroke="#000000" stroke-width="3.5"/>
                <!-- Lens Reflection -->
                <line x1="216" y1="144" x2="228" y2="156" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
                <line x1="256" y1="144" x2="268" y2="156" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
            </g>

            <!-- NOSE -->
            <path d="M 250 155 Q 247 168 252 170" stroke="#d97706" stroke-width="2.5" fill="none" stroke-linecap="round"/>

            <!-- MOUTH -->
            <g id="mouth">
                ${state.expression === 'talking' || (state.isSpeaking && state.talkFrame % 2 === 0) ? `
                    <!-- Open Talking Mouth -->
                    <path d="M 235 180 Q 250 198 265 180 Z" fill="#991b1b" stroke="#7f1d1d" stroke-width="2"/>
                    <path d="M 240 181 Q 250 185 260 181" fill="#ffffff"/>
                ` : state.expression === 'surprised' ? `
                    <!-- O Mouth -->
                    <ellipse cx="250" cy="184" rx="8" ry="11" fill="#991b1b"/>
                ` : state.expression === 'sad' ? `
                    <!-- Sad Downward Mouth -->
                    <path d="M 235 188 Q 250 178 265 188" stroke="#7f1d1d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
                ` : state.expression === 'nervous' ? `
                    <!-- Nervous Wavy Smile -->
                    <path d="M 235 184 Q 242 188 250 182 T 265 186" stroke="#7f1d1d" stroke-width="3" fill="none" stroke-linecap="round"/>
                    <!-- Sweat drop -->
                    <path d="M 295 135 C 295 130, 300 135, 300 140 C 300 143, 297 145, 295 145 C 293 145, 290 143, 290 140 Z" fill="#38bdf8"/>
                ` : `
                    <!-- Broad Warm Smile -->
                    <path d="M 232 180 Q 250 195 268 180" stroke="#7f1d1d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
                    <path d="M 235 181 Q 250 194 265 181 Z" fill="#ffffff" opacity="0.8"/>
                `}
            </g>
        </g>
    </svg>
    `;

    characterContainer.innerHTML = svgHTML;

    // Render Desk & Objects Overlay (Laptop, Plant, Desk)
    if (hasDesk || hasLaptop || hasPlant) {
        deskOverlay.classList.remove('hidden');
        deskOverlay.innerHTML = `
            <div style="position: relative; width: 440px; height: 160px; display: flex; align-items: flex-end; justify-content: center;">
                ${hasPlant ? `
                    <!-- Potted Plant Object -->
                    <div style="position: absolute; left: 15px; bottom: 85px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.4));">
                        <svg width="60" height="90" viewBox="0 0 60 90">
                            <!-- Pot -->
                            <polygon points="10,50 50,50 42,90 18,90" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
                            <rect x="6" y="44" width="48" height="8" rx="2" fill="#e2e8f0"/>
                            <!-- Plant Leaves -->
                            <path d="M 30 45 Q 10 20 0 25 Q 15 40 30 45 Z" fill="#16a34a"/>
                            <path d="M 30 45 Q 20 5 30 0 Q 38 20 30 45 Z" fill="#22c55e"/>
                            <path d="M 30 45 Q 50 15 60 22 Q 45 38 30 45 Z" fill="#15803d"/>
                        </svg>
                    </div>
                ` : ''}

                ${hasLaptop ? `
                    <!-- Laptop Object -->
                    <div style="position: absolute; right: 40px; bottom: 85px; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5));">
                        <svg width="110" height="80" viewBox="0 0 110 80">
                            <!-- Open Screen -->
                            <rect x="15" y="0" width="80" height="55" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
                            <rect x="20" y="5" width="70" height="45" rx="2" fill="#0284c7"/>
                            <text x="30" y="30" fill="#ffffff" font-size="10" font-family="sans-serif" font-weight="bold">SMART AI</text>
                            <!-- Keyboard Base -->
                            <polygon points="0,58 110,58 100,75 10,75" fill="#e2e8f0"/>
                            <polygon points="10,60 100,60 92,72 18,72" fill="#94a3b8"/>
                        </svg>
                    </div>
                ` : ''}

                ${hasDesk ? `
                    <!-- Teacher Desk -->
                    <svg width="440" height="100" viewBox="0 0 440 100" style="filter: drop-shadow(0 10px 15px rgba(0,0,0,0.6));">
                        <!-- Table Top -->
                        <polygon points="0,0 440,0 420,30 20,30" fill="#78350f"/>
                        <rect x="20" y="25" width="400" height="15" fill="#451a03"/>
                        <!-- Legs -->
                        <rect x="40" y="40" width="20" height="60" fill="#292524"/>
                        <rect x="380" y="40" width="20" height="60" fill="#292524"/>
                        <rect x="60" y="40" width="320" height="40" fill="#1c1917" opacity="0.5"/>
                    </svg>
                ` : ''}
            </div>
        `;
    } else {
        deskOverlay.classList.add('hidden');
    }

    updateUIState();
}

// Update Active UI States
function updateUIState() {
    // Current Gesture Title
    const poseIcons = {
        idle: 'IDLE 🧍',
        wave: 'WAVING 👋',
        point_up: 'POINTING UP ☝️',
        explain: 'EXPLAINING 🪄',
        read: 'READING 📖',
        laptop_desk: 'WORKING AT DESK 💻',
        backpack_pose: 'READY WITH BACKPACK 🎒',
        thumbs_up: 'THUMBS UP 👍',
        walk: 'WALKING 🚶',
        write: 'WRITING ON BOARD 🖊️'
    };
    currentGestureName.textContent = poseIcons[state.pose] || state.pose.toUpperCase();

    // Equipped Objects Summary
    const activeObjects = [];
    if (state.objects.book || state.pose === 'read' || state.pose === 'explain') activeObjects.push('Book 📘');
    if (state.objects.pointer || state.pose === 'explain') activeObjects.push('Pointer 🪄');
    if (state.objects.pen || state.pose === 'write') activeObjects.push('Pen 🖊️');
    if (state.objects.laptop || state.pose === 'laptop_desk') activeObjects.push('Laptop 💻');
    if (state.objects.backpack || state.pose === 'backpack_pose') activeObjects.push('Backpack 🎒');
    if (state.objects.plant) activeObjects.push('Plant 🪴');
    if (state.objects.desk || state.pose === 'laptop_desk') activeObjects.push('Desk 🪑');

    equippedSummaryList.textContent = activeObjects.length > 0 ? activeObjects.join(', ') : 'None';

    // Update Object Button Active States
    document.querySelectorAll('.obj-btn[data-obj]').forEach(btn => {
        const objKey = btn.getAttribute('data-obj');
        if (state.objects[objKey]) {
            btn.classList.add('equipped');
        } else {
            btn.classList.remove('equipped');
        }
    });

    // Update Pose Button Active States
    document.querySelectorAll('.pose-btn').forEach(btn => {
        if (btn.getAttribute('data-pose') === state.pose) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Update Expression Button Active States
    document.querySelectorAll('.expr-btn').forEach(btn => {
        if (btn.getAttribute('data-expr') === state.expression) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Speak Functionality with Lip Sync
function speak(text, onEndCallback = null) {
    if (!('speechSynthesis' in window)) {
        if (onEndCallback) onEndCallback();
        return;
    }

    window.speechSynthesis.cancel();
    state.isSpeaking = true;

    // Start mouth animation loop
    if (state.talkInterval) clearInterval(state.talkInterval);
    state.talkInterval = setInterval(() => {
        state.talkFrame++;
        renderCharacter();
    }, 150);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.05;

    // Try to pick a natural male voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('David') || v.name.includes('Male')) && v.lang.startsWith('en'));
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => {
        state.isSpeaking = false;
        if (state.talkInterval) clearInterval(state.talkInterval);
        renderCharacter();
        if (onEndCallback) onEndCallback();
    };

    utterance.onerror = () => {
        state.isSpeaking = false;
        if (state.talkInterval) clearInterval(state.talkInterval);
        renderCharacter();
        if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(utterance);
}

// Whiteboard Content Updates
function updateWhiteboard(title, contentHTML, topicName = "Educational Presentation") {
    document.getElementById('boardTopic').textContent = `Topic: ${topicName}`;
    const boardContent = document.getElementById('boardContent');
    boardContent.innerHTML = `
        <div class="active-presentation">
            <h3>${title}</h3>
            ${contentHTML}
        </div>
    `;
}

// Natural Language Command Processing Engine
function processCommand(rawText) {
    const text = rawText.toLowerCase().trim();
    const speechStatus = document.getElementById('speechStatus');
    speechStatus.textContent = `Processing: "${rawText}"`;

    let responseSpeech = "";
    let whiteboardTitle = "";
    let whiteboardHTML = "";

    // 1. Objects Detection in Command
    let objectEquippedInCmd = false;

    if (text.includes('book') || text.includes('notebook')) {
        state.objects.book = true;
        objectEquippedInCmd = true;
    }
    if (text.includes('pointer') || text.includes('stick')) {
        state.objects.pointer = true;
        objectEquippedInCmd = true;
    }
    if (text.includes('pen') || text.includes('marker') || text.includes('write')) {
        state.objects.pen = true;
        objectEquippedInCmd = true;
    }
    if (text.includes('laptop') || text.includes('computer')) {
        state.objects.laptop = true;
        objectEquippedInCmd = true;
    }
    if (text.includes('backpack') || text.includes('bag')) {
        state.objects.backpack = true;
        objectEquippedInCmd = true;
    }
    if (text.includes('plant') || text.includes('pot') || text.includes('flower')) {
        state.objects.plant = true;
        objectEquippedInCmd = true;
    }
    if (text.includes('desk') || text.includes('table')) {
        state.objects.desk = true;
        objectEquippedInCmd = true;
    }

    if (text.includes('clear') || text.includes('remove all') || text.includes('reset objects')) {
        for (let k in state.objects) state.objects[k] = false;
        responseSpeech = "All accessories cleared!";
        state.pose = 'idle';
        renderCharacter();
        speak(responseSpeech);
        return;
    }

    // 2. Pose & Action Detection
    if (text.includes('teacher teaches') || text.includes('teacher teach') || text.includes('teaches') || text.includes('teach') || text.includes('explain') || text.includes('lesson') || text.includes('math') || text.includes('science')) {
        state.pose = 'teach_board';
        state.expression = 'happy';
        state.objects.pointer = true;
        state.objects.book = true;

        if (text.includes('math')) {
            responseSpeech = "Taking my book and pointer stick, turning to the board! Let's solve quadratic equations: X equals negative B plus minus square root of B squared minus 4 AC over 2 A!";
            whiteboardTitle = "📐 Mathematics: Quadratic Formula";
            whiteboardHTML = `
                <p style="font-size: 1.2rem; color: #00e5ff; font-weight: bold; margin: 8px 0;">x = [-b ± √(b² - 4ac)] / (2a)</p>
                <ul>
                    <li>1. Identify coefficients a, b, and c</li>
                    <li>2. Calculate discriminant Δ = b² - 4ac</li>
                    <li>3. Find real or complex roots</li>
                </ul>
            `;
        } else if (text.includes('science') || text.includes('physics')) {
            responseSpeech = "Equipping my book and pointer stick, turning to the board! In physics, Force equals Mass times Acceleration!";
            whiteboardTitle = "🔬 Physics: Newton's Second Law";
            whiteboardHTML = `
                <p style="font-size: 1.2rem; color: #fbbf24; font-weight: bold; margin: 8px 0;">F = m × a</p>
                <ul>
                    <li><strong>F</strong> = Net Force (Newtons, N)</li>
                    <li><strong>m</strong> = Mass (Kilograms, kg)</li>
                    <li><strong>a</strong> = Acceleration (m/s²)</li>
                </ul>
            `;
        } else {
            responseSpeech = "Equipping my book and pointer stick! Turning towards the board to teach today's class lesson!";
            whiteboardTitle = "👨‍🏫 Teacher's Board Presentation";
            whiteboardHTML = `
                <p style="font-size: 1.1rem; color: #00e5ff; font-weight: bold;">Topic: Interactive Voice AI Lesson</p>
                <ul>
                    <li>✨ Book 📘 and Pointer Stick 🪄 Equipped</li>
                    <li>✨ Teacher turned towards board</li>
                    <li>✨ Interactive student Q&A active</li>
                </ul>
            `;
        }
    } else if (text.includes('wave') || text.includes('hi') || text.includes('hello') || text.includes('hey')) {
        state.pose = 'read';
        state.expression = 'focused';
        state.objects.book = true;
        responseSpeech = "Reading from chapter 4 page 12. Knowledge is power!";
        whiteboardTitle = "📖 Chapter Reading";
        whiteboardHTML = `<p><em>"The secret of getting ahead is getting started."</em> - Mark Twain</p>`;
    } else if (text.includes('write') || text.includes('pen') || text.includes('draw')) {
        state.pose = 'write';
        state.expression = 'focused';
        state.objects.pen = true;
        responseSpeech = "Writing down key highlights on the board.";
        whiteboardTitle = "🖊️ Whiteboard Notes";
        whiteboardHTML = `<p>Writing notes: Step 1 • Step 2 • Step 3 • Conclusion</p>`;
    } else if (text.includes('sit') || text.includes('laptop') || text.includes('desk') || text.includes('type') || text.includes('table')) {
        state.pose = 'laptop_desk';
        state.expression = 'happy';
        state.objects.laptop = true;
        state.objects.desk = true;
        responseSpeech = "Sitting at my desk and typing on my laptop!";
        whiteboardTitle = "💻 Computer Lab Workspace";
        whiteboardHTML = `<p>Preparing lecture notes, digital slides, and interactive programming code!</p>`;
    } else if (text.includes('backpack') || text.includes('bag') || text.includes('ready')) {
        state.pose = 'backpack_pose';
        state.expression = 'happy';
        state.objects.backpack = true;
        responseSpeech = "Got my backpack ready for school!";
        whiteboardTitle = "🎒 Ready for Class";
        whiteboardHTML = `<p>All textbooks, stationery, and assignments packed.</p>`;
    } else if (text.includes('thumb') || text.includes('good') || text.includes('great') || text.includes('awesome') || text.includes('yes')) {
        state.pose = 'thumbs_up';
        state.expression = 'happy';
        responseSpeech = "Great job! Keep up the fantastic effort!";
        whiteboardTitle = "👍 Great Job!";
        whiteboardHTML = `<p>Excellent work on completing the assignment!</p>`;
    } else if (text.includes('walk') || text.includes('run')) {
        state.pose = 'walk';
        state.expression = 'happy';
        responseSpeech = "Walking across the classroom floor.";
        whiteboardTitle = "🚶 Active Classroom";
        whiteboardHTML = `<p>Teacher is walking to inspect student projects.</p>`;
    } else if (text.includes('surprised') || text.includes('wow') || text.includes('amazing')) {
        state.expression = 'surprised';
        responseSpeech = "Wow, that is remarkable insight!";
    } else if (text.includes('sad') || text.includes('sorry')) {
        state.expression = 'sad';
        responseSpeech = "Oh no, let's review that problem together.";
    } else if (text.includes('nervous') || text.includes('hard')) {
        state.expression = 'nervous';
        responseSpeech = "Phew, that was a tough question, but we can do it!";
    } else if (objectEquippedInCmd) {
        responseSpeech = "Equipped requested objects directly!";
    } else {
        // Fallback response for arbitrary user speech
        responseSpeech = `I heard: "${rawText}". I am ready for your next command!`;
        whiteboardTitle = "💬 Student Query";
        whiteboardHTML = `<p>User said: <em>"${rawText}"</em></p>`;
    }

    renderCharacter();
    if (whiteboardTitle) updateWhiteboard(whiteboardTitle, whiteboardHTML);
    speak(responseSpeech);
}

// Setup Event Listeners & UI Controls
function initUIControls() {
    // Mic Button Toggle
    const micBtn = document.getElementById('micButton');
    const speechStatus = document.getElementById('speechStatus');
    const speechTranscript = document.getElementById('speechTranscript');

    if (recognition) {
        recognition.onstart = () => {
            state.isListening = true;
            micBtn.classList.add('listening');
            speechStatus.textContent = "Listening... Speak your command now!";
        };

        recognition.onend = () => {
            if (state.isListening) {
                try { recognition.start(); } catch(e){}
            } else {
                micBtn.classList.remove('listening');
                speechStatus.textContent = "Click Microphone or Press Space to speak commands";
            }
        };

        recognition.onresult = (event) => {
            let interim = '';
            let final = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const trans = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    final += trans;
                } else {
                    interim += trans;
                }
            }

            if (final) {
                speechTranscript.innerHTML = `<span style="color:#00e5ff; font-weight:600;">"${final}"</span>`;
                processCommand(final);
            } else if (interim) {
                speechTranscript.innerHTML = `<span class="transcript-placeholder">"${interim}..."</span>`;
            }
        };

        recognition.onerror = (e) => {
            console.warn("Speech Recognition Error:", e.error);
            speechStatus.textContent = `Voice Status: ${e.error}. Click mic to restart.`;
        };

        micBtn.addEventListener('click', () => {
            if (state.isListening) {
                state.isListening = false;
                recognition.stop();
            } else {
                recognition.start();
            }
        });
    } else {
        speechStatus.textContent = "Web Speech API not supported on this browser. Use text input below.";
    }

    // Keyboard Spacebar Shortcut for Mic Toggle
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT') {
            e.preventDefault();
            micBtn.click();
        }
    });

    // Form Text Command Submit
    document.getElementById('text-command-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('commandInput');
        if (input.value.trim()) {
            speechTranscript.innerHTML = `<span style="color:#00e5ff; font-weight:600;">"${input.value}"</span>`;
            processCommand(input.value);
            input.value = '';
        }
    });

    // Object Toggle Buttons
    document.querySelectorAll('.obj-btn[data-obj]').forEach(btn => {
        btn.addEventListener('click', () => {
            const objKey = btn.getAttribute('data-obj');
            state.objects[objKey] = !state.objects[objKey];
            
            // Auto adjust pose if desk or laptop selected
            if (objKey === 'desk' || objKey === 'laptop') {
                if (state.objects.desk || state.objects.laptop) {
                    state.pose = 'laptop_desk';
                }
            } else if (objKey === 'pointer' || objKey === 'book') {
                if (state.objects.pointer && state.objects.book) {
                    state.pose = 'explain';
                }
            }

            renderCharacter();
        });
    });

    // Clear Objects Button
    document.getElementById('btn-clear-objects').addEventListener('click', () => {
        for (let k in state.objects) state.objects[k] = false;
        state.pose = 'idle';
        renderCharacter();
    });

    // Pose Buttons
    document.querySelectorAll('.pose-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            state.pose = btn.getAttribute('data-pose');
            renderCharacter();
        });
    });

    // Expression Buttons
    document.querySelectorAll('.expr-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            state.expression = btn.getAttribute('data-expr');
            renderCharacter();
        });
    });
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    renderCharacter();
    initUIControls();
    // Warm up speech synthesis voices
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
    }
});
