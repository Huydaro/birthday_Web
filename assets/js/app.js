
"use strict";

const $ = (selector) => document.querySelector(selector);

const audio = $("#loveMusic");
const musicToggle = $("#musicToggle");
const visitorTokenKey = "foreverTogetherVisitor";

let visitorToken = localStorage.getItem(visitorTokenKey);

if (!visitorToken) {
    visitorToken = crypto.randomUUID();
    localStorage.setItem(visitorTokenKey, visitorToken);
}

const apiHeaders = {
    "Content-Type": "application/json",
    "X-Visitor-Token": visitorToken
};

// Loading screen
window.addEventListener("load", () => {
    setTimeout(() => {
        $("#loader").style.opacity = "0";
        setTimeout(() => $("#loader").remove(), 700);
    }, 700);
});

// Start celebration
$("#startBtn").addEventListener("click", async () => {
    $("#welcome").classList.add("hide");

    audio.volume = Number($("#volume").value);

    try {
        await audio.play();
        updateMusicUI(true);
    } catch (error) {
        updateMusicUI(false);
        $("#musicStatus").textContent = "Tap play to start music";
    }

    loadGifts();
    celebrateHearts(25);
});

// Music controls
function updateMusicUI(playing) {
    musicToggle.textContent = playing ? "Ⅱ" : "▶";
    musicToggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    $("#musicStatus").textContent = playing ? "Now playing ❤️" : "Music paused";
    $(".visualizer").classList.toggle("playing", playing);
}

musicToggle.addEventListener("click", async () => {
    if (audio.paused) {
        try {
            await audio.play();
            updateMusicUI(true);
        } catch {
            $("#musicStatus").textContent = "Music could not be played";
        }
    } else {
        audio.pause();
        updateMusicUI(false);
    }
});

audio.addEventListener("pause", () => updateMusicUI(false));
audio.addEventListener("play", () => updateMusicUI(true));

$("#volume").addEventListener("input", (event) => {
    audio.volume = Number(event.target.value);
});

// Cambodia New Year countdown
const targetDate = new Date("2027-01-01T00:00:00+07:00").getTime();

let midnightShown = false;

function updateCountdown() {
    const remaining = targetDate - Date.now();

    if (remaining <= 0) {
        $("#days").textContent = "000";
        $("#hours").textContent = "00";
        $("#minutes").textContent = "00";
        $("#seconds").textContent = "00";
        $("#countdownStatus").textContent = "Our new chapter has begun ❤️";

        if (!midnightShown) {
            midnightShown = true;
            launchMidnight();
        }
        return;
    }

    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    $("#days").textContent = String(days).padStart(3, "0");
    $("#hours").textContent = String(hours).padStart(2, "0");
    $("#minutes").textContent = String(minutes).padStart(2, "0");
    $("#seconds").textContent = String(seconds).padStart(2, "0");

    const date = new Date();
    const localTime = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Phnom_Penh",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }).format(date);

    if (localTime >= "23:00") {
        $("#countdownStatus").textContent = "The final hour is here. Get ready! ✨";
    } else {
        $("#countdownStatus").textContent = "Until our new beginning ✨";
    }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Timeline phase highlighting
function updateTimeline() {
    const hour = Number(
        new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Phnom_Penh",
            hour: "2-digit",
            hourCycle: "h23"
        }).format(new Date())
    );

    const cards = document.querySelectorAll(".timeline-card");

    let activeIndex = hour < 12 ? 0 :
        hour < 17 ? 1 :
        hour < 21 ? 2 :
        hour < 23 ? 3 : 4;

    if (Date.now() >= targetDate) activeIndex = 5;

    cards.forEach((card, index) => {
        card.style.borderColor = index === activeIndex
            ? "#ff6fae99"
            : "#ffffff16";
    });
}

updateTimeline();
setInterval(updateTimeline, 60000);

