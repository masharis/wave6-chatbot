/**
 * @file script.js
 * @description This file contains the frontend logic for the chatbot application.
 */

// Navigation
const chatBtn = document.getElementById('chat-btn');
const imageBtn = document.getElementById('image-btn');
const documentBtn = document.getElementById('document-btn');
const audioBtn = document.getElementById('audio-btn');

const chatSection = document.getElementById('chat-section');
const imageSection = document.getElementById('image-section');
const documentSection = document.getElementById('document-section');
const audioSection = document.getElementById('audio-section');

chatBtn.addEventListener('click', () => {
  chatSection.style.display = 'block';
  imageSection.style.display = 'none';
  documentSection.style.display = 'none';
  audioSection.style.display = 'none';
});

imageBtn.addEventListener('click', () => {
  chatSection.style.display = 'none';
  imageSection.style.display = 'block';
  documentSection.style.display = 'none';
  audioSection.style.display = 'none';
});

documentBtn.addEventListener('click', () => {
  chatSection.style.display = 'none';
  imageSection.style.display = 'none';
  documentSection.style.display = 'block';
  audioSection.style.display = 'none';
});

audioBtn.addEventListener('click', () => {
  chatSection.style.display = 'none';
  imageSection.style.display = 'none';
  documentSection.style.display = 'none';
  audioSection.style.display = 'block';
});


// Chat
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversation = [];

function appendMessage(sender, message, messageId = null) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', sender);
  messageElement.textContent = message;
  if (messageId) {
    messageElement.id = messageId;
  }
  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageElement;
}

function addThinkingMessage() {
  return appendMessage('bot', 'Thinking...', 'thinking-message');
}

async function sendMessageToBackend(thinkingMessageElement) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data && data.data) {
      thinkingMessageElement.textContent = data.data;
      conversation.push({ role: 'model', message: data.data });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Failed to get response from server:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
  }
}

chatForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = userInput.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversation.push({ role: 'user', message: userMessage });
  userInput.value = '';

  const thinkingMessageElement = addThinkingMessage();
  await sendMessageToBackend(thinkingMessageElement);
});

// Image
const imageForm = document.getElementById('image-form');
const imagePrompt = document.getElementById('image-prompt');
const imageFile = document.getElementById('image-file');
const imageResult = document.getElementById('image-result');

imageForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append('prompt', imagePrompt.value);
  formData.append('image', imageFile.files[0]);

  imageResult.textContent = 'Generating...';

  try {
    const response = await fetch('/generate-image', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    imageResult.textContent = data.result;
  } catch (error) {
    imageResult.textContent = 'Error generating from image.';
    console.error(error);
  }
});

// Document
const documentForm = document.getElementById('document-form');
const documentPrompt = document.getElementById('document-prompt');
const documentFile = document.getElementById('document-file');
const documentResult = document.getElementById('document-result');

documentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append('prompt', documentPrompt.value);
  formData.append('document', documentFile.files[0]);

  documentResult.textContent = 'Generating...';

  try {
    const response = await fetch('/generate-from-document', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    documentResult.textContent = data.text;
  } catch (error) {
    documentResult.textContent = 'Error generating from document.';
    console.error(error);
  }
});

// Audio
const audioForm = document.getElementById('audio-form');
const audioPrompt = document.getElementById('audio-prompt');
const audioFile = document.getElementById('audio-file');
const audioResult = document.getElementById('audio-result');

audioForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append('prompt', audioPrompt.value);
  formData.append('audio', audioFile.files[0]);

  audioResult.textContent = 'Transcribing...';

  try {
    const response = await fetch('/generate-from-audio', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    audioResult.textContent = data.text;
  } catch (error) {
    audioResult.textContent = 'Error transcribing audio.';
    console.error(error);
  }
});
