"use strict";

// ==========================================
// រួមគ្នាជារៀងរហូត - MAIN JAVASCRIPT
// ==========================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

// ==========================================
// 0. BACKGROUND MUSIC (bgMusic + musicBtn)
// ==========================================

const bgMusic = $("#bgMusic");
const musicBtn = $("#musicBtn");
const TARGET_VOLUME = 0.45;
const AUDIO_SOURCES = [
    "music/Happy%20New%20Year.mp3",
    "music/Happy.mp3"
];

let audioSourceIndex = 0;
let volumeFadeTimer = null;
let scrollLockDepth = 0;

function lockBodyScroll() {
    scrollLockDepth += 1;
    document.body.style.overflow = "hidden";
}

function unlockBodyScroll() {
    scrollLockDepth = Math.max(0, scrollLockDepth - 1);
    if (scrollLockDepth === 0) {
        document.body.style.overflow = "";
    }
}

function syncMusicButton() {
    if (!musicBtn || !bgMusic) return;
    const isPlaying = !bgMusic.paused && !bgMusic.ended;
    musicBtn.classList.toggle("is-playing", isPlaying);
    musicBtn.classList.toggle("is-on", isPlaying);
    musicBtn.setAttribute("aria-pressed", String(isPlaying));
    musicBtn.textContent = isPlaying ? "♫ Sound On" : "♪ Sound Off";
}

function fadeInVolume(target = TARGET_VOLUME, step = 0.03, intervalMs = 120) {
    if (!bgMusic) return;

    clearInterval(volumeFadeTimer);
    bgMusic.muted = false;
    bgMusic.volume = 0;

    volumeFadeTimer = setInterval(() => {
        if (bgMusic.paused) {
            clearInterval(volumeFadeTimer);
            volumeFadeTimer = null;
            return;
        }

        const nextVolume = Math.min(target, bgMusic.volume + step);
        bgMusic.volume = nextVolume;

        if (nextVolume >= target) {
            clearInterval(volumeFadeTimer);
            volumeFadeTimer = null;
        }
    }, intervalMs);
}

function logAudioDiagnostics(label = "Audio state") {
    if (!bgMusic) return;
    console.warn(label, {
        currentSrc: bgMusic.currentSrc || bgMusic.src,
        readyState: bgMusic.readyState,
        networkState: bgMusic.networkState,
        errorCode: bgMusic.error ? bgMusic.error.code : null,
        muted: bgMusic.muted,
        volume: bgMusic.volume
    });
}

async function playMusic() {
    if (!bgMusic) return;

    bgMusic.muted = false;
    if (!bgMusic.getAttribute("src")) {
        bgMusic.src = AUDIO_SOURCES[audioSourceIndex];
        bgMusic.load();
    }

    try {
        await bgMusic.play();
        fadeInVolume(TARGET_VOLUME);
    } catch (err) {
        logAudioDiagnostics(`Audio play failed (${err.name}): ${err.message}`);

        if (audioSourceIndex + 1 < AUDIO_SOURCES.length && bgMusic.readyState === 0) {
            audioSourceIndex += 1;
            bgMusic.src = AUDIO_SOURCES[audioSourceIndex];
            bgMusic.load();
            try {
                await bgMusic.play();
                fadeInVolume(TARGET_VOLUME);
            } catch (fallbackErr) {
                logAudioDiagnostics(`Fallback play failed (${fallbackErr.name}): ${fallbackErr.message}`);
            }
        }
    }
    syncMusicButton();
}

function pauseMusic() {
    if (!bgMusic) return;
    clearInterval(volumeFadeTimer);
    volumeFadeTimer = null;
    bgMusic.pause();
    syncMusicButton();
}

bgMusic?.addEventListener("error", () => {
    logAudioDiagnostics("Failed to load audio");

    if (audioSourceIndex + 1 < AUDIO_SOURCES.length) {
        audioSourceIndex += 1;
        bgMusic.src = AUDIO_SOURCES[audioSourceIndex];
        bgMusic.load();
        return;
    }

    if (musicBtn) {
        musicBtn.textContent = "♪ No Audio";
        musicBtn.disabled = true;
        musicBtn.setAttribute("aria-pressed", "false");
    }
});

