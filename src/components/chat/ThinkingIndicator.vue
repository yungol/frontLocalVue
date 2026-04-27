<template>
  <!-- Thinking indicator – signature animation -->
  <div class="flex items-start gap-3 px-4 py-3">
    <div
      class="flex items-center justify-center w-7 h-7 rounded-lg shrink-0 mt-0.5"
      style="background-color: var(--surface-2);"
    >
      <span class="material-icons text-[15px]" style="color: var(--text-tertiary);">smart_toy</span>
    </div>

    <div
      class="px-4 py-3 rounded-2xl flex items-center gap-2"
      style="
        background-color: var(--surface-1);
        border: 1px solid var(--border-soft);
        border-radius: 6px 18px 18px 18px;
      "
    >
      <span class="text-xs" style="color: var(--text-muted);">pensando</span>
      <div class="flex items-center gap-1">
        <span
          v-for="i in 3"
          :key="i"
          class="block w-1.5 h-1.5 rounded-full thinking-pulse"
          :style="{
            backgroundColor: 'var(--brand)',
            animationDelay: `${(i - 1) * 0.3}s`,
          }"
        />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ThinkingIndicator',
}
</script>
