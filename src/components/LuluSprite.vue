<template>
  <view class="sprite" :style="outer"
    ><image src="/static/lulu/sheet.png" mode="scaleToFill" :style="inner"
  /></view>
</template>
<script setup lang="ts">
import { computed } from "vue";
const props = withDefaults(
  defineProps<{ x: number; y: number; w: number; h: number; width?: number }>(),
  { width: 100 },
);
const outer = computed(() => ({
  width: props.width + "rpx",
  height: (props.width * props.h) / props.w + "rpx",
}));
const inner = computed(() => ({
  position: "absolute",
  width: (props.width * 1536) / props.w + "rpx",
  height: (props.width * 1024) / props.w + "rpx",
  left: (-props.width * props.x) / props.w + "rpx",
  top: (-props.width * props.y) / props.w + "rpx",
}));
</script>
<style scoped>
.sprite {
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}
</style>