bgMusic?.addEventListener("play", syncMusicButton);
bgMusic?.addEventListener("pause", syncMusicButton);

musicBtn?.addEventListener("click", () => {
    if (!bgMusic) return;
    if (bgMusic.paused) {
        playMusic();
    } else {
        pauseMusic();
    }
});

// ==========================================
// 1. START CELEBRATION
// ==========================================

$("#startBtn")?.addEventListener("click", () => {
    if (bgMusic && bgMusic.readyState === 0) {
        bgMusic.load();
    }

    $("#welcome")?.classList.add("hide");
    $("#welcome")?.setAttribute("aria-hidden", "true");

    loadGifts();
    celebrateHearts(30);
    playMusic();
});

// ==========================================
// 2. LOADING SCREEN
// ==========================================

window.addEventListener("load", () => {
    setTimeout(() => {
        const loader = $("#loader");
        if (!loader) return;

        loader.style.opacity = "0";
        loader.style.pointerEvents = "none";
        setTimeout(() => loader.remove(), 750);
    }, 500);
});

// ==========================================
// 3. COUNTDOWN
// ==========================================

const targetDate = new Date("2027-01-01T00:00:00+07:00").getTime();
let midnightShown = false;
let countdownTimer = null;

function updateCountdown() {
    const remaining = targetDate - Date.now();

    const days = Math.max(0, Math.floor(remaining / 86400000));
    const hours = Math.max(0, Math.floor((remaining % 86400000) / 3600000));
    const minutes = Math.max(0, Math.floor((remaining % 3600000) / 60000));
    const seconds = Math.max(0, Math.floor((remaining % 60000) / 1000));

    const daysEl = $("#days");
    const hoursEl = $("#hours");
    const minutesEl = $("#minutes");
    const secondsEl = $("#seconds");

    const fmt = (val, len) => (typeof window.ftToKhmerDigits === "function"
        ? window.ftToKhmerDigits(val, len)
        : String(val).padStart(len, "0"));

    if (daysEl) daysEl.textContent = fmt(days, 3);
    if (hoursEl) hoursEl.textContent = fmt(hours, 2);
    if (minutesEl) minutesEl.textContent = fmt(minutes, 2);
    if (secondsEl) secondsEl.textContent = fmt(seconds, 2);

    if (remaining <= 0) {
        const statusEl = $("#countdownStatus");
        if (statusEl) {
            statusEl.textContent = "\u179f\u17bb\u1797\u1798\u1784\u17d2\u1782\u179b\u1786\u17d2\u1793\u17b6\u17c6\u1790\u17d2\u1798\u17b8 \u17e2\u17e0\u17e2\u17e7 \u00b7 \u179a\u17bd\u1798\u1782\u17d2\u1793\u17b6\u1787\u17b6\u179a\u17c0\u1784\u179a\u17a0\u17bc\u178f";
        }

        if (countdownTimer) {
            clearInterval(countdownTimer);
            countdownTimer = null;
        }

        if (!midnightShown) {
            midnightShown = true;
            launchMidnight();
        }
    }
}

updateCountdown();
countdownTimer = setInterval(updateCountdown, 1000);

// ==========================================
// 4. GIFTS — កាដូជាភាសាខ្មែរ
// ==========================================

