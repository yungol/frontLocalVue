<template>
  <div
    class="flex items-start gap-3 px-4 py-3"
    :class="isUser ? 'flex-row-reverse' : 'flex-row'"
  >
    <!-- Avatar -->
    <div
      class="flex items-center justify-center w-7 h-7 rounded-lg shrink-0 mt-0.5"
      :style="{
        backgroundColor: isUser ? 'var(--brand-soft)' : 'var(--surface-2)',
      }"
    >
      <span
        class="material-icons text-[15px]"
        :style="{ color: isUser ? 'var(--brand)' : 'var(--text-tertiary)' }"
      >
        {{ isUser ? 'person' : 'smart_toy' }}
      </span>
    </div>

    <!-- Bubble -->
    <div
      class="flex-1 min-w-0 space-y-1"
      :class="isUser ? 'items-end flex flex-col' : ''"
    >
      <div
        class="inline-block max-w-[85%] px-4 py-2.5 text-sm leading-relaxed"
        :style="{
          backgroundColor: isUser ? 'var(--brand-soft)' : 'var(--surface-1)',
          color: 'var(--text-primary)',
          borderRadius: isUser ? '18px 6px 18px 18px' : '6px 18px 18px 18px',
          border: `1px solid ${isUser ? 'var(--brand-soft-hover)' : 'var(--border-soft)'}`,
        }"
      >
        <!-- Usuario: texto plano -->
        <p v-if="isUser" class="m-0 whitespace-pre-wrap">{{ message.content }}</p>

        <!-- Asistente: markdown renderizado -->
        <div
          v-else
          class="prose-hipanda"
          v-html="renderedContent"
        />
      </div>

      <p class="text-[11px] px-1" style="color: var(--text-muted);">
        {{ timeLabel }}
      </p>
    </div>
  </div>
</template>

<script>
import { marked } from 'marked'
import DOMPurify from 'dompurify'

// Configurar marked: quiebres de línea como <br>
marked.setOptions({
  breaks: true,
  gfm: true,
})

export default {
  name: 'MessageBubble',

  props: {
    message: {
      type: Object,
      required: true,
    },
  },

  computed: {
    isUser() {
      return this.message.role === 'user'
    },

    renderedContent() {
      const cursor = this.message.streaming
        ? '<span class="streaming-cursor"></span>'
        : ''
      const html = marked.parse((this.message.content || '') + cursor)
      return DOMPurify.sanitize(html, { ADD_TAGS: ['span'], ADD_ATTR: ['class'] })
    },

    timeLabel() {
      if (!this.message.timestamp) return ''
      return new Date(this.message.timestamp).toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    },
  },
}
</script>
