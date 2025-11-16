import { supabase } from "./supabaseConfig.js";

const chatBox = document.getElementById("chatBox");
const chatId = localStorage.getItem("chatId");
const fileInput = document.getElementById("file");
const msgInput = document.getElementById("msg");
const typingIndicator = document.getElementById("typingIndicator");

let user;

/* ==========================================================
   LOAD USER
========================================================== */
supabase.auth.getUser().then(res => {
  user = res.data.user;
  if (!user) location.href = "index.html";
});

/* ==========================================================
   INITIALIZE CHAT
========================================================== */
loadMessages();
subscribeRealtime();

/* ==========================================================
   LOAD EXISTING MESSAGES
========================================================== */
async function loadMessages() {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  if (error) return console.log("Load error:", error);

  chatBox.innerHTML = "";
  data.forEach(m => renderMessage(m));
  chatBox.scrollTop = chatBox.scrollHeight;
}

/* ==========================================================
   REALTIME LISTENER
========================================================== */
function subscribeRealtime() {
  supabase
    .channel("public:messages")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages" },
      payload => {
        const m = payload.new;
        if (m.chat_id === chatId) renderMessage(m);
      }
    )
    .subscribe();
}


//upgrade 

//end upgrade


/* ==========================================================
   RENDER MESSAGE
========================================================== */


/* ==========================================================
   DELETE MESSAGE
========================================================== */
window.deleteMessage = async function (id) {
  const confirmDel = confirm("Delete this message?");
  if (!confirmDel) return;

  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) return alert("Delete failed!");

  const el = document.getElementById(`msg-${id}`);
  if (el) {
    el.style.transition = "opacity 0.3s";
    el.style.opacity = 0;
    setTimeout(() => el.remove(), 300);
  }
};

/* ==========================================================
   SEND MESSAGE
========================================================== */
window.sendMessage = async function () {
  const text = msgInput.value.trim();
  const file = fileInput.files[0];
  if (!text && !file) return;

  let type = "text";
  let file_url = null;

  if (file) {
    const uploading = document.createElement("div");
    uploading.className = "uploading";
    uploading.innerHTML = "⏳ Uploading...";
    chatBox.appendChild(uploading);
    chatBox.scrollTop = chatBox.scrollHeight;

    const filePath = `uploads/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("chat-files")
      .upload(filePath, file);

    uploading.remove();
    if (uploadError) {
      alert("Upload failed!");
      return;
    }

    file_url = `https://psgyowwndyfhwyiyarvn.supabase.co/storage/v1/object/public/chat-files/${filePath}`;
    type = file.type.startsWith("image") ? "image" : "video";
  }

  await supabase.from("messages").insert({
    chat_id: chatId,
    sender_id: user.id,
    text: text || null,
    type: type,
    file_url: file_url,
  });

  msgInput.value = "";
  fileInput.value = "";
};

/* ==========================================================
   TYPING INDICATOR
========================================================== */
window.showTyping = function () {
  typingIndicator.innerText = "Typing...";
  clearTimeout(window.typingTimeout);
  window.typingTimeout = setTimeout(() => (typingIndicator.innerText = ""), 1000);
};

/* ==========================================================
   CUSTOM VIDEO PLAYER CONTROLS
========================================================== */
function renderMessage(m) {
  let content = "";
  
  if (m.type === "image" && m.file_url) {
    content = `
      <div class="img-wrapper" ondblclick="deleteMessage('${m.id}')">
        <img src="${m.file_url}" class="msg-img" />
      </div>
    `;
  } else if (m.type === "video" && m.file_url) {
    const videoId = `video-${m.id}`;
    content = `
      <div class="video-wrapper" ondblclick="deleteMessage('${m.id}')">
        <video id="${videoId}" class="custom-video" src="${m.file_url}" preload="metadata"></video>
        <div class="video-controls">
          <button class="play-btn" title="Play/Pause"><svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg></button>
          <input type="range" class="progress" value="0">
          <button class="vol-btn" title="Mute/Unmute"><svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M3 10v4h4l5 5V5l-5 5H3z"/></svg></button>
          <button class="full-btn" title="Fullscreen"><svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M7 14H5v5h5v-2H7v-3zm0-4h2V7h3V5H5v5zm10 4v3h-3v2h5v-5h-2zm-3-9v2h3v3h2V5h-5z"/></svg></button>
          <button class="download-btn" title="Download"><svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M5 20h14v-2H5m14-9h-4V3H9v6H5l7 7 7-7z"/></svg></button>
        </div>
      </div>
    `;
  } else if (m.text) {
    content = `<p ondblclick="deleteMessage('${m.id}')">${m.text}</p>`;
  } else return;
  
  // 🕒 Group messages by date (Today / Yesterday / date)
  const messageDate = new Date(m.created_at);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  
  let dayLabel = messageDate.toDateString();
  if (messageDate.toDateString() === today.toDateString()) dayLabel = "Today";
  else if (messageDate.toDateString() === yesterday.toDateString()) dayLabel = "Yesterday";
  
  // 🧾 Check if this date label already exists
  const existingLabel = [...chatBox.querySelectorAll(".day-label")].find(
    lbl => lbl.dataset.date === dayLabel
  );
  
  // If not, insert a new date header
  if (!existingLabel) {
    chatBox.insertAdjacentHTML(
      "beforeend",
      `<div class="day-label" data-date="${dayLabel}">--- ${dayLabel} ---</div>`
    );
  }
  
  // ⏰ Format message time
  const time = messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  // ✅ Create message bubble HTML (no redeclaration error now)
  const html = `
    <div class="msg ${m.sender_id === user.id ? "self" : ""}" id="msg-${m.id}">
      ${content}
      <span class="time">${time}</span>
    </div>
  `;
  
  chatBox.insertAdjacentHTML("beforeend", html);
  chatBox.scrollTop = chatBox.scrollHeight;
  
  // 🎞️ Initialize video after rendering
  if (m.type === "video") initCustomPlayer(m);
}