const gifts = [
    {
        box_number: 1,
        name: "កាដូពិតសម្រាប់អូន 🎁",
        description: "កាដូដែលបងបានរើសទិញដោយផ្ទាល់សម្រាប់អូន។",
        message: "បងមានកាដូពិតៗដែលទិញទុកឱ្យអូនរួចហើយ។ ឥឡូវនេះវាកំពុងរង់ចាំតែថ្ងៃដែលអូនមកទទួលប៉ុណ្ណោះ។ បងសង្ឃឹមថា អូននឹងចូលចិត្តកាដូនេះ ហើយញញឹមដោយក្តីស្រឡាញ់ពេលបានទទួលពីបង។ ❤️"
    },
    {
        box_number: 2,
        name: "ស្នាមញញឹមរបស់អូន 🌷",
        description: "រឿងតូចៗដែលបងចង់ឃើញរាល់ថ្ងៃ។",
        message: "បងចូលចិត្តឃើញអូនញញឹមណាស់។ បងសង្ឃឹមថា អូននឹងជួបតែរឿងល្អៗ មានកម្លាំងចិត្តក្នុងការធ្វើអ្វីដែលអូនស្រឡាញ់ ហើយកុំភ្លេចមើលថែខុសភាពផងណា អូនជាមនុស្សរឹងមាំបំផុតសម្រាប់បង🥰"
    },
    {
        box_number: 3,
        name: "ក្តីស្រមៃរបស់យើង 💍",
        description: "អនាគតមួយដែលបងតែងតែស្រមៃចង់ឃើញ",
        message: "បងមិនចង់បានតែពេលវេលាល្អៗជាមួយអូននៅថ្ងៃនេះទេ បងក៏សង្ឃឹមថានឹងបានចែករំលែកថ្ងៃល្អៗជាច្រើនទៀតជាមួយអូននៅថ្ងៃខាងមុខ។ បងចង់ឃើញយើងទាំងពីររីកចម្រើន គាំទ្រគ្នា យល់ចិត្តគ្នា និងកសាងអនាគតរៀបការជាមួយគ្នាដ៏កក់ក្ដៅមួយជាមួយគ្នា បងស្រឡាញ់អូន Kannyka ❤️"
    }
];

let activeGiftModal = null;

function closeGiftModal() {
    if (!activeGiftModal) return;
    activeGiftModal.remove();
    activeGiftModal = null;
    unlockBodyScroll();
}

function loadGifts() {
    const grid = $("#giftGrid");
    if (!grid) return;

    grid.replaceChildren();

    gifts.forEach((gift) => {
        const button = document.createElement("button");
        button.className = "gift-box";
        button.type = "button";

        const icon = document.createElement("span");
        icon.className = "gift-icon";
        icon.textContent = "🎁";

        const title = document.createElement("strong");
        title.textContent = gift.box_number === 1 ? "កាដូផ្ទាល់ពីបេះដូង" : "កាដូអាថ៌កំបាំង " + gift.box_number;

        const subtitle = document.createElement("small");
        subtitle.textContent = "ចុចដើម្បីមើល";

        button.append(icon, title, subtitle);

        button.addEventListener("click", () => {
            showGiftModal(gift);
            button.classList.add("opened");
            icon.textContent = "💝";
            subtitle.textContent = "បើកដោយស្នេហ៍ ❤️";
        });

        grid.append(button);
    });
}

