// Common languages supported by Google Translate
const languages = {
    "ar": "Arabic",
    "zh-CN": "Chinese (Simplified)",
    "zh-TW": "Chinese (Traditional)",
    "en": "English",
    "fr": "French",
    "de": "German",
    "hi": "Hindi",
    "it": "Italian",
    "ja": "Japanese",
    "ko": "Korean",
    "pt": "Portuguese",
    "ru": "Russian",
    "es": "Spanish",
    "tr": "Turkish",
    "ur": "Urdu"
};

// DOM Elements
const sourceLangSelect = document.getElementById('source-lang');
const targetLangSelect = document.getElementById('target-lang');
const sourceText = document.getElementById('source-text');
const targetText = document.getElementById('target-text');
const translateBtn = document.getElementById('translate-btn');
const swapBtn = document.getElementById('swap-lang-btn');
const clearBtn = document.getElementById('clear-btn');
const copyBtn = document.getElementById('copy-btn');
const ttsBtn = document.getElementById('tts-btn');
const micBtn = document.getElementById('mic-btn');
const themeToggle = document.getElementById('theme-toggle');
const charCurrent = document.getElementById('char-current');
const loadingSpinner = document.getElementById('loading-spinner');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

// State
let isRecording = false;
let recognition = null;
let history = [];
try {
    history = JSON.parse(localStorage.getItem('translationHistory')) || [];
    if (!Array.isArray(history)) history = [];
} catch (e) {
    history = [];
}

// Initialize
function init() {
    populateLanguages();
    loadTheme();
    renderHistory();
    setupSpeechRecognition();
    updateSwapButtonState();
    setup3DTilt();
    
    // Event Listeners
    translateBtn.addEventListener('click', handleTranslate);
    swapBtn.addEventListener('click', handleSwap);
    clearBtn.addEventListener('click', () => {
        sourceText.value = '';
        targetText.value = '';
        updateCharCount();
    });
    copyBtn.addEventListener('click', handleCopy);
    ttsBtn.addEventListener('click', handleTTS);
    micBtn.addEventListener('click', toggleMic);
    themeToggle.addEventListener('click', toggleTheme);
    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        saveHistory();
        renderHistory();
    });
    sourceText.addEventListener('input', updateCharCount);

    // Auto-translate and update swap button state on language changes
    sourceLangSelect.addEventListener('change', () => {
        updateSwapButtonState();
        if (sourceText.value.trim()) {
            handleTranslate();
        }
    });
    targetLangSelect.addEventListener('change', () => {
        if (sourceText.value.trim()) {
            handleTranslate();
        }
    });

    // Auto translate on Enter (optional, but good UX)
    // sourceText.addEventListener('keydown', (e) => {
    //     if (e.key === 'Enter' && e.ctrlKey) {
    //         handleTranslate();
    //     }
    // });
}

// Populate language dropdowns
function populateLanguages() {
    Object.entries(languages).forEach(([code, name]) => {
        const option1 = document.createElement('option');
        option1.value = code;
        option1.textContent = name;
        
        // Don't add to source if auto is present, wait, we do add to source so user can pick
        sourceLangSelect.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = code;
        option2.textContent = name;
        // Default target to Spanish
        if(code === 'es') option2.selected = true;
        targetLangSelect.appendChild(option2);
    });
}

// Update Character Count
function updateCharCount() {
    const length = sourceText.value.length;
    charCurrent.textContent = length;
    if (length > 5000) {
        sourceText.value = sourceText.value.substring(0, 5000);
        charCurrent.textContent = 5000;
    }
}

// Handle Translation
async function handleTranslate() {
    const text = sourceText.value.trim();
    if (!text) return;

    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;

    // Show loading
    loadingSpinner.classList.remove('hidden');
    targetText.value = '';

    try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                source_lang: sourceLang,
                target_lang: targetLang
            })
        });

        const data = await response.json();

        if (data.success) {
            targetText.value = data.translated_text;
            addToHistory(text, data.translated_text, sourceLang, targetLang);
        } else {
            targetText.value = "Error: " + data.error;
        }
    } catch (error) {
        console.error("Translation failed:", error);
        targetText.value = "An error occurred while connecting to the server.";
    } finally {
        loadingSpinner.classList.add('hidden');
    }
}

// Swap Languages
function handleSwap() {
    if (sourceLangSelect.value === 'auto') return; // Cannot swap 'auto' to target

    const sourcePanel = document.querySelector('.source-panel');
    const targetPanel = document.querySelector('.target-panel');
    
    if (sourcePanel && targetPanel) {
        sourcePanel.classList.add('swapping-left');
        targetPanel.classList.add('swapping-right');
    }

    const tempLang = sourceLangSelect.value;
    const tempText = sourceText.value;

    // Wait for the panels to be separated at the midpoint of the animation before swapping text/langs
    setTimeout(() => {
        sourceLangSelect.value = targetLangSelect.value;
        targetLangSelect.value = tempLang;

        sourceText.value = targetText.value;
        targetText.value = tempText;

        updateCharCount();
        updateSwapButtonState();

        if (sourceText.value.trim()) {
            handleTranslate();
        }
    }, 300);

    // Remove animation classes after swap animation completes
    setTimeout(() => {
        if (sourcePanel && targetPanel) {
            sourcePanel.classList.remove('swapping-left');
            targetPanel.classList.remove('swapping-right');
        }
    }, 650);
}

