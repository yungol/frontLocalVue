<template>
  <div class="flex h-screen overflow-hidden" style="background-color: var(--surface-base);">
    <AppSidebar />
    <main class="flex-1 overflow-hidden">
      <router-view />
    </main>
  </div>
</template>

<script>
import AppSidebar from '@/components/layout/AppSidebar.vue'
import { useThemeStore } from '@/stores/theme'
import { useChatStore } from '@/stores/chat'

export default {
  name: 'App',

  components: { AppSidebar },

  setup() {
    return {
      themeStore: useThemeStore(),
      chatStore: useChatStore(),
    }
  },

  created() {
    this.themeStore.init()

    // Si no hay sesión activa, crear una
    if (this.chatStore.sessions.length === 0) {
      this.chatStore.newSession()
    } else {
      this.chatStore.activeSessionId = this.chatStore.sortedSessions[0].id
    }
  },
}
</script>