function showGiftModal(gift) {
    closeGiftModal();

    const modal = document.createElement("div");
    modal.className = "gift-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    const card = document.createElement("div");
    card.className = "gift-modal-card";

    const close = document.createElement("button");
    close.className = "gift-modal-close";
    close.type = "button";
    close.setAttribute("aria-label", "Close gift modal");
    close.textContent = "×";

    const heart = document.createElement("div");
    heart.className = "gift-modal-heart";
    heart.textContent = "❤️";

    const title = document.createElement("h2");
    title.textContent = gift.name;

    const description = document.createElement("p");
    description.textContent = gift.description;

    const message = document.createElement("p");
    message.className = "gift-romantic-message";
    message.textContent = gift.message;

    close.addEventListener("click", closeGiftModal);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeGiftModal();
    });

    /* FT_GIFT_INPUT_BOX */
    const isLockedGift1 = Boolean(gift && gift.box_number === 1);
    const hiddenTitleText = "កាដូសម្ងាត់សម្រាប់ម្ចាស់ពិត 🔒";
    const hiddenDescText = "បញ្ចូលពាក្យសម្ងាត់ដើម្បីបើកមើលកាដូនេះ។";

    if (isLockedGift1) {
        title.textContent = hiddenTitleText;
        description.textContent = hiddenDescText;
        message.style.display = "none";
        message.style.filter = "blur(8px)";
        message.style.opacity = "0";
    }

    const triggerBoom = (originEl) => {
        const rect = originEl && originEl.getBoundingClientRect
            ? originEl.getBoundingClientRect()
            : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        if (originEl && originEl.animate) {
            originEl.animate([
                { transform: "scale(1)", boxShadow: "var(--shadow-lg), 0 0 100px var(--pink-glow)" },
                { transform: "scale(1.035)", boxShadow: "0 0 130px rgba(255, 110, 168, 0.72)" },
                { transform: "scale(1)", boxShadow: "var(--shadow-lg), 0 0 100px var(--pink-glow)" }
            ], { duration: 680, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        }

        const canvas = document.createElement("canvas");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        Object.assign(canvas.style, {
            position: "fixed",
            inset: "0",
            width: "100vw",
            height: "100vh",
            pointerEvents: "none",
            zIndex: "10062"
        });
        document.body.append(canvas);
        const ctx = canvas.getContext("2d");

        const palette = ["#ff4d8d", "#ff9ebb", "#ffd166", "#c084fc", "#fff0f6", "#ff7eb6"];
        const sparks = Array.from({ length: 95 }, (_, i) => {
            const angle = (Math.PI * 2 * i) / 95 + (Math.random() - 0.5) * 0.35;
            const speed = 3.2 + Math.random() * 10.5;
            return {
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2.2,
                size: 2.5 + Math.random() * 5.2,
                color: palette[i % palette.length],
                alpha: 1,
                decay: 0.014 + Math.random() * 0.014,
                gravity: 0.14 + Math.random() * 0.08,
                drag: 0.982,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.22,
                isRibbon: i % 4 === 0
            };
        });

        const rings = [
            { r: 10, maxR: 260, alpha: 0.9, width: 4, color: "#ff7eb6" },
            { r: 6, maxR: 170, alpha: 0.75, width: 2.5, color: "#ffd166" }
        ];

        let flashAlpha = 0.42;
        let rafId = 0;

        const frame = () => {
            if (!ctx) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (flashAlpha > 0.01) {
                const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 240);
                grad.addColorStop(0, `rgba(255, 240, 248, ${flashAlpha})`);
                grad.addColorStop(0.45, `rgba(255, 92, 138, ${flashAlpha * 0.55})`);
                grad.addColorStop(1, "rgba(255, 92, 138, 0)");
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                flashAlpha *= 0.86;
            }

            rings.forEach((rg) => {
                rg.r += (rg.maxR - rg.r) * 0.11;
                rg.alpha *= 0.93;
                if (rg.alpha > 0.02) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
                    ctx.strokeStyle = rg.color;
                    ctx.globalAlpha = rg.alpha;
                    ctx.lineWidth = rg.width;
                    ctx.stroke();
                    ctx.restore();
                }
            });

            let alive = 0;
            sparks.forEach((p) => {
                p.vx *= p.drag;
                p.vy = p.vy * p.drag + p.gravity;
                p.x += p.vx;
                p.y += p.vy;
                p.rot += p.vRot;
                p.alpha -= p.decay;
                if (p.alpha <= 0.02) return;
                alive += 1;

                ctx.save();
                ctx.globalAlpha = Math.max(0, p.alpha);
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 10;
                if (p.isRibbon) {
                    ctx.fillRect(-p.size * 1.4, -p.size * 0.45, p.size * 2.8, p.size * 0.9);
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            });

            if (alive > 0 || flashAlpha > 0.02) {
                rafId = requestAnimationFrame(frame);
            } else {
                cancelAnimationFrame(rafId);
                canvas.remove();
            }
        };

        rafId = requestAnimationFrame(frame);
        setTimeout(() => {
            cancelAnimationFrame(rafId);
            if (canvas.isConnected) canvas.remove();
        }, 2600);

        if (typeof celebrateHearts === "function") {
            celebrateHearts(24);
        }
    };
    const inputWrap = document.createElement("div");
    inputWrap.className = "gift-input-wrap";
    inputWrap.style.cssText = "display:flex;gap:8px;margin-top:16px;justify-content:center;flex-wrap:wrap;";

    const nameInput = document.createElement("input");
    nameInput.type = "password";
    nameInput.autocomplete = "off";
    nameInput.placeholder = "បញ្ចូលពាក្យសម្ងាត់...";
    nameInput.setAttribute("aria-label", "បញ្ចូលពាក្យសម្ងាត់");
    nameInput.style.cssText = "padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.08);color:#fff;min-width:210px;outline:none;";

    const togglePwdBtn = document.createElement("button");
    togglePwdBtn.type = "button";
    togglePwdBtn.textContent = "បង្ហាញ";
    togglePwdBtn.setAttribute("aria-label", "បង្ហាញ ឬលាក់ពាក្យសម្ងាត់");
    togglePwdBtn.style.cssText = "padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.08);color:#ffe3ef;font-weight:600;cursor:pointer;";
    togglePwdBtn.addEventListener("click", () => {
        const isHidden = nameInput.type === "password";
        nameInput.type = isHidden ? "text" : "password";
        togglePwdBtn.textContent = isHidden ? "លាក់" : "បង្ហាញ";
        nameInput.focus();
    });
    const submitBtn = document.createElement("button");
    submitBtn.type = "button";
    submitBtn.textContent = "បញ្ជាក់";
    submitBtn.style.cssText = "padding:10px 18px;border-radius:12px;border:none;background:#ff5c8a;color:#fff;font-weight:700;cursor:pointer;";

    const statusText = document.createElement("p");
    statusText.style.cssText = "width:100%;margin:8px 0 0;font-size:13px;color:#ffd6e4;min-height:18px;";

    const verifyName = () => {
        const val = nameInput.value.trim().toLowerCase();
        if (val === "kannyka") {
            title.textContent = gift.name;
            description.textContent = gift.description;
            message.style.display = "";
            message.style.filter = "none";
            message.style.opacity = "1";
            inputWrap.style.display = "none";
            statusText.textContent = "";
            triggerBoom(card);
        } else {
            statusText.textContent = "មិនត្រឹមត្រូវទេ សូមសាកល្បងម្ដងទៀត។";
        }
    };

    if (isLockedGift1) {
        submitBtn.addEventListener("click", verifyName);
        nameInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") verifyName();
        });
        inputWrap.append(nameInput, togglePwdBtn, submitBtn, statusText);
    }

    card.append(close, heart, title, description, message);
    if (isLockedGift1) {
        card.append(inputWrap);
    }
    if (isLockedGift1) {
        card.append(inputWrap);
    }
    if (gift && gift.box_number === 1) {
        card.append(inputWrap);
    }
    modal.append(card);

    document.body.append(modal);
    activeGiftModal = modal;
    lockBodyScroll();
    close.focus();

    celebrateHearts(25);
}

