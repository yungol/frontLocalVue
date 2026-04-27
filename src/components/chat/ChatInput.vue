<template>
  <div
    class="border-t px-4 py-3"
    style="
      background-color: var(--surface-base);
      border-color: var(--border-soft);
    "
  >
    <!-- Config strip -->
    <div class="flex items-center gap-3 mb-2 px-1">
      <!-- Thinking toggle -->
      <button
        @click="toggleThinking"
        class="flex items-center gap-1.5 text-xs px-2 py-1 rounded-md transition-colors duration-150"
        :style="{
          backgroundColor: config.thinking ? 'var(--brand-soft)' : 'var(--surface-2)',
          color: config.thinking ? 'var(--brand)' : 'var(--text-muted)',
        }"
        title="Thinking mode (Qwen3.5)"
      >
        <span class="material-icons text-[14px]">psychology</span>
        thinking
      </button>

      <!-- Temperature -->
      <div class="flex items-center gap-1.5 text-xs" style="color: var(--text-muted);">
        <span class="material-icons text-[14px]">thermostat</span>
        <input
          v-model.number="localTemp"
          @change="updateTemp"
          type="range"
          min="0" max="2" step="0.1"
          class="w-16 accent-[var(--brand)] cursor-pointer"
          :title="`Temperatura: ${localTemp}`"
        />
        <span class="w-6">{{ localTemp.toFixed(1) }}</span>
      </div>

      <div class="flex-1" />

      <!-- Clear -->
      <button
        @click="$emit('clear')"
        class="flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors duration-150"
        style="color: var(--text-muted);"
        @mouseenter="e => e.currentTarget.style.color = 'var(--danger)'"
        @mouseleave="e => e.currentTarget.style.color = 'var(--text-muted)'"
        title="Limpiar conversación"
      >
        <span class="material-icons text-[14px]">delete_sweep</span>
      </button>
    </div>

    <!-- Textarea row -->
    <div
      class="flex items-end gap-2 rounded-xl px-3 py-2"
      style="
        background-color: var(--control-bg);
        border: 1px solid var(--control-border);
        transition: border-color 0.15s;
      "
      :style="focused ? { borderColor: 'var(--border-focus)', boxShadow: '0 0 0 3px var(--control-focus-ring)' } : {}"
    >
      <textarea
        ref="textarea"
        v-model="text"
        @focus="focused = true"
        @blur="focused = false"
        @keydown.enter.exact.prevent="send"
        @keydown.enter.shift.exact="newline"
        @input="autoResize"
        :disabled="loading"
        placeholder="Escribí tu mensaje… (Enter para enviar, Shift+Enter nueva línea)"
        rows="1"
        class="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed placeholder:text-[var(--text-muted)] disabled:opacity-50"
        style="color: var(--text-primary); max-height: 200px; min-height: 24px;"
      />

      <button
        @click="send"
        :disabled="!text.trim() || loading"
        class="flex items-center justify-center w-8 h-8 rounded-lg shrink-0 transition-all duration-150 disabled:opacity-30"
        :style="{
          backgroundColor: text.trim() && !loading ? 'var(--brand)' : 'var(--surface-3)',
          color: text.trim() && !loading ? '#fff' : 'var(--text-muted)',
        }"
      >
        <span class="material-icons text-[17px]">{{ loading ? 'hourglass_empty' : 'arrow_upward' }}</span>
      </button>
    </div>

    <p class="text-[10px] text-center mt-1.5" style="color: var(--text-muted);">
      HiPandaLocal · IA corriendo en tu máquina
    </p>
  </div>
</template>

<script>
import { useChatStore } from '@/stores/chat'

export default {
  name: 'ChatInput',

  emits: ['clear'],

  setup() {
    return { chatStore: useChatStore() }
  },

  data() {
    return {
      text: '',
      focused: false,
      localTemp: 1.0,
    }
  },

  computed: {
    loading() {
      return this.chatStore.loading
    },

    config() {
      return this.chatStore.activeSession?.config || { thinking: true }
    },
  },

  watch: {
    'chatStore.activeSessionId'() {
      this.localTemp = this.chatStore.activeSession?.config?.temperature ?? 1.0
    },
  },

  mounted() {
    this.localTemp = this.chatStore.activeSession?.config?.temperature ?? 1.0
  },

  methods: {
    async send() {
      if (!this.text.trim() || this.loading) return
      const msg = this.text
      this.text = ''
      this.$nextTick(() => this.autoResize())
      await this.chatStore.sendMessage(msg)
    },

    newline() {
      this.text += '\n'
      this.$nextTick(() => this.autoResize())
    },

    autoResize() {
      const el = this.$refs.textarea
      if (!el) return
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 200) + 'px'
    },

    toggleThinking() {
      this.chatStore.updateConfig({ thinking: !this.config.thinking })
    },

    updateTemp() {
      this.chatStore.updateConfig({ temperature: this.localTemp })
    },
  },
}
</script>
