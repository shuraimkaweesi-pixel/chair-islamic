// ===============================
// CHAIR ISLAMIC TV MAIN SCRIPT
// ===============================

// Global Audio & Timer References
let currentAudio = null;
let letterAudio = null;
let adhanAudio = null;
let audioUnlocked = false;
let letterStepTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  adhanAudio = document.getElementById("adhanAudio");

  initLanguage();
  initPWA();
  loadYoutubeVideos();
  loadHadith();
  initSurahList();
  startAdhanSystem();
  initLetters();
  initAudioUnlock();
});

// ===============================
// LANGUAGE TOGGLE (EN / LUGANDA)
// ===============================
let currentLang = localStorage.getItem("chairIslamicLang") || "en";

function applyLanguage(lang) {
  currentLang = lang === "lug" ? "lug" : "en";
  localStorage.setItem("chairIslamicLang", currentLang);

  document.querySelectorAll("[data-en][data-lug]").forEach(el => {
    const val = el.getAttribute(currentLang === "lug" ? "data-lug" : "data-en");
    if (val !== null) {
      el.innerHTML = val;
    }
  });

  const btn = document.getElementById("langToggleBtn");
  if (btn) {
    btn.textContent = currentLang === "lug"
      ? "🇬🇧 Switch to English"
      : "🇺🇬 Kyusa mu Luganda";
  }
}

function toggleLanguage() {
  applyLanguage(currentLang === "en" ? "lug" : "en");
}

function initLanguage() {
  applyLanguage(currentLang);
}

// ===============================
// SHARE APP HELPER
// ===============================
function shareApp() {
  const shareUrl = window.location.origin + "/chair-islamic/";
  const shareData = {
    title: "Chair Islamic TV",
    text: "Read Qur'an, view Hadith, check Prayer Times, and watch Islamic Videos on Chair Islamic TV.",
    url: shareUrl
  };

  if (navigator.share) {
    navigator.share(shareData).catch(err => console.log("Share cancelled:", err));
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert("✅ Link copied! Share it with family and friends.");
    }).catch(() => {
      alert("Share this link: " + shareUrl);
    });
  } else {
    alert("Share this link: " + shareUrl);
  }
}

// ===============================
// AUDIO UNLOCK & ADHAN SYSTEM
// ===============================
function initAudioUnlock() {
  const unlock = () => {
    if (audioUnlocked) return;
    if (!adhanAudio) adhanAudio = document.getElementById("adhanAudio");

    if (adhanAudio) {
      adhanAudio.play().then(() => {
        adhanAudio.pause();
        adhanAudio.currentTime = 0;
        audioUnlocked = true;
      }).catch(() => {
        // Silent catch for background policy checks
      });
    }
  };

  document.body.addEventListener("click", unlock, { once: true });
  document.body.addEventListener("touchstart", unlock, { once: true });
}

function testAdhan() {
  if (!adhanAudio) adhanAudio = document.getElementById("adhanAudio");
  if (!adhanAudio) {
    alert("Audio element missing from page.");
    return;
  }

  adhanAudio.volume = 1.0;
  adhanAudio.currentTime = 0;

  const playPromise = adhanAudio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        audioUnlocked = true;
        const stopBtn = document.getElementById("stopAdhanBtn");
        if (stopBtn) stopBtn.style.display = "inline-block";
      })
      .catch((err) => {
        console.error("Playback failed:", err);
        alert("Unable to play audio (" + err.message + "). Please verify that 'blog/adthan.mp3' exists on GitHub.");
      });
  }
}

function triggerAdhan(prayer) {
  stopAllAudio();
  if (!adhanAudio) adhanAudio = document.getElementById("adhanAudio");

  if (adhanAudio) {
    adhanAudio.currentTime = 0;
    adhanAudio.volume = 1.0;

    adhanAudio.play().then(() => {
      const stopBtn = document.getElementById("stopAdhanBtn");
      if (stopBtn) stopBtn.style.display = "inline-block";
    }).catch(() => {
      alert("🕌 It is time for " + prayer + "!");
    });
  }

  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    new Notification("🕌 Prayer Time", {
      body: `It's time for ${prayer} in Kampala`,
      icon: "logo.png"
    });
  }

  if (navigator.vibrate) navigator.vibrate([500, 300, 500]);
}

function stopAdhan() {
  if (!adhanAudio) adhanAudio = document.getElementById("adhanAudio");
  if (adhanAudio) {
    adhanAudio.pause();
    adhanAudio.currentTime = 0;
  }
  const stopBtn = document.getElementById("stopAdhanBtn");
  if (stopBtn) stopBtn.style.display = "none";
}

// ===============================
// PWA
// ===============================
let deferredPrompt;

function initPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(e => console.log("SW failed:", e));
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const container = document.getElementById("installContainer");
    const btn = document.getElementById("installBtn");
    if (container) container.style.display = "block";
    if (btn) {
      btn.style.display = "block";
      btn.onclick = async () => {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        btn.style.display = "none";
        if (container) container.style.display = "none";
      };
    }
  });
}