loadGifts();

// ==========================================
// 5. MEMORIES GALLERY
// ==========================================

const herPhotos = [
    "img.png", "img_1.png", "img_2.png", "img_3.png",
    "img_4.png", "img_5.png", "img_6.png", "img_7.png",
    "img_8.png", "img_9.png", "img_10.png", "img_11.png",
    "img_12.png", "img_13.png", "img_14.png", "img_16.png",
    "img_20.png", "img_21.png", "img_22.png", "img_23.png",
    "img_24.png", "img_25.png", "img_26.png", "img_27.png",
    "img_28.png", "img_29.png", "img_30.png", "img_31.png"
];

const couplePhotos = ["img_2.png", "img_15.png", "img_4.png"];
const familyPhotos = ["img_7.png", "img_11.png", "img_9.png"];

const allPhotos = [];

function rebuildLightboxIndices() {
    const items = $$(".memory-item[data-photo-id]");
    const nextPhotos = [];

    items.forEach((item, idx) => {
        const src = item.dataset.src;
        const caption = item.dataset.caption;
        item.dataset.index = String(idx);
        nextPhotos.push({ src, caption });
    });

    allPhotos.length = 0;
    allPhotos.push(...nextPhotos);
}

function createGallery(containerId, photos, category) {
    const container = $("#" + containerId);
    if (!container) return;

    photos.forEach((filename, i) => {
        const src = "assets/images/" + filename;
        const photoId = `${containerId}-${i}-${filename}`;

        const item = document.createElement("div");
        item.className = "memory-item";
        item.dataset.photoId = photoId;
        item.dataset.src = src;
        item.dataset.caption = category;

        const img = document.createElement("img");
        img.src = src;
        img.alt = category;
        img.loading = "lazy";
        img.decoding = "async";

        img.addEventListener("error", () => {
            item.remove();
            rebuildLightboxIndices();
            console.error("Image not found:", src);
        });

        item.append(img);

        item.addEventListener("click", () => {
            const index = Number(item.dataset.index ?? 0);
            openLightbox(index);
        });

        container.append(item);
    });

    rebuildLightboxIndices();
}

