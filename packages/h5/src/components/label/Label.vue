<script setup lang="ts">
withDefaults(
  defineProps<{ required?: boolean; requiredPosition?: 'before' | 'after'; colon?: boolean }>(),
  { required: false, requiredPosition: 'after', colon: false },
)
</script>

<template>
  <span class="shw-label"><i v-if="required && requiredPosition !== 'after'" class="shw-label__required">*</i><slot /><template v-if="colon">：</template><i v-if="required && requiredPosition === 'after'" class="shw-label__required shw-label__required--after">*</i></span>
</template>

<style>
.shw-label { color: var(--shw-text-secondary); font-size: var(--shw-font-size-md); word-break: break-all; }
.shw-label__required { margin-right: var(--shw-space-xxs); color: var(--shw-error); font-style: normal; }
.shw-label__required--after { margin: 0 0 0 var(--shw-space-xxs); }
</style>
