import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    dark: localStorage.getItem('hipanda-theme') === 'dark',
  }),

  actions: {
    toggle() {
      this.dark = !this.dark
      localStorage.setItem('hipanda-theme', this.dark ? 'dark' : 'light')
      this._apply()
    },

    init() {
      const saved = localStorage.getItem('hipanda-theme')
      if (saved) {
        this.dark = saved === 'dark'
      } else {
        this.dark = window.matchMedia('(prefers-color-scheme: dark)').matches
      }
      this._apply()
    },

    _apply() {
      document.documentElement.classList.toggle('dark', this.dark)
    },
  },
})
