<template>
  <div class="flex flex-col h-full" style="background-color: var(--surface-base);">

    <!-- Header -->
    <header
      class="flex items-center gap-3 px-5 py-3 border-b shrink-0"
      style="border-color: var(--border-soft);"
    >
      <span class="material-icons text-[18px]" style="color: var(--text-muted);">chat</span>
      <h1 class="text-sm font-medium flex-1 truncate" style="color: var(--text-primary);">
        {{ sessionTitle }}
      </h1>
      <span class="text-xs px-2 py-0.5 rounded-full" style="background-color: var(--brand-soft); color: var(--brand);">
        {{ messageCount }} msgs
      </span>
    </header>

    <!-- Messages area -->
    <div class="relative flex-1 min-h-0">
      <div
        ref="messages"
        class="h-full overflow-y-auto py-4 space-y-1"
        @scroll="onScroll"
      >
      <!-- Empty state -->
      <div
        v-if="messages.length === 0 && !loading"
        class="flex flex-col items-center justify-center h-full gap-4 px-8 text-center"
      >
        <span class="text-5xl select-none">🐼</span>
        <div>
          <p class="font-medium mb-1" style="color: var(--text-primary);">¿En qué te ayudo hoy?</p>
          <p class="text-sm" style="color: var(--text-muted);">
            Tu IA local, sin internet, sin límites.
          </p>
        </div>

        <!-- Quick prompts -->
        <div class="flex flex-wrap gap-2 justify-center mt-2">
          <button
            v-for="prompt in quickPrompts"
            :key="prompt"
            @click="quickSend(prompt)"
            class="text-xs px-3 py-1.5 rounded-lg border transition-colors duration-150"
            style="
              border-color: var(--border-default);
              color: var(--text-secondary);
              background-color: var(--surface-1);
            "
            @mouseenter="e => e.currentTarget.style.borderColor = 'var(--brand)'"
            @mouseleave="e => e.currentTarget.style.borderColor = 'var(--border-default)'"
          >
            {{ prompt }}
          </button>
        </div>
      </div>

      <!-- Messages -->
      <template v-else>
        <MessageBubble
          v-for="msg in messages"
          :key="msg.id"
          :message="msg"
        />
        <ThinkingIndicator v-if="loading && !isStreaming" />
      </template>

      <!-- Error banner -->
      <div
        v-if="error"
        class="mx-4 px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
        style="background-color: var(--danger-soft); color: var(--danger);"
      >
        <span class="material-icons text-[16px]">error_outline</span>
        {{ error }}
      </div>
      </div>

      <!-- Scroll to bottom button -->
      <transition name="fade">
        <button
          v-if="!isAtBottom && (isStreaming || messages.length > 0)"
          @click="scrollBottomForced"
          class="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shadow-lg border transition-all duration-150 hover:scale-105 active:scale-95"
          style="
            background-color: var(--surface-1);
            border-color: var(--border-default);
            color: var(--text-secondary);
            backdrop-filter: blur(8px);
          "
        >
          <span class="material-icons text-[14px]">arrow_downward</span>
          {{ isStreaming ? 'Respondiendo...' : 'Ir al final' }}
        </button>
      </transition>
    </div>

    <!-- Input -->
    <ChatInput @clear="clearSession" />
  </div>
</template>

<script>
import { useChatStore } from '@/stores/chat'
import MessageBubble from '@/components/chat/MessageBubble.vue'
import ThinkingIndicator from '@/components/chat/ThinkingIndicator.vue'
import ChatInput from '@/components/chat/ChatInput.vue'

export default {
  name: 'ChatView',

  components: { MessageBubble, ThinkingIndicator, ChatInput },

  setup() {
    return { chatStore: useChatStore() }
  },

  data() {
    return {
      isAtBottom: true,
      quickPrompts: [
        '¿Cómo funciona async/await en JS?',
        'Explicame los principios SOLID',
        'Escribí un poema corto',
        'Dame ideas para un proyecto personal',
      ],
    }
  },

  computed: {
    messages() {
      return this.chatStore.messages
    },

    loading() {
      return this.chatStore.loading
    },

    error() {
      return this.chatStore.error
    },

    sessionTitle() {
      return this.chatStore.activeSession?.title || 'Nueva conversación'
    },

    messageCount() {
      return this.messages.length
    },

    isStreaming() {
      const last = this.messages[this.messages.length - 1]
      return last?.streaming === true && last?.content?.length > 0
    },
  },

  watch: {
    messages: {
      deep: true,
      handler() {
        if (this.isAtBottom) {
          this.$nextTick(() => this.scrollBottom())
        }
      },
    },

    loading(val) {
      // Cuando arranca una nueva respuesta, siempre bajamos y reseteamos
      if (val) {
        this.isAtBottom = true
        this.$nextTick(() => this.scrollBottom())
      }
    },
  },

  methods: {
    onScroll() {
      const el = this.$refs.messages
      if (!el) return
      // "Al fondo" = diferencia menor a 80px (tolerancia para líneas parciales)
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
      this.isAtBottom = distanceFromBottom < 80
    },

    scrollBottom() {
      const el = this.$refs.messages
      if (el) el.scrollTop = el.scrollHeight
    },

    scrollBottomForced() {
      this.isAtBottom = true
      this.$nextTick(() => this.scrollBottom())
    },

    clearSession() {
      this.chatStore.clearSession()
    },

    quickSend(text) {
      this.chatStore.sendMessage(text)
    },
  },
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(6px);
}
</style>
