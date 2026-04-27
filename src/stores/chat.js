import { defineStore } from 'pinia'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function createSession(title = 'Nueva conversación') {
  return {
    id: generateId(),
    title,
    createdAt: Date.now(),
    messages: [],
    config: {
      temperature: 1.0,
      thinking: true,
      max_tokens: 8192,
      top_p: 0.95,
      system: '',
    },
  }
}

export const useChatStore = defineStore('chat', {
  state: () => ({
    sessions: JSON.parse(localStorage.getItem('hipanda-sessions') || '[]'),
    activeSessionId: null,
    loading: false,
    error: null,
  }),

  getters: {
    activeSession(state) {
      return state.sessions.find(s => s.id === state.activeSessionId) || null
    },

    messages(state) {
      return this.activeSession?.messages || []
    },

    sortedSessions(state) {
      return [...state.sessions].sort((a, b) => b.createdAt - a.createdAt)
    },
  },

  actions: {
    newSession() {
      const session = createSession()
      this.sessions.push(session)
      this.activeSessionId = session.id
      this._persist()
      return session
    },

    selectSession(id) {
      this.activeSessionId = id
      this.error = null
    },

    deleteSession(id) {
      this.sessions = this.sessions.filter(s => s.id !== id)
      if (this.activeSessionId === id) {
        this.activeSessionId = this.sessions[0]?.id || null
      }
      this._persist()
    },

    renameSession(id, title) {
      const session = this.sessions.find(s => s.id === id)
      if (session) {
        session.title = title
        this._persist()
      }
    },

    updateConfig(config) {
      if (!this.activeSession) return
      Object.assign(this.activeSession.config, config)
      this._persist()
    },

    async sendMessage(text) {
      if (!text.trim() || this.loading) return

      // Si no hay sesión activa, crear una
      if (!this.activeSession) {
        this.newSession()
      }

      const session = this.activeSession

      // Generar título automático de la primera pregunta
      if (session.messages.length === 0) {
        session.title = text.slice(0, 40) + (text.length > 40 ? '…' : '')
      }

      // Agregar mensaje del usuario
      const userMsg = { role: 'user', content: text, id: generateId(), timestamp: Date.now() }
      session.messages.push(userMsg)

      this.loading = true
      this.error = null

      // Agregar mensaje del asistente vacío para ir llenando token a token
      const assistantId = generateId()
      session.messages.push({ role: 'assistant', content: '', id: assistantId, timestamp: Date.now(), streaming: true })

      // Construir history (sin los últimos 2 mensajes: user actual + assistant placeholder)
      const history = session.messages
        .slice(0, -2)
        .map(m => ({ role: m.role, content: m.content }))

      // Helper reactivo: siempre accede al mensaje por referencia viva del store
      const getAssistantMsg = () => session.messages.find(m => m.id === assistantId)

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history,
            temperature: session.config.temperature,
            thinking: session.config.thinking,
            max_tokens: session.config.max_tokens,
            top_p: session.config.top_p,
            system: session.config.system || undefined,
            stream: true,
          }),
        })

        if (!res.ok) throw new Error(`Error ${res.status}`)

        // Leer el SSE stream token a token
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let done = false

        while (!done) {
          const chunk = await reader.read()
          done = chunk.done

          if (chunk.value) {
            buffer += decoder.decode(chunk.value, { stream: true })
          }

          // Al finalizar el stream, flush del decoder
          if (done && buffer === '') break
          if (done) buffer += decoder.decode()

          // Procesar líneas completas del buffer
          const lines = buffer.split('\n')
          buffer = lines.pop() // la última línea puede estar incompleta

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed || !trimmed.startsWith('data:')) continue

            const data = trimmed.slice(5).trim()
            if (data === '[DONE]') {
              done = true
              break
            }

            try {
              const parsed = JSON.parse(data)
              const token = parsed?.choices?.[0]?.delta?.content
              if (token) {
                const msg = getAssistantMsg()
                if (msg) msg.content += token
              }
            } catch {
              // chunk malformado, ignorar
            }
          }
        }

        // Limpiar tokens de control del modelo (Qwen3.5)
        const finalMsg = getAssistantMsg()
        if (finalMsg) {
          finalMsg.content = finalMsg.content
            .replace(/<\|im_end\|>/g, '')
            .replace(/<\|im_start\|>/g, '')
            .replace(/<\|[^|]*\|>/g, '')
            .trim()
        }

      } catch (err) {
        this.error = err.message || 'Error al conectar con la IA'
        // Remover user + assistant placeholder si falló
        session.messages.splice(-2, 2)
      } finally {
        const finalMsg = getAssistantMsg()
        if (finalMsg) finalMsg.streaming = false
        this.loading = false
        this._persist()
      }
    },

    clearSession() {
      if (!this.activeSession) return
      this.activeSession.messages = []
      this._persist()
    },

    _persist() {
      localStorage.setItem('hipanda-sessions', JSON.stringify(this.sessions))
    },
  },
})
