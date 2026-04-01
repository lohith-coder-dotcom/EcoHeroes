const STORAGE_KEYS = {
  USERS: "trashheroes_users",
  SESSION: "trashheroes_session",
  VIDEOS: "trashheroes_videos",
  IDEAS: "trashheroes_ideas"
};

const authGate = document.getElementById("authGate");
const appShell = document.getElementById("appShell");
const signupView = document.getElementById("signupView");
const loginView = document.getElementById("loginView");
const goToLogin = document.getElementById("goToLogin");
const goToSignup = document.getElementById("goToSignup");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");
const appMessage = document.getElementById("appMessage");
const logoutBtn = document.getElementById("logoutBtn");

const userNameView = document.getElementById("userNameView");
const userClassView = document.getElementById("userClassView");
const activityStatusView = document.getElementById("activityStatusView");
const coinsView = document.getElementById("coinsView");
const pointsView = document.getElementById("pointsView");
const pointsGoalView = document.getElementById("pointsGoalView");
const pointsProgressFill = document.getElementById("pointsProgressFill");
const pointsProgressLabel = document.getElementById("pointsProgressLabel");

const videoForm = document.getElementById("videoForm");
const videoList = document.getElementById("videoList");
const ideaForm = document.getElementById("ideaForm");
const ideaList = document.getElementById("ideaList");
const uploadImageBtn = document.getElementById("uploadImageBtn");
const imageFileName = document.getElementById("imageFileName");

const buyInnovatorsBtn = document.getElementById("buyInnovatorsBtn");
const innovatorsDeal = document.getElementById("innovatorsDeal");

const ideaImageInput = document.getElementById("ideaImage");
const ideaImagePreview = document.getElementById("ideaImagePreview");

let currentUser = null;
const POINTS_GOAL = 100;
const INNOVATORS_COST = 25;

function readStore(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function writeStore(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function normalizeUserShape(user) {
  return {
    ...user,
    classes: Array.isArray(user.classes)
      ? user.classes
      : user.userClass
        ? [user.userClass]
        : [],
    isActiveOnCause: Boolean(user.isActiveOnCause),
    coins: Number.isFinite(user.coins) ? user.coins : 0,
    points: Number.isFinite(user.points) ? user.points : 0
  };
}

function setMessage(text, isError = true) {
  const color = isError ? "#e84a4a" : "#2d9f5e";
  const inApp = currentUser && appShell && !appShell.classList.contains("hidden") && appMessage;
  if (inApp && appMessage) {
    appMessage.textContent = text;
    appMessage.style.color = color;
  } else if (authMessage) {
    authMessage.textContent = text;
    authMessage.style.color = color;
  }
}

function clearAppMessage() {
  if (appMessage) appMessage.textContent = "";
}

function showSignupView() {
  if (!signupView || !loginView) {
    return;
  }
  signupView.classList.remove("hidden");
  loginView.classList.add("hidden");
  if (authMessage) authMessage.textContent = "";
}

function showLoginView() {
  if (!signupView || !loginView) {
    return;
  }
  loginView.classList.remove("hidden");
  signupView.classList.add("hidden");
  if (authMessage) authMessage.textContent = "";
}

function syncAuthUI() {
  if (currentUser) {
    authGate?.classList.add("hidden");
    appShell?.classList.remove("hidden");
    if (userNameView) userNameView.textContent = currentUser.username;
    if (userClassView) userClassView.textContent = getCurrentClass();
    if (activityStatusView) {
      activityStatusView.textContent = currentUser.isActiveOnCause ? "Active" : "Not active yet";
    }
    if (coinsView) coinsView.textContent = currentUser.coins;
    if (pointsView) pointsView.textContent = currentUser.points;
    if (pointsGoalView) pointsGoalView.textContent = POINTS_GOAL;
    updateProgressBar();
    updateClassButtons();
    updateInnovatorsDealVisibility();
    renderVideos();
    renderIdeas();
  } else {
    authGate?.classList.remove("hidden");
    appShell?.classList.add("hidden");
    showSignupView();
    updateProgressBar();
    updateInnovatorsDealVisibility();
    clearAppMessage();
  }
}

function saveCurrentUser() {
  const users = readStore(STORAGE_KEYS.USERS);
  const idx = users.findIndex((u) => u.id === currentUser.id);
  if (idx >= 0) {
    users[idx] = currentUser;
    writeStore(STORAGE_KEYS.USERS, users);
  }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentUser));
}

function requireLogin() {
  if (!currentUser) {
    setMessage("Please create a profile or log in first.");
    return false;
  }
  return true;
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    syncAuthUI();
    if (authMessage) authMessage.textContent = "";
  });
}

if (goToLogin) {
  goToLogin.addEventListener("click", (e) => {
    e.preventDefault();
    showLoginView();
  });
}