// Gifts
async function loadGifts() {
    const grid = $("#giftGrid");

    try {
        const response = await fetch("backend/gifts.php", {
            headers: apiHeaders
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Could not load gifts");
        }

        grid.replaceChildren();

        result.gifts.forEach((gift) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "gift-box" + (gift.opened ? " opened" : "");
            button.disabled = false;

            const icon = document.createElement("span");
            icon.className = "gift-icon";
            icon.textContent = gift.opened ? "💝" : "🎁";

            const title = document.createElement("strong");
            title.textContent = "Mystery Gift " + gift.box_number;

            const subtitle = document.createElement("small");
            subtitle.textContent = gift.opened ? "Already opened ❤️" : "Click to discover";

            button.append(icon, title, subtitle);

            button.addEventListener("click", () => openGift(gift.box_number, button));

            grid.append(button);
        });

    } catch (error) {
        grid.textContent = "Unable to load gifts. Please refresh the page.";
        console.error(error);
    }
}

async function openGift(box, button) {
    if (button.dataset.loading === "true") return;

    button.dataset.loading = "true";

    try {
        const response = await fetch("backend/gifts.php", {
            method: "POST",
            headers: apiHeaders,
            body: JSON.stringify({ box })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to open gift");
        }

        const gift = result.gift;

        button.classList.add("opened");
        button.querySelector(".gift-icon").textContent = "💝";
        button.querySelector("small").textContent = "Opened with love ❤️";

        celebrateHearts(35);

        showGiftModal(gift);

    } catch (error) {
        alert(error.message);
    } finally {
        button.dataset.loading = "false";
    }
}

function showGiftModal(gift) {
    const modal = document.createElement("div");
    modal.className = "gift-modal";

    const card = document.createElement("div");
    card.className = "gift-modal-card";

    const close = document.createElement("button");
    close.className = "gift-modal-close";
    close.textContent = "×";
    close.setAttribute("aria-label", "Close");

    const title = document.createElement("h2");
    title.textContent = gift.name;

    const description = document.createElement("p");
    description.textContent = gift.description;

    const message = document.createElement("p");
    message.textContent = gift.message;
    message.className = "gift-romantic-message";

    const heart = document.createElement("div");
    heart.textContent = "❤️";
    heart.className = "gift-modal-heart";

    const closeModal = () => modal.remove();

    close.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal();
    });

    card.append(close, heart, title, description, message);
    modal.append(card);
    document.body.append(modal);
}

// Message form
$("#messageForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = event.currentTarget.querySelector("button[type=submit]");
    const status = $("#formStatus");

    button.disabled = true;
    button.textContent = "Sending your love...";

    const payload = {
        name: $("#girlName").value.trim(),
        message: $("#loveMessage").value.trim(),
        wishes: $("#wishes").value.trim(),
        memory: $("#memory").value.trim()
    };

    try {
        const response = await fetch("backend/submit_message.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to save message");
        }

        status.textContent = "Your message is safely saved. Thank you, my love! ❤️";
        $("#messageForm").reset();
        celebrateHearts(45);

    } catch (error) {
        status.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Send My Love ❤️";
    }
});


// Gallery uploads
$("#photoInput").addEventListener("change", async (event) => {
    const files = Array.from(event.target.files);
    const gallery = $("#galleryGrid");

    if (files.length > 20) {
        alert("Please select no more than 20 photos at a time.");
        event.target.value = "";
        return;
    }

    for (const file of files) {

        // Maximum 50 MB per photo
        if (file.size > 50 * 1024 * 1024) {
            alert(file.name + " exceeds the 50 MB limit.");
            continue;
        }

        // Check image type
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            alert(file.name + " is not a supported image.");
            continue;
        }

        const formData = new FormData();
        formData.append("photo", file);

        try {
            const response = await fetch("backend/upload_photo.php", {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Upload failed.");
            }

            const img = document.createElement("img");
            img.src = result.url;
            img.alt = "Our beautiful memory";
            img.loading = "lazy";

            gallery.append(img);

        } catch (error) {
            alert(file.name + ": " + error.message);
            console.error(error);
        }
    }

    event.target.value = "";
});


// Hearts
function celebrateHearts(count = 20) {
    for (let i = 0; i < count; i++) {
        const heart = document.createElement("div");
        heart.textContent = ["❤️", "💕", "💗", "💖"][Math.floor(Math.random() * 4)];

        Object.assign(heart.style, {
            position: "fixed",
            left: Math.random() * 100 + "vw",
            top: "100vh",
            fontSize: 14 + Math.random() * 25 + "px",
            zIndex: 95,
            pointerEvents: "none",
            transition: "transform 4s linear, opacity 4s"
        });

        document.body.append(heart);

        requestAnimationFrame(() => {
            heart.style.transform =
                `translate(${Math.random() * 100 - 50}px, -${window.innerHeight + 150}px) rotate(360deg)`;
            heart.style.opacity = "0";
        });

        setTimeout(() => heart.remove(), 4200);
    }
}

