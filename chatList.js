import { supabase } from "./supabaseConfig.js";

const chatList = document.getElementById("chatList");

loadChats();

async function loadChats() {
  let { data, error } = await supabase
    .from("chats")
    .select("*")
    .order("updated_at", { ascending: false });
  
  if (error) return alert(error.message);
  
  chatList.innerHTML = "";
  
  data.forEach(chat => {
    chatList.innerHTML += `
      <div class="chat-card" onclick="openChat('${chat.id}')">
        <h3>${chat.title}</h3>
        <p>${chat.last_message || "No messages yet"}</p>
      </div>
    `;
  });
}

window.openChat = function(id) {
  localStorage.setItem("chatId", id);
  location.href = "chat.html";
};

document.getElementById("logoutBtn").onclick = async () => {
  await supabase.auth.signOut();
  localStorage.clear();
  location.href = "index.html";
};