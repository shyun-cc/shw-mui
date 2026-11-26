<script setup lang="ts">
import { computed, ref } from 'vue'
import { ICON_NAMES } from '../icon-names'
const keyword = ref('')
const names = computed(() => ICON_NAMES.filter((name) => name.includes(keyword.value.trim().toLowerCase())))
</script>

<template>
  <ShwLayout title="公共图标" lock-viewport back-fallback-url="#/">
    <ShwContentLayout>
      <ShwSearchBar v-model="keyword" placeholder="按图标名称搜索" />
      <ShwSection :title="`全部 ${ICON_NAMES.length} 个，当前 ${names.length} 个`">
        <ShwGrid :column="3" :border="false">
          <ShwGridItem v-for="name in names" :key="name" :icon="name" :text="name" />
        </ShwGrid>
        <ShwEmpty v-if="!names.length" description="没有匹配的图标" />
      </ShwSection>
    </ShwContentLayout>
  </ShwLayout>
</template>