createGallery("herGallery",    herPhotos,    "ពេលវេលាស្រស់ស្អាតរបស់អូន ❤️");
createGallery("coupleGallery", couplePhotos, "រឿងស្នេហ៍របស់យើង 💕");
createGallery("familyGallery", familyPhotos, "ពេលវេលាគ្រួសាររបស់យើង 🏡");

// ==========================================
// 6. IMAGE LIGHTBOX + iOS SWIPE
// ==========================================

let currentPhoto = 0;
let isLightboxOpen = false;
let touchStartX = 0;
let touchStartY = 0;

function openLightbox(index) {
    if (!allPhotos.length) return;
    currentPhoto = Math.max(0, Math.min(index, allPhotos.length - 1));

    const lightbox = $("#memoryLightbox");
    if (!lightbox) return;

    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");

    if (!isLightboxOpen) {
        isLightboxOpen = true;
        lockBodyScroll();
    }

    showLightboxImage();
}

function showLightboxImage() {
    const photo = allPhotos[currentPhoto];
    if (!photo) return;

    const image = $("#lightboxImage");
    const caption = $("#lightboxCaption");
    const counter = $("#lightboxCounter");

    if (image) {
        image.src = photo.src;
        image.alt = photo.caption;
    }
    if (caption) caption.textContent = photo.caption;
    if (counter) counter.textContent = `${currentPhoto + 1} / ${allPhotos.length}`;
}

function closeLightbox() {
    const lightbox = $("#memoryLightbox");
    if (!lightbox) return;

    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");

    if (isLightboxOpen) {
        isLightboxOpen = false;
        unlockBodyScroll();
    }
}

function nextPhoto() {
    if (!allPhotos.length) return;
    currentPhoto = (currentPhoto + 1) % allPhotos.length;
    showLightboxImage();
}

function previousPhoto() {
    if (!allPhotos.length) return;
    currentPhoto = (currentPhoto - 1 + allPhotos.length) % allPhotos.length;
    showLightboxImage();
}

$("#closeMemory")?.addEventListener("click", closeLightbox);
$("#nextMemory")?.addEventListener("click", nextPhoto);
$("#prevMemory")?.addEventListener("click", previousPhoto);

const lightboxEl = $("#memoryLightbox");

lightboxEl?.addEventListener("click", (event) => {
    if (event.target.id === "memoryLightbox") closeLightbox();
});

lightboxEl?.addEventListener("touchstart", (event) => {
    if (!event.touches.length) return;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
}, { passive: true });

lightboxEl?.addEventListener("touchend", (event) => {
    if (!event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) {
            nextPhoto();
        } else {
            previousPhoto();
        }
    }
}, { passive: true });

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeGiftModal) {
        closeGiftModal();
        return;
    }

    if (!isLightboxOpen) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") nextPhoto();
    if (event.key === "ArrowLeft") previousPhoto();
});

// ==========================================
// 7. FLOATING HEARTS
// ==========================================

function celebrateHearts(count = 20) {
    for (let i = 0; i < count; i++) {
        const heart = document.createElement("div");

        heart.textContent = ["❤️", "💕", "💗", "💖"][Math.floor(Math.random() * 4)];

        Object.assign(heart.style, {
            position: "fixed",
            left: Math.random() * 100 + "vw",
            top: "100vh",
            fontSize: 15 + Math.random() * 25 + "px",
            zIndex: 999,
            pointerEvents: "none",
            transition: "transform 4s linear, opacity 4s"
        });

        document.body.append(heart);

        requestAnimationFrame(() => {
            heart.style.transform = `translateY(-${window.innerHeight + 150}px)`;
            heart.style.opacity = "0";
        });

        setTimeout(() => heart.remove(), 4200);
    }
}

// ==========================================
// 8. FALLING FLOWERS
// ==========================================

function createPetal() {
    if (document.hidden) return;

    const container = $("#petals");
    if (!container) return;

    if (container.childElementCount > 45) return;

    const petal = document.createElement("span");
    petal.className = "petal";
    petal.textContent = ["🌸", "🌹", "🌺"][Math.floor(Math.random() * 3)];

    Object.assign(petal.style, {
        position: "absolute",
        left: Math.random() * 100 + "%",
        top: "-40px",
        fontSize: 15 + Math.random() * 15 + "px",
        animation: `fall ${6 + Math.random() * 7}s linear forwards`,
        pointerEvents: "none"
    });

    container.append(petal);
    setTimeout(() => petal.remove(), 14000);
}