// Update Swap Button Visual and Interaction State
function updateSwapButtonState() {
    if (sourceLangSelect.value === 'auto') {
        swapBtn.style.opacity = '0.5';
        swapBtn.style.pointerEvents = 'none';
        swapBtn.style.cursor = 'not-allowed';
    } else {
        swapBtn.style.opacity = '1';
        swapBtn.style.pointerEvents = 'auto';
        swapBtn.style.cursor = 'pointer';
    }
}

// Handle Copy
function handleCopy() {
    if (!targetText.value) return;
    navigator.clipboard.writeText(targetText.value).then(() => {
        const icon = copyBtn.querySelector('i');
        icon.className = 'fa-solid fa-check';
        setTimeout(() => {
            icon.className = 'fa-regular fa-copy';
        }, 2000);
    });
}

// Handle Text-to-Speech
function handleTTS() {
    if (!targetText.value) return;
    if (!('speechSynthesis' in window)) {
        alert("Text-to-speech is not supported in this browser.");
        return;
    }

    // Toggle speech if already speaking
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
        ttsBtn.classList.remove('mic-active');
        return;
    }

    // Cancel any previous speech synthesis queue
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(targetText.value);
    utterance.lang = targetLangSelect.value;
    
    utterance.onstart = () => {
        ttsBtn.classList.add('mic-active'); // Reusing the pulse animation
    };
    
    utterance.onend = () => {
        ttsBtn.classList.remove('mic-active');
    };
    
    utterance.onerror = () => {
        ttsBtn.classList.remove('mic-active');
    };

    speechSynthesis.speak(utterance);
}

// Setup Speech Recognition
function setupSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            isRecording = true;
            micBtn.classList.add('mic-active');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            sourceText.value += (sourceText.value ? ' ' : '') + transcript;
            updateCharCount();
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
            isRecording = false;
            micBtn.classList.remove('mic-active');
            
            if (event.error === 'not-allowed') {
                alert("Microphone access is blocked! Please click the lock icon in your browser's address bar and allow Microphone access.");
            } else if (event.error === 'no-speech') {
                // Ignore silent no-speech errors
            } else {
                alert("Microphone error: " + event.error);
            }
        };

        recognition.onend = () => {
            isRecording = false;
            micBtn.classList.remove('mic-active');
        };
    } else {
        micBtn.style.display = 'none'; // Hide if not supported
    }
}

function toggleMic() {
    if (!recognition) return;
    
    if (isRecording) {
        recognition.stop();
    } else {
        // Set recognition language based on source select
        const lang = sourceLangSelect.value === 'auto' ? 'en-US' : sourceLangSelect.value;
        recognition.lang = lang;
        recognition.start();
    }
}

// Theme Handling
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    
    const icon = themeToggle.querySelector('i');
    icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.querySelector('i').className = 'fa-solid fa-sun';
    }
}

// HTML escaping helper to prevent XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// History Handling
function addToHistory(original, translated, from, to) {
    const item = {
        id: Date.now(),
        original,
        translated,
        from: from === 'auto' ? 'Auto' : languages[from] || from,
        to: languages[to] || to
    };
    
    // Add to beginning
    history.unshift(item);
    
    // Keep only last 10
    if (history.length > 10) {
        history.pop();
    }
    
    saveHistory();
    renderHistory();
}

function saveHistory() {
    localStorage.setItem('translationHistory', JSON.stringify(history));
}

function renderHistory() {
    historyList.innerHTML = '';
    
    if (history.length === 0) {
        historyList.innerHTML = '<li class="history-item" style="text-align:center; color: var(--icon-color)">No history yet.</li>';
        return;
    }

    history.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        
        const cleanFrom = escapeHTML(item.from);
        const cleanTo = escapeHTML(item.to);
        const displayOrig = item.original.length > 50 ? item.original.substring(0, 50) + '...' : item.original;
        const displayTrans = item.translated.length > 50 ? item.translated.substring(0, 50) + '...' : item.translated;
        
        li.innerHTML = `
            <div class="history-meta">${cleanFrom} → ${cleanTo}</div>
            <div class="history-texts">
                <span class="orig">${escapeHTML(displayOrig)}</span>
                <span class="trans">${escapeHTML(displayTrans)}</span>
            </div>
        `;
        
        li.addEventListener('click', () => {
            sourceText.value = item.original;
            targetText.value = item.translated;
            updateCharCount();
        });
        
        historyList.appendChild(li);
    });
}

// Setup 3D Tilt Effect on the Translator Box (Desktop only)
function setup3DTilt() {
    const card = document.querySelector('.translator-box');
    if (!card) return;

    card.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 800) {
            card.style.transform = '';
            return;
        }

        const rect = card.getBoundingClientRect();
        const cardX = rect.left + rect.width / 2;
        const cardY = rect.top + rect.height / 2;

        const mouseX = e.clientX - cardX;
        const mouseY = e.clientY - cardY;

        // Calculate rotation based on offset from card center (max 8 degrees)
        const rotateX = -(mouseY / (rect.height / 2)) * 8;
        const rotateY = (mouseX / (rect.width / 2)) * 8;

        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
}

// Start app
document.addEventListener('DOMContentLoaded', init);
