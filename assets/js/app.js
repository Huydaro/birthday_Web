
"use strict";

// ==========================================
// FOREVER TOGETHER - MAIN JAVASCRIPT
// ==========================================

const $ = (selector) => document.querySelector(selector);

// ==========================================
// 1. MUSIC PLAYER
// ==========================================

const audio = $("#loveMusic");
const musicToggle = $("#musicToggle");
const volume = $("#volume");

function updateMusicUI(playing) {
    if (!musicToggle) return;

    musicToggle.textContent = playing ? "Ⅱ" : "▶";

    if ($("#musicStatus")) {
        $("#musicStatus").textContent = playing
            ? "Now playing ❤️"
            : "Music paused";
    }

    document.querySelector(".visualizer")
        ?.classList.toggle("playing", playing);
}

async function playMusic() {
    if (!audio) return;

    try {
        audio.volume = volume ? Number(volume.value) : 0.6;
        await audio.play();
        updateMusicUI(true);
    } catch (error) {
        updateMusicUI(false);
        console.error("Music error:", error);
    }
}

musicToggle?.addEventListener("click", async () => {
    if (audio.paused) {
        await playMusic();
    } else {
        audio.pause();
        updateMusicUI(false);
    }
});

audio?.addEventListener("play", () => updateMusicUI(true));
audio?.addEventListener("pause", () => updateMusicUI(false));

volume?.addEventListener("input", () => {
    audio.volume = Number(volume.value);
});

// ==========================================
// 2. START CELEBRATION
// ==========================================

$("#startBtn")?.addEventListener("click", async () => {
    $("#welcome")?.classList.add("hide");

    await playMusic();

    loadGifts();
    celebrateHearts(30);
});

// ==========================================
// 3. LOADING SCREEN
// ==========================================

window.addEventListener("load", () => {
    setTimeout(() => {
        const loader = $("#loader");

        if (loader) {
            loader.style.opacity = "0";

            setTimeout(() => loader.remove(), 700);
        }
    }, 500);
});

// ==========================================
// 4. COUNTDOWN
// ==========================================

const targetDate = new Date(
    "2027-01-01T00:00:00+07:00"
).getTime();

let midnightShown = false;

function updateCountdown() {
    const remaining = targetDate - Date.now();

    const days = Math.max(0, Math.floor(remaining / 86400000));
    const hours = Math.max(0, Math.floor((remaining % 86400000) / 3600000));
    const minutes = Math.max(0, Math.floor((remaining % 3600000) / 60000));
    const seconds = Math.max(0, Math.floor((remaining % 60000) / 1000));

    if ($("#days")) $("#days").textContent = String(days).padStart(3, "0");
    if ($("#hours")) $("#hours").textContent = String(hours).padStart(2, "0");
    if ($("#minutes")) $("#minutes").textContent = String(minutes).padStart(2, "0");
    if ($("#seconds")) $("#seconds").textContent = String(seconds).padStart(2, "0");

    if (remaining <= 0) {
        if ($("#countdownStatus")) {
            $("#countdownStatus").textContent =
                "Our new chapter has begun ❤️";
        }

        if (!midnightShown) {
            midnightShown = true;
            launchMidnight();
        }
    }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ==========================================
// 5. GIFTS - STATIC VERSION
// No PHP / MySQL dependency
// ==========================================

const gifts = [
    {
        box_number: 1,
        name: "My First Promise ❤️",
        description: "A promise from my heart.",
        message: "I promise to keep choosing you, supporting you, and loving you every day."
    },
    {
        box_number: 2,
        name: "A Thousand Smiles 🌹",
        description: "A little happiness for you.",
        message: "May your life always be full of smiles, happiness, and beautiful memories."
    },
    {
        box_number: 3,
        name: "Forever Together 💍",
        description: "My biggest wish.",
        message: "No matter where life takes us, I hope we continue growing together."
    }
];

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
        title.textContent = "Mystery Gift " + gift.box_number;

        const subtitle = document.createElement("small");
        subtitle.textContent = "Click to discover";

        button.append(icon, title, subtitle);

        button.addEventListener("click", () => {
            showGiftModal(gift);
            button.classList.add("opened");
            icon.textContent = "💝";
            subtitle.textContent = "Opened with love ❤️";
        });

        grid.append(button);
    });
}