if (goToSignup) {
  goToSignup.addEventListener("click", (e) => {
    e.preventDefault();
    showSignupView();
  });
}

if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("signupUsername").value.trim();
  const password = document.getElementById("signupPassword").value;

  const users = readStore(STORAGE_KEYS.USERS);
  const exists = users.some((u) => u.username.toLowerCase() === username.toLowerCase());

  if (exists) {
    setMessage("Profile already exists with this username.");
    return;
  }

  const newUser = {
    id: crypto.randomUUID(),
    username,
    password,
    classes: [],
    isActiveOnCause: false,
    coins: 0,
    points: 0,
    watched: []
  };

  users.push(newUser);
  writeStore(STORAGE_KEYS.USERS, users);
  currentUser = newUser;
  saveCurrentUser();
  syncAuthUI();
  signupForm.reset();
  setMessage("Profile created! Welcome to EcoHeroes.", false);
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  const users = readStore(STORAGE_KEYS.USERS);
  const user = users.find(
    (u) =>
      u.username.toLowerCase() === username.toLowerCase() &&
      u.password === password
  );

  if (!user) {
    setMessage("Invalid username or password.");
    return;
  }

  currentUser = normalizeUserShape(user);
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentUser));
  syncAuthUI();
  loginForm.reset();
  setMessage("Logged in — welcome back!", false);
  });
}

function addCoinsAndPoints(coins) {
  currentUser.coins += coins;
  currentUser.points += coins;
  saveCurrentUser();
  if (userNameView) userNameView.textContent = currentUser.username;
  if (userClassView) userClassView.textContent = getCurrentClass();
  if (activityStatusView) {
    activityStatusView.textContent = currentUser.isActiveOnCause ? "Active" : "Not active yet";
  }
  if (coinsView) coinsView.textContent = currentUser.coins;
  if (pointsView) pointsView.textContent = currentUser.points;
  updateProgressBar();
  updateClassButtons();
  updateInnovatorsDealVisibility();
}

function updateProgressBar() {
  if (!pointsProgressFill || !pointsProgressLabel) {
    return;
  }
  const points = currentUser?.points ?? 0;
  const percent = Math.min(100, Math.round((points / POINTS_GOAL) * 100));
  pointsProgressFill.style.width = `${percent}%`;
  pointsProgressLabel.textContent = `${points} / ${POINTS_GOAL} points (${percent}%)`;
}

function getCurrentClass() {
  if (!currentUser?.classes?.length) {
    return "No class assigned";
  }
  return currentUser.classes.join(", ");
}

function markUserActiveOnCause() {
  if (currentUser.isActiveOnCause) {
    return;
  }
  currentUser.isActiveOnCause = true;
  saveCurrentUser();
  syncAuthUI();
  setMessage("You are now active on the cause!", false);
}

function updateClassButtons() {
  if (!currentUser || !buyInnovatorsBtn) {
    return;
  }
  const hasInnovators = currentUser.classes.includes("Innovators");

  buyInnovatorsBtn.disabled = hasInnovators || currentUser.coins < INNOVATORS_COST;
}

function updateInnovatorsDealVisibility() {
  if (!innovatorsDeal) {
    return;
  }
  if (!currentUser) {
    innovatorsDeal.classList.add("hidden");
    return;
  }
  const hasInnovators = currentUser.classes.includes("Innovators");
  const show = !hasInnovators && currentUser.coins >= INNOVATORS_COST;
  innovatorsDeal.classList.toggle("hidden", !show);
}

if (videoForm) {
  videoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!requireLogin()) {
    return;
  }

  const title = document.getElementById("videoTitle").value.trim();
  const url = document.getElementById("videoUrl").value.trim();
  const desc = document.getElementById("videoDesc").value.trim();

  const videos = readStore(STORAGE_KEYS.VIDEOS);
  videos.unshift({
    id: crypto.randomUUID(),
    userId: currentUser.id,
    author: currentUser.username,
    title,
    url,
    desc,
    createdAt: new Date().toISOString()
  });
  writeStore(STORAGE_KEYS.VIDEOS, videos);

  addCoinsAndPoints(2);
  markUserActiveOnCause();
  videoForm.reset();
  renderVideos();
  setMessage("Video uploaded! +2 coins and +2 points.", false);
  });
}

