const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  
  input.value = '';

  const thinkingMessageElement = appendMessage('model', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.result) {

      // MENGGUNAKAN MARKED: Mengubah total markdown dari Gemini menjadi HTML terstruktur
      thinkingMessageElement.innerHTML = marked.parse(data.result);      
      
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      throw new Error('Invalid response structure');
    }

  } catch (error) {
    console.error('Error fetching chat response:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
    thinkingMessageElement.classList.add('error');
    conversationHistory.pop();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  if (sender === 'model') {
    // MENGGUNAKAN MARKED: Jika pesan awal adalah "Thinking...", marked tetap aman merendernya
    msg.innerHTML = marked.parse(text);
  } else {
    // Pesan user tetap textContent agar aman (tidak mengeksekusi script aneh)
    msg.textContent = text;
  }
  
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return msg;
}