// ===============================
// YOUTUBE
// ===============================
function loadYoutubeVideos() {
  const box = document.getElementById("youtubeVideos");
  if (!box) return;

  const vids = ["ZGwG7UBlFCc", "zGIBIOMA0PQ"];
  box.innerHTML = vids.map(id => `
    <div class="video-card" style="margin-bottom: 18px;">
      <iframe
        width="100%"
        height="220"
        src="https://www.youtube.com/embed/${id}?rel=0"
        title="Chair Islamic TV YouTube video"
        frameborder="0"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
        style="border-radius: 12px; background: #141414;"></iframe>
      <div style="margin-top: 8px; text-align: center;">
        <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="display: inline-block; text-decoration: none;">
          ▶ Watch on YouTube
        </a>
      </div>
    </div>
  `).join("");
}

// ===============================
// DONATION
// ===============================
let hasCopied = false;

function copyMerchant(code = "7037856") {
  const merchantCode = String(code || "7037856");
  navigator.clipboard.writeText(merchantCode).then(() => {
    hasCopied = true;
    alert(`✅ Merchant number (${merchantCode}) copied. You can now donate.`);
    const btn = document.getElementById("donateBtn");
    if (btn) btn.style.display = "block";
  }).catch(() => {
    hasCopied = true;
    alert("Copy manually if needed: " + merchantCode);
  });
}

function triggerMobileMoney() {
  donate();
}

function donate() {
  if (!hasCopied) {
    alert("⚠️ Please copy the merchant number first");
    return;
  }

  const amountInput = document.getElementById("donateAmount") || document.getElementById("amount");
  const amount = amountInput ? parseInt(amountInput.value, 10) : 0;

  if (!amount || amount < 1000) {
    alert("Enter valid amount (minimum 1000 UGX)");
    return;
  }

  const ussd = `*185*9*7037856*${amount}#`;
  const a = document.createElement("a");
  a.href = "tel:" + encodeURIComponent(ussd);
  a.click();
}

// ===============================
// HADITH
// ===============================
async function loadHadith() {
  const box = document.getElementById("hadithBox");
  if (!box) return;

  try {
    const res = await fetch("hadiths.json");
    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();
    const list = Array.isArray(data) ? data : data.hadiths;
    if (!list || list.length === 0) throw new Error("No data found");

    const h = list[Math.floor(Math.random() * list.length)];
    box.innerHTML = `
      <div class="arabic" dir="rtl">${h.arabic || h.arab || ""}</div>
      <div class="translation">${h.english || h.en || ""}</div>
      <div class="reference" style="font-size: 0.8em; opacity: 0.7;">${h.reference || ""}</div>
    `;
  } catch (err) {
    console.error("Hadith error:", err);
    box.innerText = "Prophetic wisdom loading...";
  }
}

// ===============================
// SURAH LIST & QURAN (OFFLINE TEXT + OTA AUDIO)
// ===============================
let offlineQuranAr = null;
let offlineQuranEn = null;

function loadCachedQuranFromStorage() {
  try {
    if (!offlineQuranAr) {
      const savedAr = localStorage.getItem("offlineQuranAr");
      if (savedAr) offlineQuranAr = JSON.parse(savedAr);
    }
    if (!offlineQuranEn) {
      const savedEn = localStorage.getItem("offlineQuranEn");
      if (savedEn) offlineQuranEn = JSON.parse(savedEn);
    }
  } catch (err) {
    console.warn("Storage read skipped:", err);
  }
}

function saveQuranToStorage(arSurahs, enSurahs) {
  try {
    localStorage.setItem("offlineQuranAr", JSON.stringify(arSurahs));
    localStorage.setItem("offlineQuranEn", JSON.stringify(enSurahs));
  } catch (err) {
    console.warn("Storage quota or write issue:", err);
  }
}

function initSurahList() {
  const select = document.getElementById("surahSelect");
  if (!select || select.options.length > 0) return;

  const names = [
    "Al-Fatiha", "Al-Baqarah", "Aal-Imran", "An-Nisa", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus",
    "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra", "Al-Kahf", "Maryam", "Ta-Ha",
    "Al-Anbiya", "Al-Hajj", "Al-Mu’minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara", "An-Naml", "Al-Qasas", "Al-Ankabut", "Ar-Rum",
    "Luqman", "As-Sajdah", "Al-Ahzab", "Saba", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir",
    "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf",
    "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadila", "Al-Hashr", "Al-Mumtahanah",
    "As-Saff", "Al-Jumu’ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij",
    "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddathir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba", "An-Nazi'at", "Abasa",
    "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad",
    "Ash-Shams", "Al-Layl", "Ad-Duha", "Ash-Sharh", "At-Tin", "Al-Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-Adiyat",
    "Al-Qari'ah", "At-Takathur", "Al-Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr",
    "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"
  ];

  names.forEach((n, i) => {
    const opt = document.createElement("option");
    opt.value = i + 1;
    opt.textContent = (i + 1) + " - " + n;
    select.appendChild(opt);
  });
}