setInterval(createPetal, 1200);

// ==========================================
// 9. FIREWORKS
// ==========================================

const canvas = $("#effects");
const ctx = canvas?.getContext("2d");

let fireworks = [];
let animationRunning = true;
let rafId = null;

function resizeCanvas() {
    if (!canvas || !ctx) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createFirework() {
    if (!ctx) return;

    const x = Math.random() * innerWidth;
    const y = Math.random() * innerHeight * 0.65;

    const color = ["#ff6b9d", "#ffd166", "#a78bfa", "#ffffff"][
        Math.floor(Math.random() * 4)
    ];

    for (let i = 0; i < 55; i++) {
        const angle = (Math.PI * 2 * i) / 55;
        const speed = 1 + Math.random() * 4;

        fireworks.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 70,
            color
        });
    }
}

function animateFireworks() {
    if (!ctx || !animationRunning) {
        rafId = null;
        return;
    }

    ctx.clearRect(0, 0, innerWidth, innerHeight);

    fireworks.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.025;
        particle.life--;

        ctx.globalAlpha = Math.max(0, particle.life / 70);
        ctx.fillStyle = particle.color;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    fireworks = fireworks.filter((p) => p.life > 0);

    rafId = requestAnimationFrame(animateFireworks);
}

function startFireworksLoop() {
    if (rafId !== null) return;
    animationRunning = true;
    rafId = requestAnimationFrame(animateFireworks);
}

startFireworksLoop();

// ==========================================
// 10. NEW YEAR MIDNIGHT
// ==========================================

let fireworksTimer = null;

function launchMidnight() {
    const midnight = $("#midnight");
    if (!midnight) return;

    midnight.classList.add("active");
    midnight.setAttribute("aria-hidden", "false");

    celebrateHearts(80);

    createFirework();
    createFirework();

    clearInterval(fireworksTimer);
    fireworksTimer = setInterval(() => {
        createFirework();
        createFirework();
    }, 700);
}

$("#closeMidnight")?.addEventListener("click", () => {
    const midnight = $("#midnight");
    if (midnight) {
        midnight.classList.remove("active");
        midnight.setAttribute("aria-hidden", "true");
    }

    clearInterval(fireworksTimer);
    fireworksTimer = null;
    fireworks = [];
    ctx?.clearRect(0, 0, innerWidth, innerHeight);
});

// ==========================================
// 11. SCROLL REVEAL & PERFORMANCE
// ==========================================

const revealElements = $$(".reveal-item");

if ("IntersectionObserver" in window && revealElements.length) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => observer.observe(el));
} else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        animationRunning = false;
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    } else {
        startFireworksLoop();
    }
});

// ==========================================
// 12. PREMIUM NAVBAR SCROLL & ACTIVE SPY
// ==========================================

const header = document.querySelector("[data-header]");
const navLinks = $$(".ft-link");
const navSections = navLinks
    .map((link) => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return null;
        const target = document.querySelector(href);
        return target ? { link, target } : null;
    })
    .filter(Boolean);

let navTicking = false;
let manualActiveHref = null;
let manualSpyTimer = null;

function setActiveNav(href) {
    navLinks.forEach((link) => {
        const isMatch = link.getAttribute("href") === href;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

navSections.forEach(({ link, target }) => {
    link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href) return;

        event.preventDefault();
        manualActiveHref = href;
        setActiveNav(href);

        target.scrollIntoView({ behavior: "smooth", block: "start" });

        clearTimeout(manualSpyTimer);
        manualSpyTimer = setTimeout(() => {
            manualActiveHref = null;
        }, 900);
    });
});

function updateHeaderOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    header?.classList.toggle("is-scrolled", scrollY > 28);

    if (manualActiveHref || !navSections.length) return;

    const headerOffset = (header?.offsetHeight || 88) + 48;
    let currentHref = navSections[0].link.getAttribute("href");

    for (const { link, target } of navSections) {
        const rect = target.getBoundingClientRect();
        if (rect.top <= headerOffset) {
            currentHref = link.getAttribute("href");
        }
    }

    if (currentHref) {
        setActiveNav(currentHref);
    }
}