function showGiftModal(gift) {
    const modal = document.createElement("div");
    modal.className = "gift-modal";

    const card = document.createElement("div");
    card.className = "gift-modal-card";

    const close = document.createElement("button");
    close.className = "gift-modal-close";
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

    close.onclick = () => modal.remove();

    modal.onclick = (event) => {
        if (event.target === modal) modal.remove();
    };

    card.append(close, heart, title, description, message);
    modal.append(card);

    document.body.append(modal);

    celebrateHearts(25);
}

loadGifts();

// ==========================================
// 6. FOREVER MEMORIES GALLERY
// 20 STATIC IMAGES
// ==========================================

// រូបនាងជាចម្បង
const herPhotos = [
    "img.png",
    "img_1.png",
    "img_2.png",
    "img_3.png",
    "img_4.png",
    "img_5.png",
    "img_6.png",
    "img_7.png",
    "img_8.png",
    "img_9.png",
    "img_10.png",
    "img_11.png",
    "img_12.png",
    "img_13.png"
];

// រូបថតជាមួយគ្នា
const couplePhotos = [
    "img_14.png",
    "img_15.png",
    "img_16.png"
];

// រូបថតជាមួយគ្រួសារ
const familyPhotos = [
    "img_17.png",
    "img_18.png",
    "img_19.png"
];

const allPhotos = [];

function createGallery(containerId, photos, category) {
    const container = $("#" + containerId);

    if (!container) return;

    photos.forEach((filename) => {
        const src = "assets/images/" + filename;

        const index = allPhotos.length;

        allPhotos.push({
            src,
            caption: category
        });

        const item = document.createElement("div");
        item.className = "memory-item";

        const img = document.createElement("img");
        img.src = src;
        img.alt = category;
        img.loading = "lazy";
        img.decoding = "async";

        img.addEventListener("error", () => {
            item.remove();
            console.error("Image not found:", src);
        });

        item.append(img);

        item.addEventListener("click", () => {
            openLightbox(index);
        });

        container.append(item);
    });
}

createGallery(
    "herGallery",
    herPhotos,
    "Her Beautiful Moments ❤️"
);

createGallery(
    "coupleGallery",
    couplePhotos,
    "Our Love Story 💕"
);

createGallery(
    "familyGallery",
    familyPhotos,
    "Our Family Moments 🏡"
);

// ==========================================
// 7. IMAGE LIGHTBOX
// ==========================================

let currentPhoto = 0;

function openLightbox(index) {
    if (!allPhotos.length) return;

    currentPhoto = index;

    const lightbox = $("#memoryLightbox");

    if (!lightbox) return;

    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");

    showLightboxImage();
}

function showLightboxImage() {
    const photo = allPhotos[currentPhoto];

    if (!photo) return;

    const image = $("#lightboxImage");

    image.src = photo.src;
    image.alt = photo.caption;

    $("#lightboxCaption").textContent = photo.caption;

    $("#lightboxCounter").textContent =
        `${currentPhoto + 1} / ${allPhotos.length}`;
}

function closeLightbox() {
    $("#memoryLightbox")?.classList.remove("active");

    $("#memoryLightbox")?.setAttribute("aria-hidden", "true");
}

function nextPhoto() {
    currentPhoto = (currentPhoto + 1) % allPhotos.length;
    showLightboxImage();
}

function previousPhoto() {
    currentPhoto =
        (currentPhoto - 1 + allPhotos.length) % allPhotos.length;

    showLightboxImage();
}

$("#closeMemory")?.addEventListener("click", closeLightbox);
$("#nextMemory")?.addEventListener("click", nextPhoto);
$("#prevMemory")?.addEventListener("click", previousPhoto);

