const firebaseConfig = {
  apiKey: "AIzaSyBR6h_7bbFtlJf-B5BAcx582_T-Y6c5Koc",
  authDomain: "chat-52bcd.firebaseapp.com",
  databaseURL: "https://chat-52bcd-default-rtdb.firebaseio.com",
  projectId: "chat-52bcd"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const messagesRef = db.ref("messages");

// USER
let username = localStorage.getItem("username");
let uid = localStorage.getItem("uid");

if (!uid) {
  uid = Math.random().toString(36).slice(2);
  localStorage.setItem("uid", uid);
}

// Username UI
const overlay = document.getElementById("usernameBox");
if (!username) {
  overlay.style.display = "flex";
} else {
  overlay.style.display = "none";
}

document.getElementById("saveUsername").onclick = () => {
  const name = document.getElementById("usernameInput").value.trim();
  if (!name) return;
  username = name;
  localStorage.setItem("username", name);
  overlay.style.display = "none";
};

// Send message
document.getElementById("sendBtn").onclick = send;
document.getElementById("messageInput").addEventListener("keypress", e => {
  if (e.key === "Enter") send();
});

function send() {
  const input = document.getElementById("messageInput");
  const text = input.value.trim();
  if (!text) return;

  messagesRef.push({
    text,
    username,
    uid,
    reactions: { "❤️": 0, "😂": 0, "👍": 0 }
  });

  input.value = "";
}

// Receive messages
messagesRef.on("child_added", snap => {
  renderMessage(snap.key, snap.val());
});

function renderMessage(key, data) {
  const box = document.getElementById("messages");

  const div = document.createElement("div");
  div.className = "msg";

  div.innerHTML = `
    <div class="username">${data.username}</div>
    <div>${data.text}</div>
    <div class="reactions">
      ❤️ ${data.reactions?.["❤️"] || 0}
      😂 ${data.reactions?.["😂"] || 0}
      👍 ${data.reactions?.["👍"] || 0}
    </div>
    ${data.uid === uid ? `<div class="delete">Delete</div>` : ""}
  `;

  // React click
  div.querySelector(".reactions").onclick = e => {
    const emoji = e.target.textContent.trim()[0];
    messagesRef.child(key).child("reactions").child(emoji)
      .transaction(n => (n || 0) + 1);
  };

  // Delete own
  const del = div.querySelector(".delete");
  if (del) {
    del.onclick = () => messagesRef.child(key).remove();
  }

  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}