async function loadSurah() {
  const select = document.getElementById("surahSelect");
  if (!select) return;
  const num = parseInt(select.value, 10);
  if (!num) {
    alert("Select a Surah");
    return;
  }

  const quranText = document.getElementById("quranText");
  if (quranText) quranText.innerHTML = "Loading...";
  stopAllAudio();
  loadCachedQuranFromStorage();

  try {
    if (!offlineQuranAr || !offlineQuranEn) {
      const [resAr, resEn] = await Promise.all([
        fetch("https://api.alquran.cloud/v1/quran/quran-uthmani"),
        fetch("https://api.alquran.cloud/v1/quran/en.sahih")
      ]);
      if (!resAr.ok || !resEn.ok) throw new Error("Full Quran fetch failed");
      const dataAr = await resAr.json();
      const dataEn = await resEn.json();
      offlineQuranAr = dataAr.data.surahs;
      offlineQuranEn = dataEn.data.surahs;
      saveQuranToStorage(offlineQuranAr, offlineQuranEn);
    }

    const ar = offlineQuranAr[num - 1].ayahs;
    const en = offlineQuranEn[num - 1].ayahs;
    let html = "";

    for (let i = 0; i < ar.length; i++) {
      html += `
        <div class="ayah" onclick="playAyah(${num},${i + 1},this)">
          <div class="arabic">${ar[i].text} ﴿${i + 1}﴾</div>
          <div class="translation">${i + 1}. ${en[i].text}</div>
        </div>`;
    }
    if (quranText) quranText.innerHTML = html;
  } catch (err) {
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,en.sahih`);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();

      const ar = data.data[0].ayahs;
      const en = data.data[1].ayahs;
      let html = "";

      for (let i = 0; i < ar.length; i++) {
        html += `
          <div class="ayah" onclick="playAyah(${num},${i + 1},this)">
            <div class="arabic">${ar[i].text} ﴿${i + 1}﴾</div>
            <div class="translation">${i + 1}. ${en[i].text}</div>
          </div>`;
      }
      if (quranText) quranText.innerHTML = html;
    } catch (fallbackErr) {
      console.log("Surah error:", fallbackErr);
      if (quranText) {
        quranText.innerHTML = "Failed to load Surah offline. Connect once to finish caching.";
      }
    }
  }
}

// ===============================
// AUDIO HELPERS
// ===============================
let currentSurah = null;
let currentAyah = null;
let ayahElements = [];
let isPlayingSequence = false;

function stopAllAudio() {
  if (letterStepTimer) {
    clearTimeout(letterStepTimer);
    letterStepTimer = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (letterAudio) {
    letterAudio.pause();
    letterAudio = null;
  }
  stopAdhan();
  if ("speechSynthesis" in window) speechSynthesis.cancel();

  isPlayingSequence = false;
  isPlayingLetterSequence = false;
  currentLetterIndex = null;
  letterRepeat = 0;

  const letterPlayBtn = document.getElementById("letterPlayBtn");
  if (letterPlayBtn) {
    letterPlayBtn.innerText = "▶ Play All";
    letterPlayBtn.style.background = "#4CAF50";
  }

  document.querySelectorAll(".ayah,.lesson").forEach(a => a.classList.remove("playing", "active"));
}

function getAudioUrl(reciter, surah, ayah) {
  const s = String(surah).padStart(3, "0");
  const a = String(ayah).padStart(3, "0");
  return `https://everyayah.com/data/${reciter}/${s}${a}.mp3`;
}

function playAyah(surah, ayah, el) {
  if (!navigator.onLine) {
    alert("You are offline. Connect to the internet to stream Qur'an recitation audio.");
    return;
  }

  stopAllAudio();

  document.querySelectorAll(".ayah").forEach(a => a.classList.remove("playing"));
  el.classList.add("playing");
  el.scrollIntoView({ behavior: "smooth", block: "center" });

  currentSurah = surah;
  currentAyah = ayah;
  ayahElements = document.querySelectorAll(".ayah");
  isPlayingSequence = true;

  const reciterSelect = document.getElementById("reciterSelect");
  const reciter = reciterSelect ? reciterSelect.value : "Alafasy_128kbps";
  const url = getAudioUrl(reciter, surah, ayah);

  currentAudio = new Audio(url);

  currentAudio.onerror = () => {
    console.log(`Audio failed for ${reciter}`);
    el.classList.remove("playing");
    if (isPlayingSequence) playNextAyah();
  };

  currentAudio.play().catch(e => {
    console.log("Ayah play error:", e);
  });

  currentAudio.onended = () => {
    if (isPlayingSequence) playNextAyah();
  };
}

function playNextAyah() {
  if (!isPlayingSequence) return;
  const next = currentAyah + 1;
  if (ayahElements[next - 1]) {
    playAyah(currentSurah, next, ayahElements[next - 1]);
  } else {
    stopAllAudio();
  }
}

// ===============================
// ADHAN SYSTEM & PRAYER TIMES
// ===============================
let prayerTimings = {};
let nextPrayerName = "";
let lastAdhanPlayed = "";
let lastAdhanDate = "";
let adhanCheckInterval = null;
let countdownInterval = null;

const cleanTime = (timeStr) => timeStr ? timeStr.trim().slice(0, 5) : "";

function setAdhanStatus(msg) {
  const el = document.getElementById("adhanStatus");
  if (el) el.textContent = msg;
}

async function enableAutoAdhan() {
  if (!adhanAudio) adhanAudio = document.getElementById("adhanAudio");

  if (typeof Notification !== "undefined" && Notification.permission === "default") {
    try {
      await Notification.requestPermission();
    } catch (e) {
      console.log("Notification request skipped:", e);
    }
  }

  if (adhanAudio) {
    adhanAudio.volume = 1.0;
    adhanAudio.currentTime = 0;
    adhanAudio.play().then(() => {
      adhanAudio.pause();
      adhanAudio.currentTime = 0;
      audioUnlocked = true;
      setAdhanStatus("Auto-Adhan enabled: Will play at Fajr, Dhuhr, Asr, Maghrib & Isha while app is open.");
    }).catch(() => {
      setAdhanStatus("Auto-Adhan armed: Tap Test Adhan once if audio is muted by browser.");
    });
  } else {
    setAdhanStatus("Auto-Adhan armed for today's Kampala prayer times.");
  }

  startAdhanSystem();
}

function renderPrayerListOnly() {
  const prayerBox = document.getElementById("prayerBox");
  if (!prayerBox || !Object.keys(prayerTimings).length) return;
  const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  prayerBox.innerHTML = prayers.map(p => `
    <div class="prayer ${p === nextPrayerName ? "next" : ""}">
      <span>${p}</span>
      <span>${prayerTimings[p]}</span>
    </div>
  `).join("");
}

async function startAdhanSystem() {
  const prayerBox = document.getElementById("prayerBox");
  const todayStr = new Date().toDateString();

  if (!adhanCheckInterval) {
    checkAdhanTime();
    adhanCheckInterval = setInterval(checkAdhanTime, 15000);
  }

  try {
    const savedDate = localStorage.getItem("cachedPrayerDate");
    const savedTimings = JSON.parse(localStorage.getItem("cachedPrayerTimings") || "null");
    if (savedDate === todayStr && savedTimings && savedTimings.Fajr) {
      prayerTimings = savedTimings;
      if (prayerBox) {
        nextPrayerName = getNextPrayer(prayerTimings);
        renderPrayerListOnly();
        startCountdown();
      }
    }
  } catch (e) {
    console.warn("Prayer cache read skipped:", e);
  }

  try {
    const res = await fetch("https://api.aladhan.com/v1/timingsByCity?city=Kampala&country=Uganda&method=2");
    if (!res.ok) throw new Error("HTTP " + res.status);
    const result = await res.json();
    const data = result.data;

    prayerTimings = {
      Fajr: cleanTime(data.timings.Fajr),
      Dhuhr: cleanTime(data.timings.Dhuhr),
      Asr: cleanTime(data.timings.Asr),
      Maghrib: cleanTime(data.timings.Maghrib),
      Isha: cleanTime(data.timings.Isha)
    };

    try {
      localStorage.setItem("cachedPrayerDate", todayStr);
      localStorage.setItem("cachedPrayerTimings", JSON.stringify(prayerTimings));
    } catch (e) {
      console.warn("Prayer cache write skipped:", e);
    }

    if (prayerBox) {
      displayPrayerTimes(data);
    }
    checkAdhanTime();
  } catch (err) {
    console.log("Adhan fetch error:", err);
  }
}

function getNextPrayer(timings) {
  const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const now = new Date();

  for (let p of prayers) {
    const [hh, mm] = timings[p].split(":");
    const pTime = new Date();
    pTime.setHours(parseInt(hh, 10), parseInt(mm, 10), 0, 0);
    if (pTime > now) return p;
  }
  return "Fajr";
}

function displayPrayerTimes(data) {
  nextPrayerName = getNextPrayer(prayerTimings);

  const dateEl = document.getElementById("date");
  if (dateEl) {
    dateEl.innerHTML = `${data.date.gregorian.date} | ${data.date.hijri.date} ${data.date.hijri.month.en}`;
  }

  nextPrayerName = getNextPrayer(prayerTimings);
  renderPrayerListOnly();
  startCountdown();
}

function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    if (!Object.keys(prayerTimings).length || !nextPrayerName) return;

    const [hh, mm] = prayerTimings[nextPrayerName].split(":");
    const now = new Date();
    const pTime = new Date();
    pTime.setHours(parseInt(hh, 10), parseInt(mm, 10), 0, 0);

    if (nextPrayerName === "Fajr" && pTime < now) {
      pTime.setDate(pTime.getDate() + 1);
    }

    const diff = pTime - now;
    if (diff <= 0) {
      startAdhanSystem();
      return;
    }

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    const countdownEl = document.getElementById("countdown");
    if (countdownEl) {
      countdownEl.innerHTML = `Next prayer (${nextPrayerName}) in: ${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
  }, 1000);
}

function checkAdhanTime() {
  if (!Object.keys(prayerTimings).length) return;

  const now = new Date();
  const today = now.toDateString();
  const currentTime = now.getHours().toString().padStart(2, "0") + ":" +
                      now.getMinutes().toString().padStart(2, "0");

  if (lastAdhanDate !== today) {
    lastAdhanPlayed = "";
    lastAdhanDate = today;
  }

  for (let p in prayerTimings) {
    if (currentTime === prayerTimings[p] && lastAdhanPlayed !== p) {
      triggerAdhan(p);
      lastAdhanPlayed = p;
    }
  }
}

// =====================
// DATA: YASARNAH / LETTERS
// =====================
const yasarnahPages = [
  {
    title: "Dars 1: Alif - Yaa",
    info: "Individual Letters",
    letters: [
      {a:"ا", name:"Alif", file:"blog/alif.mp3"},
      {a:"ب", name:"Ba", file:"blog/baa.mp3"},
      {a:"ت", name:"Ta", file:"blog/taa.mp3"},
      {a:"ث", name:"Tha", file:"blog/thaa.mp3"},
      {a:"ج", name:"Jim", file:"blog/jeem.mp3"},
      {a:"ح", name:"Ha", file:"blog/haa.mp3"},
      {a:"خ", name:"Kha", file:"blog/khaa.mp3"},
      {a:"د", name:"Dal", file:"blog/daal.mp3"},
      {a:"ذ", name:"Dhal", file:"blog/dhaal.mp3"},
      {a:"ر", name:"Ra", file:"blog/raa.mp3"},
      {a:"ز", name:"Zay", file:"blog/zaay.mp3"},
      {a:"س", name:"Sin", file:"blog/seen.mp3"},
      {a:"ش", name:"Shin", file:"blog/sheen.mp3"},
      {a:"ص", name:"Swad", file:"blog/saad.mp3"},
      {a:"ض", name:"Dthwad", file:"blog/daad.mp3"},
      {a:"ط", name:"Twaa", file:"blog/twa.mp3"},
      {a:"ظ", name:"thwa", file:"blog/thwa.mp3"},
      {a:"ع", name:"Ain", file:"blog/ayn.mp3"},
      {a:"غ", name:"Ghain", file:"blog/ghayn.mp3"},
      {a:"ف", name:"Fa", file:"blog/faa.mp3"},
      {a:"ق", name:"Qaf", file:"blog/qaaf.mp3"},
      {a:"ك", name:"Kaf", file:"blog/kaaf.mp3"},
      {a:"ل", name:"Lam", file:"blog/laam.mp3"},
      {a:"م", name:"Mim", file:"blog/meem.mp3"},
      {a:"ن", name:"Noon", file:"blog/noon.mp3"},
      {a:"ه", name:"HHa", file:"blog/hha.mp3"},
      {a:"و", name:"Waw", file:"blog/waaw.mp3"},
      {a:"ي", name:"Yaa", file:"blog/yaa.mp3"}
    ]
  },
  {
    title: "Dars 2: Fatha",
    info: "Short Vowel: Zabar",
    letters: [
      {a:"اَ", name:"Alif Fatha", file:"blog/alif_fatha.mp3"},
      {a:"بَ", name:"Ba Fatha", file:"blog/ba_fatha.mp3"},
      {a:"تَ", name:"Ta Fatha", file:"blog/ta_fatha.mp3"},
      {a:"ثَ", name:"Tha Fatha", file:"blog/tha_fatha.mp3"},
      {a:"جَ", name:"Jim Fatha", file:"blog/ja_fatha.mp3"},
      {a:"حَ", name:"Ha Fatha", file:"blog/ha_fatha.mp3"},
      {a:"خَ", name:"Kha Fatha", file:"blog/kha_fatha.mp3"},
      {a:"دَ", name:"Dal Fatha", file:"blog/da_fatha.mp3"},
      {a:"ذَ", name:"Dhal Fatha", file:"blog/dha_fatha.mp3"},
      {a:"رَ", name:"Ra Fatha", file:"blog/ra_fatha.mp3"},
      {a:"زَ", name:"Zay Fatha", file:"blog/za_fatha.mp3"},
      {a:"سَ", name:"Sin Fatha", file:"blog/sa_fatha.mp3"},
      {a:"شَ", name:"Shin Fatha", file:"blog/sha_fatha.mp3"},
      {a:"صَ", name:"Swad Fatha", file:"blog/swa_fatha.mp3"},
      {a:"ضَ", name:"Dthwad Fatha", file:"blog/dwa_fatha.mp3"},
      {a:"طَ", name:"Twaa Fatha", file:"blog/twa_fatha.mp3"},
      {a:"ظَ", name:"Thwa Fatha", file:"blog/thwa_fatha.mp3"},
      {a:"عَ", name:"Ain Fatha", file:"blog/ayn_fatha.mp3"},
      {a:"غَ", name:"Ghain Fatha", file:"blog/gha_fatha.mp3"},
      {a:"فَ", name:"Fa Fatha", file:"blog/fa_fatha.mp3"},
      {a:"قَ", name:"Qaf Fatha", file:"blog/qa_fatha.mp3"},
      {a:"كَ", name:"Kaf Fatha", file:"blog/ka_fatha.mp3"},
      {a:"لَ", name:"Lam Fatha", file:"blog/la_fatha.mp3"},
      {a:"مَ", name:"Mim Fatha", file:"blog/ma_fatha.mp3"},
      {a:"نَ", name:"Noon Fatha", file:"blog/na_fatha.mp3"},
      {a:"هَ", name:"HHa Fatha", file:"blog/hha_fatha.mp3"},
      {a:"وَ", name:"Waw Fatha", file:"blog/wa_fatha.mp3"},
      {a:"يَ", name:"Yaa Fatha", file:"blog/ya_fatha.mp3"}
    ]
  },
  {
    title: "Dars 3: Kasra",
    info: "Short Vowel: Zair",
    letters: [
      {a:"اِ", name:"Alif Kasra", file:"blog/alif_kasra.mp3"},
      {a:"بِ", name:"Ba Kasra", file:"blog/ba_kasra.mp3"},
      {a:"تِ", name:"Ta Kasra", file:"blog/ta_kasra.mp3"},
      {a:"ثِ", name:"Tha Kasra", file:"blog/tha_kasra.mp3"},
      {a:"جِ", name:"Jim Kasra", file:"blog/ja_kasra.mp3"},
      {a:"حِ", name:"Ha Kasra", file:"blog/ha_kasra.mp3"},
      {a:"خِ", name:"Kha Kasra", file:"blog/kha_kasra.mp3"},
      {a:"دِ", name:"Dal Kasra", file:"blog/da_kasra.mp3"},
      {a:"ذِ", name:"Dhal Kasra", file:"blog/dha_kasra.mp3"},
      {a:"رِ", name:"Ra Kasra", file:"blog/ra_kasra.mp3"},
      {a:"زِ", name:"Zay Kasra", file:"blog/za_kasra.mp3"},
      {a:"سِ", name:"Sin Kasra", file:"blog/sa_kasra.mp3"},
      {a:"شِ", name:"Shin Kasra", file:"blog/sha_kasra.mp3"},
      {a:"صِ", name:"Swad Kasra", file:"blog/swa_kasra.mp3"},
      {a:"ضِ", name:"Dthwad Kasra", file:"blog/dwa_kasra.mp3"},
      {a:"طِ", name:"Twaa Kasra", file:"blog/twa_kasra.mp3"},
      {a:"ظِ", name:"Thwa Kasra", file:"blog/thwa_kasra.mp3"},
      {a:"عِ", name:"Ain Kasra", file:"blog/ayn_kasra.mp3"},
      {a:"غِ", name:"Ghain Kasra", file:"blog/gha_kasra.mp3"},
      {a:"فِ", name:"Fa Kasra", file:"blog/fa_kasra.mp3"},
      {a:"قِ", name:"Qaf Kasra", file:"blog/qa_kasra.mp3"},
      {a:"كِ", name:"Kaf Kasra", file:"blog/ka_kasra.mp3"},
      {a:"لِ", name:"Lam Kasra", file:"blog/la_kasra.mp3"},
      {a:"مِ", name:"Mim Kasra", file:"blog/ma_kasra.mp3"},
      {a:"نِ", name:"Noon Kasra", file:"blog/na_kasra.mp3"},
      {a:"هِ", name:"HHa Kasra", file:"blog/hha_kasra.mp3"},
      {a:"وِ", name:"Waw Kasra", file:"blog/wa_kasra.mp3"},
      {a:"يِ", name:"Yaa Kasra", file:"blog/ya_kasra.mp3"}
    ]
  },
  {
    title: "Dars 4: Damma",
    info: "Short Vowel: Pesh",
    letters: [
      {a:"اُ", name:"Alif Damma", file:"blog/alif_damma.mp3"},
      {a:"بُ", name:"Ba Damma", file:"blog/ba_damma.mp3"},
      {a:"تُ", name:"Ta Damma", file:"blog/ta_damma.mp3"},
      {a:"ثُ", name:"Tha Damma", file:"blog/tha_damma.mp3"},
      {a:"جُ", name:"Jim Damma", file:"blog/ja_damma.mp3"},
      {a:"حُ", name:"Ha Damma", file:"blog/ha_damma.mp3"},
      {a:"خُ", name:"Kha Damma", file:"blog/kha_damma.mp3"},
      {a:"دُ", name:"Dal Damma", file:"blog/da_damma.mp3"},
      {a:"ذُ", name:"Dhal Damma", file:"blog/dha_damma.mp3"},
      {a:"رُ", name:"Ra Damma", file:"blog/ra_damma.mp3"},
      {a:"زُ", name:"Zay Damma", file:"blog/za_damma.mp3"},
      {a:"سُ", name:"Sin Damma", file:"blog/sa_damma.mp3"},
      {a:"شُ", name:"Shin Damma", file:"blog/sha_damma.mp3"},
      {a:"صُ", name:"Swad Damma", file:"blog/swa_damma.mp3"},
      {a:"ضُ", name:"Dthwad Damma", file:"blog/dwa_damma.mp3"},
      {a:"طُ", name:"Twaa Damma", file:"blog/twa_damma.mp3"},
      {a:"ظُ", name:"Thwa Damma", file:"blog/thwa_damma.mp3"},
      {a:"عُ", name:"Ain Damma", file:"blog/ayn_damma.mp3"},
      {a:"غُ", name:"Ghain Damma", file:"blog/gha_damma.mp3"},
      {a:"فُ", name:"Fa Damma", file:"blog/fa_damma.mp3"},
      {a:"قُ", name:"Qaf Damma", file:"blog/qa_damma.mp3"},
      {a:"كُ", name:"Kaf Damma", file:"blog/ka_damma.mp3"},
      {a:"لُ", name:"Lam Damma", file:"blog/la_damma.mp3"},
      {a:"مُ", name:"Mim Damma", file:"blog/ma_damma.mp3"},
      {a:"نُ", name:"Noon Damma", file:"blog/na_damma.mp3"},
      {a:"هُ", name:"HHa Damma", file:"blog/hha_damma.mp3"},
      {a:"وُ", name:"Waw Damma", file:"blog/wa_damma.mp3"},
      {a:"يُ", name:"Yaa Damma", file:"blog/ya_damma.mp3"}
    ]
  },
  {
    title: "Dars 5: Tanween",
    info: "Double Vowels (An, In, Un)",
    letters: [
      {a:"اً", name:"An", file:"blog/alif_tanween_an.mp3"},
      {a:"اٍ", name:"In", file:"blog/alif_tanween_in.mp3"},
      {a:"اٌ", name:"Un", file:"blog/alif_tanween_un.mp3"},
      {a:"بً", name:"Ban", file:"blog/ba_tanween_an.mp3"},
      {a:"بٍ", name:"Bin", file:"blog/ba_tanween_in.mp3"},
      {a:"بٌ", name:"Bun", file:"blog/ba_tanween_un.mp3"},
      {a:"تً", name:"Tan", file:"blog/ta_tanween_an.mp3"},
      {a:"تٍ", name:"Tin", file:"blog/ta_tanween_in.mp3"},
      {a:"تٌ", name:"Tun", file:"blog/ta_tanween_un.mp3"},
      {a:"ثً", name:"Than", file:"blog/tha_tanween_an.mp3"},
      {a:"ثٍ", name:"Thin", file:"blog/tha_tanween_in.mp3"},
      {a:"ثٌ", name:"Thun", file:"blog/tha_tanween_un.mp3"},
      {a:"جً", name:"Jan", file:"blog/ja_tanween_an.mp3"},
      {a:"جٍ", name:"Jin", file:"blog/ja_tanween_in.mp3"},
      {a:"جٌ", name:"Jun", file:"blog/ja_tanween_un.mp3"},
      {a:"حً", name:"Han", file:"blog/ha_tanween_an.mp3"},
      {a:"حٍ", name:"Hin", file:"blog/ha_tanween_in.mp3"},
      {a:"حٌ", name:"Hun", file:"blog/ha_tanween_un.mp3"}
    ]
  },
  {
    title: "Dars 6: Sukoon (Jazm)",
    info: "Joining Consonant Sounds",
    letters: [
      {a:"اَبْ", name:"Ab", file:"blog/ab.mp3"},
      {a:"اِبْ", name:"Ib", file:"blog/ib.mp3"},
      {a:"اُبْ", name:"Ub", file:"blog/ub.mp3"},
      {a:"اَتْ", name:"At", file:"blog/at.mp3"},
      {a:"اِتْ", name:"It", file:"blog/it.mp3"},
      {a:"اُتْ", name:"Ut", file:"blog/ut.mp3"},
      {a:"اَجْ", name:"Aj", file:"blog/aj.mp3"},
      {a:"اِجْ", name:"Ij", file:"blog/ij.mp3"},
      {a:"اُجْ", name:"Uj", file:"blog/uj.mp3"},
      {a:"اَدْ", name:"Ad", file:"blog/ad.mp3"},
      {a:"اِدْ", name:"Id", file:"blog/id.mp3"},
      {a:"اُدْ", name:"Ud", file:"blog/ud.mp3"},
      {a:"اَسْ", name:"As", file:"blog/as.mp3"},
      {a:"اِسْ", name:"Is", file:"blog/is.mp3"},
      {a:"اُسْ", name:"Us", file:"blog/us.mp3"},
      {a:"اَمْ", name:"Am", file:"blog/am.mp3"},
      {a:"اِمْ", name:"Im", file:"blog/im.mp3"},
      {a:"اُمْ", name:"Um", file:"blog/um.mp3"}
    ]
  },
  {
    title: "Dars 7: Madd",
    info: "Long Vowels (Alif, Waw, Yaa)",
    letters: [
      {a:"بَا", name:"Baa", file:"blog/baa_madd.mp3"},
      {a:"بِي", name:"Bii", file:"blog/bii_madd.mp3"},
      {a:"بُو", name:"Buu", file:"blog/buu_madd.mp3"},
      {a:"تَا", name:"Taa", file:"blog/taa_madd.mp3"},
      {a:"تِي", name:"Tii", file:"blog/tii_madd.mp3"},
      {a:"تُو", name:"Tuu", file:"blog/tuu_madd.mp3"},
      {a:"جَا", name:"Jaa", file:"blog/jaa_madd.mp3"},
      {a:"جِي", name:"Jii", file:"blog/jii_madd.mp3"},
      {a:"جُو", name:"Juu", file:"blog/juu_madd.mp3"},
      {a:"سَا", name:"Saa", file:"blog/saa_madd.mp3"},
      {a:"سِي", name:"Sii", file:"blog/sii_madd.mp3"},
      {a:"سُو", name:"Suu", file:"blog/suu_madd.mp3"},
      {a:"مَا", name:"Maa", file:"blog/maa_madd.mp3"},
      {a:"مِي", name:"Mii", file:"blog/mii_madd.mp3"},
      {a:"مُو", name:"Muu", file:"blog/muu_madd.mp3"},
      {a:"نَا", name:"Naa", file:"blog/naa_madd.mp3"},
      {a:"نِي", name:"Nii", file:"blog/nii_madd.mp3"},
      {a:"نُو", name:"Nuu", file:"blog/nuu_madd.mp3"}
    ]
  },
  {
    title: "Dars 8: Shaddah",
    info: "Doubled / Stressed Letters",
    letters: [
      {a:"اَبَّ", name:"Abba", file:"blog/abba.mp3"},
      {a:"اَبِّ", name:"Abbi", file:"blog/abbi.mp3"},
      {a:"اَبُّ", name:"Abbu", file:"blog/abbu.mp3"},
      {a:"اَتَّ", name:"Atta", file:"blog/atta.mp3"},
      {a:"اَتِّ", name:"Atti", file:"blog/atti.mp3"},
      {a:"اَتُّ", name:"Attu", file:"blog/attu.mp3"},
      {a:"اَجَّ", name:"Ajja", file:"blog/ajja.mp3"},
      {a:"اَجِّ", name:"Ajji", file:"blog/ajji.mp3"},
      {a:"اَجُّ", name:"Ajju", file:"blog/ajju.mp3"},
      {a:"اَرَّ", name:"Arra", file:"blog/arra.mp3"},
      {a:"اَرِّ", name:"Arri", file:"blog/arri.mp3"},
      {a:"اَرُّ", name:"Arru", file:"blog/arru.mp3"},
      {a:"اَمَّ", name:"Amma", file:"blog/amma.mp3"},
      {a:"اَمِّ", name:"Ammi", file:"blog/ammi.mp3"},
      {a:"اَمُّ", name:"Ammu", file:"blog/ammu.mp3"},
      {a:"اَنَّ", name:"Anna", file:"blog/anna.mp3"},
      {a:"اَنِّ", name:"Anni", file:"blog/anni.mp3"},
      {a:"اَنُّ", name:"Annu", file:"blog/annu.mp3"}
    ]
  }
];

let currentDarsIndex = 0;
let currentLetterIndex = null;
let letterRepeat = 0;
let letterRepeatCount = 1;
let isPlayingLetterSequence = false;

function initLetters() {
  const darsTitle = document.getElementById("darsTitle");
  if (darsTitle) loadDars(0);
}

function loadDars(index) {
  stopAllAudio();
  currentDarsIndex = index;
  const dars = yasarnahPages[index];
  if (!dars) return;

  const titleEl = document.getElementById("darsTitle");
  const infoEl = document.getElementById("darsInfo");
  const counterEl = document.getElementById("darsCounter");
  const progressEl = document.getElementById("letterProgress");
  const box = document.getElementById("lessonBox");

  if (titleEl) titleEl.innerText = dars.title;
  if (infoEl) infoEl.innerText = dars.info;
  if (counterEl) counterEl.innerText = `Page ${index + 1} / ${yasarnahPages.length}`;
  if (progressEl) progressEl.innerText = "Tap any letter to hear it";

  if (box) {
    box.innerHTML = "";
    dars.letters.forEach((l, i) => {
      box.innerHTML += `
        <div class="lesson" id="letter-${i}" onclick="startLetter(${i})">
          <div class="arabic">${l.a}</div>
          <div class="name">${l.name}</div>
        </div>
      `;
    });
  }
}

function startLetter(i) {
  stopAllAudio();
  currentLetterIndex = i;
  letterRepeat = 0;
  isPlayingLetterSequence = false;
  playCurrentLetter();
}

function advanceLetterStep() {
  if (currentLetterIndex === null) return;
  letterRepeat++;
  if (letterRepeat < letterRepeatCount) {
    letterStepTimer = setTimeout(playCurrentLetter, 400);
  } else if (isPlayingLetterSequence) {
    currentLetterIndex++;
    letterRepeat = 0;
    letterStepTimer = setTimeout(playCurrentLetter, 600);
  } else {
    const finishedIdx = currentLetterIndex;
    letterStepTimer = setTimeout(() => {
      const el = document.getElementById(`letter-${finishedIdx}`);
      if (el) el.classList.remove("active");
    }, 500);
  }
}

function playCurrentLetter() {
  const dars = yasarnahPages[currentDarsIndex];
  const progressEl = document.getElementById("letterProgress");

  if (!dars || currentLetterIndex === null || currentLetterIndex >= dars.letters.length) {
    stopAllAudio();
    if (progressEl) progressEl.innerText = "Dars complete! Alhamdulillah";
    return;
  }

  const letter = dars.letters[currentLetterIndex];

  document.querySelectorAll(".lesson").forEach((el, index) => {
    el.classList.toggle("active", index === currentLetterIndex);
  });
  const activeEl = document.getElementById(`letter-${currentLetterIndex}`);
  if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", block: "center" });

  if (progressEl) {
    progressEl.innerText = `Playing: ${letter.name} (${letterRepeat + 1}/${letterRepeatCount})`;
  }

  if (letterAudio) letterAudio.pause();
  letterAudio = new Audio(letter.file);

  letterAudio.onended = advanceLetterStep;
  letterAudio.play().catch(e => {
    console.error("Letter audio failed, using speech fallback:", e);
    useLetterSpeechFallback(letter.a);
  });
}

function useLetterSpeechFallback(text) {
  if (!("speechSynthesis" in window)) {
    advanceLetterStep();
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ar-SA";
  utter.rate = 0.8;
  utter.onend = advanceLetterStep;
  utter.onerror = advanceLetterStep;
  speechSynthesis.speak(utter);
}

function changeDars(step) {
  const newIndex = currentDarsIndex + step;
  if (newIndex >= 0 && newIndex < yasarnahPages.length) {
    loadDars(newIndex);
  }
}

function toggleLetterSequence() {
  const btn = document.getElementById("letterPlayBtn");
  if (isPlayingLetterSequence) {
    stopAllAudio();
  } else {
    stopAllAudio();
    currentLetterIndex = 0;
    letterRepeat = 0;
    isPlayingLetterSequence = true;
    if (btn) {
      btn.innerText = "⏸ Stop All";
      btn.style.background = "#f44336";
    }
    playCurrentLetter();
  }
}

function stopLetterLesson() {
  stopAllAudio();
}

function setRepeat(num) {
  letterRepeatCount = num;
  const progressEl = document.getElementById("letterProgress");
  if (progressEl) progressEl.innerText = `Repeat set to ${num}x`;
}