if (ideaForm) {
  ideaForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!requireLogin()) {
    return;
  }

  const title = document.getElementById("ideaTitle").value.trim();
  const desc = document.getElementById("ideaDesc").value.trim();
  const creatorProposal = document.getElementById("creatorProposal").value;
  const imageFile = ideaImageInput?.files?.[0];
  if (!imageFile) {
    setMessage("Please upload a drawing image.");
    return;
  }
  let drawingDataUrl = "";
  try {
    drawingDataUrl = await fileToDataUrl(imageFile);
  } catch {
    setMessage("Could not read the uploaded image.");
    return;
  }

  const ideas = readStore(STORAGE_KEYS.IDEAS);
  const accepted = creatorProposal === "Yes";
  ideas.unshift({
    id: crypto.randomUUID(),
    userId: currentUser.id,
    author: currentUser.username,
    title,
    desc,
    drawingDataUrl,
    accepted,
    createdAt: new Date().toISOString()
  });
  writeStore(STORAGE_KEYS.IDEAS, ideas);

  if (accepted) {
    addCoinsAndPoints(15);
    setMessage("Idea accepted for Creators! +15 coins and +15 points.", false);
  } else {
    setMessage("Idea published. Awaiting creator approval.", false);
  }
  markUserActiveOnCause();
  ideaForm.reset();
  if (ideaImagePreview) {
    ideaImagePreview.removeAttribute("src");
  }
  if (imageFileName) {
    imageFileName.textContent = "No image selected yet.";
  }
  renderIdeas();
  });
}

function buyInnovatorsClass() {
  if (!requireLogin()) {
    return;
  }
  if (currentUser.classes.includes("Innovators")) {
    setMessage("You already bought Innovators class.");
    return;
  }
  if (currentUser.coins < INNOVATORS_COST) {
    setMessage(`You need ${INNOVATORS_COST} coins to buy Innovators class.`);
    return;
  }
  currentUser.coins -= INNOVATORS_COST;
  currentUser.classes.push("Innovators");
  saveCurrentUser();
  syncAuthUI();
  setMessage(`Innovators class purchased for ${INNOVATORS_COST} coins.`, false);
}

if (buyInnovatorsBtn) {
  buyInnovatorsBtn.addEventListener("click", buyInnovatorsClass);
}

function renderVideos() {
  if (!videoList) {
    return;
  }
  const videos = readStore(STORAGE_KEYS.VIDEOS);
  if (!videos.length) {
    videoList.innerHTML = "<p>No videos uploaded yet.</p>";
    return;
  }
  videoList.innerHTML = videos
    .map(
      (video) => `
      <article class="item">
        <h4>${escapeHtml(video.title)}</h4>
        <p><strong>By:</strong> ${escapeHtml(video.author)}</p>
        <p>${escapeHtml(video.desc)}</p>
        <p><a href="${escapeAttr(video.url)}" target="_blank" rel="noreferrer">Open video link</a></p>
      </article>
    `
    )
    .join("");
}

function renderIdeas() {
  if (!ideaList) {
    return;
  }
  const ideas = readStore(STORAGE_KEYS.IDEAS);
  if (!ideas.length) {
    ideaList.innerHTML = "<p>No ideas published yet.</p>";
    return;
  }
  ideaList.innerHTML = ideas
    .map(
      (idea) => `
      <article class="item">
        <h4>${escapeHtml(idea.title)}</h4>
        <p><strong>By:</strong> ${escapeHtml(idea.author)}</p>
        <p>${escapeHtml(idea.desc)}</p>
        <p>
          <span class="badge ${idea.accepted ? "" : "red"}">
            ${idea.accepted ? "Accepted in Creators (+15 coins)" : "Pending Approval"}
          </span>
        </p>
        <img src="${escapeAttr(idea.drawingDataUrl)}" alt="Idea drawing" width="220" />
      </article>
    `
    )
    .join("");
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function escapeHtml(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

if (ideaImageInput && ideaImagePreview) {
  if (uploadImageBtn) {
    uploadImageBtn.addEventListener("click", () => {
      ideaImageInput.click();
    });
  }

  ideaImageInput.addEventListener("change", async () => {
    const imageFile = ideaImageInput.files?.[0];
    if (!imageFile) {
      ideaImagePreview.removeAttribute("src");
      if (imageFileName) imageFileName.textContent = "No image selected yet.";
      return;
    }
    if (imageFileName) imageFileName.textContent = `Selected: ${imageFile.name}`;
    try {
      const dataUrl = await fileToDataUrl(imageFile);
      ideaImagePreview.src = dataUrl;
    } catch {
      ideaImagePreview.removeAttribute("src");
      setMessage("Could not preview that image file.");
    }
  });
}

function restoreSession() {
  const session = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (!session) {
    syncAuthUI();
    return;
  }
  try {
    currentUser = normalizeUserShape(JSON.parse(session));
    const users = readStore(STORAGE_KEYS.USERS);
    const fresh = users.find((u) => u.id === currentUser.id);
    if (fresh) {
      currentUser = normalizeUserShape(fresh);
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentUser));
    } else {
      currentUser = null;
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  } catch {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
  syncAuthUI();
}

restoreSession();
