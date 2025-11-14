import { supabase } from "./supabaseConfig.js";

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

// Check if user is already logged in
window.addEventListener("DOMContentLoaded", () => {
  const session = localStorage.getItem("supabaseSession");
  if (session) {
    // Redirect to chat list if session exists
    location.href = "chat-list.html";
  }
});

window.login = async function() {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  
  if (!email || !password) {
    return alert("Please enter both email and password!");
  }
  
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  
  if (error) return alert(error.message);
  
  // Save session to localStorage
  localStorage.setItem("supabaseSession", JSON.stringify(data.session));
  
  // Redirect to chat list
  location.href = "chat-list.html";
};

window.signup = async function() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  
  if (!name || !email || !password) {
    return alert("Please fill all fields!");
  }
  
  const { data, error } = await supabase.auth.signUp({ email, password });
  
  if (error) return alert(error.message);
  
  alert("Signup successful! Now login.");
};