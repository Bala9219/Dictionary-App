const wrapper = document.querySelector(".wrapper"),
  searchInput = wrapper.querySelector("input"),
  soundBtn = wrapper.querySelector(".sound-btn i"),
  infoText = wrapper.querySelector(".info-text"),
  synonymsContainer = wrapper.querySelector(".synonym-list"),
  synonymsSection = wrapper.querySelector(".synonyms"),
  resultBox = wrapper.querySelector(".result-box"),
  searchBtn = wrapper.querySelector(".search-box button"),
  themeSwitch = document.getElementById("theme-switch"),
  body = document.body,
  nightSky = document.querySelector(".night-sky");

let audio = null;

function createStars(count = 40) {
  nightSky.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const star = document.createElement("div");
    star.classList.add("star", ["small","medium","large"][Math.floor(Math.random()*3)]);
    star.style.left = Math.random() * 100 + "vw";
    star.style.animationDuration = (6 + Math.random() * 9) + "s";
    star.style.animationDelay = (Math.random() * 15) + "s";
    star.style.top = (Math.random() * 20 - 10) + "vh";
    nightSky.appendChild(star);
  }
}
createStars();

function showDefinitionData(result, word) {
  if (result.title && result.title === "No Definitions Found") {
    showError(word);
    return;
  }

  resultBox.classList.remove("hidden");
  infoText.textContent = "";
  infoText.style.color = body.classList.contains("dark") ? "#eee" : "#000";

  const wordData = result[0];
  const phonetics = wordData.phonetics.find(p => p.text || p.audio) || {};
  const phoneticAudio = phonetics.audio || "";
  const phoneticText = phonetics.text || "";

  wrapper.querySelector(".word").innerText = wordData.word || word;
  wrapper.querySelector(".phonetic").innerText = phoneticText || "/--/";
  wrapper.querySelector(".meaning-text").innerText = wordData.meanings[0]?.definitions[0]?.definition || "No definition found.";
  wrapper.querySelector(".example-text").innerText = wordData.meanings[0]?.definitions[0]?.example || "No example available.";

  // Try direct synonyms first
  let synonymArr = [];
  wordData.meanings.forEach(m => m.definitions.forEach(d => { if (d.synonyms?.length) synonymArr.push(...d.synonyms); }));
  synonymArr = [...new Set(synonymArr)];

  if (synonymArr.length > 0) {
    displaySynonyms(synonymArr);
  } else {
    // Fallback lookup
    fetch(`https://api.datamuse.com/words?rel_syn=${word}`)
      .then(r => r.json())
      .then(data => {
        const fallback = data.map(obj => obj.word).slice(0, 5);
        fallback.length ? displaySynonyms(fallback) : hideSynonyms();
      })
      .catch(hideSynonyms);
  }

  if (phoneticAudio) {
    audio = new Audio(phoneticAudio);
    soundBtn.parentElement.style.display = "inline-block";
  } else {
    audio = null;
    soundBtn.parentElement.style.display = "none";
  }
}

function displaySynonyms(synList) {
  synonymsContainer.innerHTML = "";
  synList.slice(0, 5).forEach(syn => {
    const span = document.createElement("span");
    span.innerText = syn;
    span.style.cursor = "pointer";
    span.tabIndex = 0;
    span.title = `Search "${syn}"`;
    span.addEventListener("click", () => fetchApi(syn));
    span.addEventListener("keydown", e => { if (e.key === "Enter") fetchApi(syn); });
    synonymsContainer.appendChild(span);
  });
  synonymsSection.style.display = "block";
}

function hideSynonyms() {
  synonymsSection.style.display = "none";
  synonymsContainer.innerHTML = "";
}

function showError(word) {
  infoText.innerHTML = `Can't find the meaning of <span>"${word}"</span>. Try another word.`;
  infoText.style.color = "red";
  resultBox.classList.add("hidden");
  hideSynonyms();
  soundBtn.parentElement.style.display = "none";
}

function fetchApi(word) {
  resultBox.classList.add("hidden");
  infoText.style.color = body.classList.contains("dark") ? "#eee" : "#000";
  infoText.innerHTML = `Searching meaning for <span>"${word}"</span>...`;

  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then(r => r.json())
    .then(data => showDefinitionData(data, word))
    .catch(() => showError(word));
}

searchInput.addEventListener("keyup", e => {
  if (e.key === "Enter" && (e.target.value = e.target.value.trim())) {
    fetchApi(e.target.value);
  }
});
searchBtn.addEventListener("click", () => {
  const w = searchInput.value.trim();
  if (w) fetchApi(w);
});

wrapper.querySelector(".sound-btn").addEventListener("click", () => {
  if (audio) {
    soundBtn.style.color = "#4D59FB";
    audio.play();
    setTimeout(() => soundBtn.style.color = body.classList.contains("dark") ? "#eee" : "#333", 800);
  }
});

themeSwitch.addEventListener("change", () => {
  body.classList.toggle("dark", themeSwitch.checked);
  infoText.style.color = body.classList.contains("dark") ? "#eee" : "#000";
});
