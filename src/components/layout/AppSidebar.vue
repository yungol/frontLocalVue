<template>
  <aside
    class="flex flex-col h-full border-r transition-all duration-200"
    style="
      width: var(--sidebar-w);
      background-color: var(--surface-1);
      border-color: var(--border-default);
    "
  >
    <!-- Logo -->
    <div class="flex items-center gap-2 px-4 py-4 border-b" style="border-color: var(--border-soft);">
      <span class="text-2xl select-none">🐼</span>
      <span class="font-semibold tracking-tight" style="color: var(--text-primary); font-size: 15px;">
        HiPanda<span style="color: var(--brand);">Local</span>
      </span>
    </div>

    <!-- New chat button -->
    <div class="px-3 pt-3 pb-2">
      <button
        @click="newChat"
        class="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150"
        style="
          background-color: var(--brand-soft);
          color: var(--brand);
        "
        @mouseenter="e => e.currentTarget.style.backgroundColor = 'var(--brand-soft-hover)'"
        @mouseleave="e => e.currentTarget.style.backgroundColor = 'var(--brand-soft)'"
      >
        <span class="material-icons text-[18px]">add</span>
        Nueva conversación
      </button>
    </div>

    <!-- Sessions list -->
    <nav class="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
      <p
        v-if="chatStore.sortedSessions.length === 0"
        class="text-xs px-3 py-4 text-center"
        style="color: var(--text-muted);"
      >
        No hay conversaciones aún
      </p>

      <button
        v-for="session in chatStore.sortedSessions"
        :key="session.id"
        @click="selectSession(session.id)"
        class="group flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-left transition-colors duration-100"
        :style="{
          backgroundColor: session.id === chatStore.activeSessionId
            ? 'var(--surface-2)'
            : 'transparent',
          color: session.id === chatStore.activeSessionId
            ? 'var(--text-primary)'
            : 'var(--text-secondary)',
        }"
        @mouseenter="e => { if (session.id !== chatStore.activeSessionId) e.currentTarget.style.backgroundColor = 'var(--surface-2)' }"
        @mouseleave="e => { if (session.id !== chatStore.activeSessionId) e.currentTarget.style.backgroundColor = 'transparent' }"
      >
        <span class="material-icons text-[16px] shrink-0" style="color: var(--text-muted);">chat_bubble_outline</span>
        <span class="flex-1 truncate">{{ session.title }}</span>
        <span
          class="material-icons text-[15px] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          style="color: var(--text-muted);"
          @click.stop="deleteSession(session.id)"
        >delete_outline</span>
      </button>
    </nav>

    <!-- Bottom: theme toggle + info -->
    <div class="border-t px-3 py-3 flex items-center gap-2" style="border-color: var(--border-soft);">
      <button
        @click="themeStore.toggle()"
        class="flex items-center justify-center w-8 h-8 rounded-lg transition-colors duration-150"
        :title="themeStore.dark ? 'Modo claro' : 'Modo oscuro'"
        style="color: var(--text-tertiary);"
        @mouseenter="e => e.currentTarget.style.backgroundColor = 'var(--surface-2)'"
        @mouseleave="e => e.currentTarget.style.backgroundColor = 'transparent'"
      >
        <span class="material-icons text-[18px]">{{ themeStore.dark ? 'light_mode' : 'dark_mode' }}</span>
      </button>

      <div class="flex-1 min-w-0">
        <p class="text-xs truncate" style="color: var(--text-muted);">mlx_lm · local</p>
      </div>

      <div
        class="w-2 h-2 rounded-full shrink-0"
        :style="{ backgroundColor: serverOnline ? 'var(--success)' : 'var(--danger)' }"
        :title="serverOnline ? 'Servidor online' : 'Servidor offline'"
      />
    </div>
  </aside>
</template>

<script>
import { useChatStore } from '@/stores/chat'
import { useThemeStore } from '@/stores/theme'

export default {
  name: 'AppSidebar',

  data() {
    return {
      serverOnline: false,
    }
  },

  setup() {
    return {
      chatStore: useChatStore(),
      themeStore: useThemeStore(),
    }
  },

  mounted() {
    this.checkHealth()
    this._healthInterval = setInterval(this.checkHealth, 30000)
  },

  beforeUnmount() {
    clearInterval(this._healthInterval)
  },

  methods: {
    newChat() {
      this.chatStore.newSession()
    },

    selectSession(id) {
      this.chatStore.selectSession(id)
    },

    deleteSession(id) {
      this.chatStore.deleteSession(id)
    },

    async checkHealth() {
      try {
        const res = await fetch('/api/health')
        this.serverOnline = res.ok
      } catch {
        this.serverOnline = false
      }
    },
  },
}
</script>