function onScroll() {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(() => {
        updateHeaderOnScroll();
        navTicking = false;
    });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
updateHeaderOnScroll();

console.log("❤️ គេហទំព័រ រួមគ្នាជារៀងរហូត បានចាប់ផ្តើមហើយ។");


/* FT_KHMER_DIGITS */
function ftToKhmerDigits(value, padLength) {
    const khmerMap = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
    const raw = String(value ?? '').replace(/\D/g, '');
    const padded = padLength ? raw.padStart(padLength, '0') : raw;
    return padded.replace(/\d/g, (d) => khmerMap[Number(d)]);
}
window.ftToKhmerDigits = ftToKhmerDigits;

/* FT_CUSTOM_GIFT_TITLES_CLEAN */
document.addEventListener("DOMContentLoaded", () => {
  const applyGiftTitles = () => {
    const boxes = document.querySelectorAll("#giftGrid .gift-box");
    boxes.forEach((btn, i) => {
      const el = btn.querySelector(".gift-title, h3, h4, .title, strong, span:last-child");
      if (!el) return;
      el.textContent = i === 0 ? "កាដូផ្ទាល់ពីបេះដូង" : "កាដូអាថ៌កំបាំង " + (i + 1);
    });
  };
  applyGiftTitles();
  setTimeout(applyGiftTitles, 120);
});
/* FT_GIFT_MODAL_ESC_FIX */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && typeof closeGiftModal === "function") {
    closeGiftModal();
  }
});
document.addEventListener("click", (e) => {
  const m = e.target && e.target.closest ? e.target.closest(".gift-modal") : null;
  if (m) m.style.pointerEvents = "auto";
}, true);
/* FT_ALL_UNUSED_IMAGES */
const FT_EXTRA_GALLERY_IMAGES = [
    "assets/images/img.png",
    "assets/images/img_1.png",
    "assets/images/img_10.png",
    "assets/images/img_11.png",
    "assets/images/img_12.png",
    "assets/images/img_13.png",
    "assets/images/img_14.png",
    "assets/images/img_15.png",
    "assets/images/img_16.png",
    "assets/images/img_17.png",
    "assets/images/img_18.png",
    "assets/images/img_19.png",
    "assets/images/img_2.png",
    "assets/images/img_20.png",
    "assets/images/img_21.png",
    "assets/images/img_22.png",
    "assets/images/img_23.png",
    "assets/images/img_24.png",
    "assets/images/img_25.png",
    "assets/images/img_26.png",
    "assets/images/img_27.png",
    "assets/images/img_28.png",
    "assets/images/img_29.png",
    "assets/images/img_3.png",
    "assets/images/img_30.png",
    "assets/images/img_31.png",
    "assets/images/img_4.png",
    "assets/images/img_5.png",
    "assets/images/img_6.png",
    "assets/images/img_7.png",
    "assets/images/img_8.png",
    "assets/images/img_9.png"
];

(() => {
  if (typeof window === "undefined" || !FT_EXTRA_GALLERY_IMAGES.length) return;
  const mountExtraImages = () => {
    const host =
      document.querySelector("#gallery, .gallery-grid, .memories-grid, .photo-grid, main") ||
      document.body;
    if (!host || document.getElementById("ft-extra-gallery")) return;

    const wrap = document.createElement("section");
    wrap.id = "ft-extra-gallery";
    wrap.setAttribute("aria-label", "រូបភាពបន្ថែម");
    wrap.style.cssText = "max-width:1100px;margin:2rem auto;padding:0 1rem;";

    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;";

    FT_EXTRA_GALLERY_IMAGES.forEach((src, i) => {
      const card = document.createElement("figure");
      card.style.cssText = "margin:0;border-radius:14px;overflow:hidden;background:rgba(255,255,255,0.06);";

      const img = document.createElement("img");
      img.src = src;
      img.alt = "រូបភាពអនុស្សាវរីយ៍ #" + (i + 1);
      img.loading = "lazy";
      img.decoding = "async";
      img.style.cssText = "width:100%;height:190px;object-fit:cover;display:block;";

      card.append(img);
      grid.append(card);
    });

    wrap.append(grid);
    host.append(wrap);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountExtraImages, { once: true });
  } else {
    mountExtraImages();
  }
})();
/* /FT_ALL_UNUSED_IMAGES */