/* ==========================================================
   CUSTOM PLAYER INITIALIZATION
========================================================== */
function initCustomPlayer(m) {
  const video = document.querySelector(`#msg-${m.id} video`);
  const wrapper = video.closest(".video-wrapper");
  const playBtn = wrapper.querySelector(".play-btn");
  const progress = wrapper.querySelector(".progress");
  const volBtn = wrapper.querySelector(".vol-btn");
  const fullBtn = wrapper.querySelector(".full-btn");
  const downloadBtn = wrapper.querySelector(".download-btn");
  
  // Auto-generate thumbnail
  video.addEventListener("loadeddata", () => {
    if (!video.poster) {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth / 2;
      canvas.height = video.videoHeight / 2;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      video.poster = canvas.toDataURL("image/jpeg");
    }
  });
  
  // Single video playback
  playBtn.addEventListener("click", () => {
    document.querySelectorAll(".custom-video").forEach(v => {
      if (v !== video) v.pause();
    });
    
    if (video.paused) {
      video.play();
      playBtn.innerHTML = `<svg width="20" height="20" fill="white" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
    } else {
      video.pause();
      playBtn.innerHTML = `<svg width="20" height="20" fill="white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`;
    }
  });
  
  // Progress
  video.addEventListener("timeupdate", () => {
    progress.value = (video.currentTime / video.duration) * 100 || 0;
  });
  progress.addEventListener("input", () => {
    video.currentTime = (progress.value * video.duration) / 100;
  });
  
  // Volume toggle
  volBtn.addEventListener("click", () => {
    video.muted = !video.muted;
    volBtn.innerHTML = video.muted ?
      `<svg width="20" height="20" fill="white" viewBox="0 0 24 24"><path d="M16.5 12l4.5 4.5-1.5 1.5L15 13.5l-4.5 4.5-1.5-1.5L13.5 12 9 7.5l1.5-1.5L15 10.5l4.5-4.5 1.5 1.5z"/></svg>` :
      `<svg width="20" height="20" fill="white" viewBox="0 0 24 24"><path d="M3 10v4h4l5 5V5l-5 5H3z"/></svg>`;
  });
  
  // Fullscreen
  fullBtn.addEventListener("click", () => {
    if (video.requestFullscreen) video.requestFullscreen();
  });
  
  // Download
  downloadBtn.addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = m.file_url;
    a.download = "video.mp4";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
}



// 🔔 Notification system for new messages/videos
let lastMessageCount = 0;

// Function to play notification sound

function notifyUser() {
  if (navigator.vibrate) navigator.vibrate(200);
  showPopupNotification("📩 New message received!");
}
// Function to show visual popup
function showPopupNotification(text) {
  const popup = document.createElement("div");
  popup.textContent = text;
  popup.style.position = "fixed";
  popup.style.bottom = "20px";
  popup.style.right = "20px";
  popup.style.background = "#333";
  popup.style.color = "#fff";
  popup.style.padding = "10px 20px";
  popup.style.borderRadius = "10px";
  popup.style.boxShadow = "0 0 10px rgba(0,0,0,0.3)";
  popup.style.zIndex = "9999";
  document.body.appendChild(popup);
  
  setTimeout(() => popup.remove(), 3000);
}

// Function to detect new message/video
function checkNewMessages() {
  const messages = document.querySelectorAll(".message"); // your message class
  if (messages.length > lastMessageCount) {
    notifyUser();
    showPopupNotification("📩 New message received!");
  }
  lastMessageCount = messages.length;
}

// Run check every 2 seconds
setInterval(checkNewMessages, 2000);