
    // CONFIG: Replace with your real Gemini API key
    const GEMINI_API_KEY = 'AIzaSyCowGA3QA-Y5yAVqRXFsgLPaBfCrBz4DzM';
    const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

    const chatEl = document.getElementById('chat');
    const form = document.getElementById('messageForm');
    const input = document.getElementById('messageInput');
    const micRing = document.getElementById('micRing');

    function appendMessage({from='bot', text=''}){
      const wrapper = document.createElement('div');
      wrapper.className = from === 'user' ? 'flex items-start gap-3 justify-end' : 'flex items-start gap-3';

      const avatar = document.createElement('div');
      avatar.className = 'w-10 h-10 rounded-full flex items-center justify-center text-gray-200';
      avatar.style.background = from === 'user' ? '#1d4ed8' : '#374151';
      avatar.innerText = from === 'user' ? 'You' : '🤖';

      const bubble = document.createElement('div');
      bubble.className = from === 'user' ? 'bg-blue-600 text-white rounded-lg px-4 py-2 max-w-prose text-sm' : 'bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 max-w-prose text-sm text-gray-200';
      
      if (from === 'bot') {
        // Create a container for the message and voice icon
        const messageContainer = document.createElement('div');
        messageContainer.className = 'flex items-center gap-2';
        
        const messageText = document.createElement('div');
        messageText.innerText = text;
        messageText.className = 'flex-1';
        

        
        messageContainer.appendChild(messageText);
        bubble.appendChild(messageContainer);
      } else {
        bubble.innerText = text;
      }

      if (from === 'user'){
        wrapper.appendChild(bubble);
        wrapper.appendChild(avatar);
      } else {
        wrapper.appendChild(avatar);
        wrapper.appendChild(bubble);
      }

      chatEl.appendChild(wrapper);
      chatEl.scrollTop = chatEl.scrollHeight;
    }

    async function callGemini(prompt){
      // System prompt to make the bot speak Kinyarwanda
      const systemPrompt = "your name is yavn , You are a helpful assistant that speaks Kinyarwanda language. Always respond in Kinyarwanda or english depends on user used language,  Be friendly and helpful in your responses., (answer dircaly)";

      const body = {
        "contents": [
          { "parts": [ { "text": systemPrompt + "\n\nUser: " + prompt } ] }
        ]
      };

      const res = await fetch(GEMINI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': GEMINI_API_KEY
        },
        body: JSON.stringify(body)
      });

      if (!res.ok){
        const t = await res.text();
        throw new Error('Gemini API error: ' + t);
      }

      const j = await res.json();

      // Try to extract text from several possible fields
      let text = '';
      try {
        // Primary extraction method: candidates[0].content.parts[0].text
        if (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0]) {
          text = j.candidates[0].content.parts[0].text || '';
        }
        // Fallback methods for different response structures
        else if (j.candidates && j.candidates[0] && j.candidates[0].content) {
          // content may be array of parts
          const parts = j.candidates[0].content.flatMap(c => c.parts || []).map(p => p.text || p);
          text = parts.join('\n');
        } else if (j.results && j.results[0] && j.results[0].candidates && j.results[0].candidates[0]){
          const parts = j.results[0].candidates[0].content.flatMap(c => c.parts || []).map(p => p.text || p);
          text = parts.join('\n');
        } else if (j.output && j.output[0] && j.output[0].content){
          text = j.output[0].content.map(c=> c.text || '').join('\n');
        } else if (typeof j === 'string'){
          text = j;
        } else if (j.candidate){
          text = j.candidate;
        }
      } catch(e){
        console.warn('Failed to parse Gemini response shape', e, j);
      }

      if (!text) {
        // Fallback: pretty-print whole JSON
        text = JSON.stringify(j, null, 2).slice(0, 1200);
      }

      return text;
    }

    form.addEventListener('submit', async (ev) =>{
      ev.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      appendMessage({from:'user', text});
      input.value = '';

      // Show a placeholder bot response while we fetch
      const placeholder = '...';
      appendMessage({from:'bot', text: placeholder});

      try{
        const responseText = await callGemini(text);
        // Replace the last bot message (simple strategy: remove last and append new)
        // Remove last bot placeholder
        const children = Array.from(chatEl.children);
        for (let i = children.length - 1; i >= 0; i--) {
          const el = children[i];
          if (el.querySelector && el.querySelector('div') && el.querySelector('div').innerText === '🤖'){
            // this heuristic looks for the bot avatar; remove the last bot block
            chatEl.removeChild(el);
            break;
          }
        }

        appendMessage({from:'bot', text: responseText});

      } catch (err){
        console.error(err);
        // Remove placeholder and show error
        const children = Array.from(chatEl.children);
        for (let i = children.length - 1; i >= 0; i--) {
          const el = children[i];
          if (el.querySelector && el.querySelector('div') && el.querySelector('div').innerText === '🤖'){
            chatEl.removeChild(el);
            break;
          }
        }
        appendMessage({from:'bot', text: 'Error: '+ err.message});
      }
    });

    // Make enter send, shift+enter for newline
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey){
        e.preventDefault();
        form.requestSubmit();
      }
    });

    // Accessibility: allow clicking mic to toggle a subtle demo animation
    micRing.addEventListener('click', ()=>{
      micRing.classList.toggle('speaking');
    });