$("#memoryLightbox")?.addEventListener("click", (event) => {
    if (event.target.id === "memoryLightbox") {
        closeLightbox();
    }
});

document.addEventListener("keydown", (event) => {
    if (!$("#memoryLightbox")?.classList.contains("active")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") nextPhoto();
    if (event.key === "ArrowLeft") previousPhoto();
});

// ==========================================
// 8. MESSAGE FORM
// Local browser storage only
// ==========================================

$("#messageForm")?.addEventListener("submit", (event) => {
    event.preventDefault();

    const button = event.currentTarget.querySelector(
        'button[type="submit"]'
    );

    const status = $("#formStatus");

    const payload = {
        name: $("#girlName").value.trim(),
        message: $("#loveMessage").value.trim(),
        wishes: $("#wishes").value.trim(),
        memory: $("#memory").value.trim(),
        date: new Date().toISOString()
    };

    if (!payload.name || !payload.message) {
        status.textContent = "Please fill in your name and message.";
        return;
    }

    try {
        const saved = JSON.parse(
            localStorage.getItem("foreverTogetherMessages") || "[]"
        );

        saved.push(payload);

        localStorage.setItem(
            "foreverTogetherMessages",
            JSON.stringify(saved)
        );

        status.textContent =
            "Your message is saved on this device. Thank you, my love! ❤️";

        event.currentTarget.reset();

        celebrateHearts(40);

    } catch (error) {
        status.textContent =
            "Unable to save your message in this browser.";

        console.error(error);
    }
});

// ==========================================
// 9. FLOATING HEARTS
// ==========================================

function celebrateHearts(count = 20) {
    for (let i = 0; i < count; i++) {
        const heart = document.createElement("div");

        heart.textContent = ["❤️", "💕", "💗", "💖"][
            Math.floor(Math.random() * 4)
        ];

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
            heart.style.transform =
                `translateY(-${window.innerHeight + 150}px)`;

            heart.style.opacity = "0";
        });

        setTimeout(() => heart.remove(), 4200);
    }
}

// ==========================================
// 10. FALLING FLOWERS
// ==========================================

function createPetal() {
    const container = $("#petals");

    if (!container) return;

    const petal = document.createElement("span");

    petal.textContent = ["🌸", "🌹", "🌺"][
        Math.floor(Math.random() * 3)
    ];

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
// 11. FIREWORKS
// ==========================================

const canvas = $("#effects");
const ctx = canvas?.getContext("2d");

let fireworks = [];
let animationRunning = true;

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

    const color = [
        "#ff70b7",
        "#f5d28b",
        "#b77aff",
        "#ffffff"
    ][Math.floor(Math.random() * 4)];

    for (let i = 0; i < 55; i++) {
        const angle = Math.PI * 2 * i / 55;
        const speed = 1 + Math.random() * 4;

        fireworks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 70,
            color
        });
    }
}

function animateFireworks() {
    if (!ctx || !animationRunning) return;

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

    fireworks = fireworks.filter(p => p.life > 0);

    requestAnimationFrame(animateFireworks);
}

animateFireworks();

// ==========================================
// 12. NEW YEAR MIDNIGHT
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

    fireworksTimer = setInterval(() => {
        createFirework();
        createFirework();
    }, 700);

    if (audio?.paused) {
        playMusic();
    }
}

$("#closeMidnight")?.addEventListener("click", () => {
    $("#midnight")?.classList.remove("active");

    $("#midnight")?.setAttribute("aria-hidden", "true");

    clearInterval(fireworksTimer);

    fireworks = [];

    ctx?.clearRect(0, 0, innerWidth, innerHeight);
});

// ==========================================
// 13. PERFORMANCE
// ==========================================

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        animationRunning = false;
    } else if (!animationRunning) {
        animationRunning = true;
        animateFireworks();
    }
});

console.log("❤️ Forever Together website initialized.");