// Falling petals
function createPetal() {
    const petal = document.createElement("span");
    petal.textContent = ["🌸", "🌹", "🌺"][Math.floor(Math.random() * 3)];

    Object.assign(petal.style, {
        position: "absolute",
        left: Math.random() * 100 + "%",
        top: "-40px",
        fontSize: 15 + Math.random() * 15 + "px",
        animation: `fall ${6 + Math.random() * 7}s linear forwards`,
        opacity: ".7"
    });

    $("#petals").append(petal);
    setTimeout(() => petal.remove(), 14000);
}

setInterval(createPetal, 900);

const petalStyle = document.createElement("style");
petalStyle.textContent = `
@keyframes fall {
    to { transform: translateY(110vh) rotate(720deg); opacity: 0; }
}
.gift-modal {
    position: fixed;
    inset: 0;
    z-index: 110;
    display: grid;
    place-items: center;
    padding: 20px;
    background: #09030de8;
    backdrop-filter: blur(15px);
    animation: rise .4s both;
}
.gift-modal-card {
    position: relative;
    width: min(100%, 480px);
    padding: 45px 30px;
    text-align: center;
    border: 1px solid #f5d28b66;
    border-radius: 25px;
    background: linear-gradient(145deg,#3a173d,#170d24);
    box-shadow: 0 25px 80px #0008;
}
.gift-modal-card h2 {
    font-family: 'Cormorant Garamond',serif;
    font-size: 36px;
    color: #ff9dc7;
    margin: 15px 0;
}
.gift-modal-card p { color: #e6d3e8; line-height: 1.9; }
.gift-modal-card .gift-romantic-message { color: #f5d28b; margin-top: 20px; }
.gift-modal-heart { font-size: 55px; }
.gift-modal-close {
    position: absolute;
    right: 17px;
    top: 10px;
    border: 0;
    color: white;
    background: none;
    font-size: 30px;
    cursor: pointer;
}
`;
document.head.append(petalStyle);

// Fireworks canvas
const canvas = $("#effects");
const ctx = canvas.getContext("2d");

let fireworks = [];
let animationRunning = true;

function resizeCanvas() {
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
    const x = Math.random() * innerWidth;
    const y = Math.random() * innerHeight * .65;
    const color = ["#ff70b7", "#f5d28b", "#b77aff", "#ffffff"][Math.floor(Math.random() * 4)];

    for (let i = 0; i < 65; i++) {
        const angle = Math.PI * 2 * i / 65;
        const speed = 1 + Math.random() * 4;

        fireworks.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 70 + Math.random() * 20,
            color
        });
    }
}

function animateFireworks() {
    if (!animationRunning) return;

    ctx.clearRect(0, 0, innerWidth, innerHeight);

    fireworks.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += .025;
        particle.vx *= .99;
        particle.vy *= .99;
        particle.life--;

        ctx.globalAlpha = Math.max(0, particle.life / 80);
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

let fireworksTimer = null;

function launchMidnight() {
    $("#midnight").classList.add("active");
    $("#midnight").setAttribute("aria-hidden", "false");

    celebrateHearts(100);
    createFirework();
    createFirework();

    fireworksTimer = setInterval(() => {
        createFirework();
        createFirework();
    }, 650);

    // Try to start music again in case it was paused.
    if (audio.paused) {
        audio.play().then(() => updateMusicUI(true)).catch(() => {
            $("#musicStatus").textContent = "Tap play for our song ❤️";
        });
    }
}

$("#closeMidnight").addEventListener("click", () => {
    $("#midnight").classList.remove("active");
    $("#midnight").setAttribute("aria-hidden", "true");

    clearInterval(fireworksTimer);
    fireworks = [];
    ctx.clearRect(0, 0, innerWidth, innerHeight);
});

// Accessibility: stop animation when page is hidden.
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        animationRunning = false;
    } else if (!animationRunning) {
        animationRunning = true;
        animateFireworks();
    }
});
