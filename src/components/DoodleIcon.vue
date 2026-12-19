<script setup>
// Un doodle du sprite public/img/doodles.svg (tomato, basil, pizza, burger…).
defineProps({ name: { type: String, required: true } });
</script>

<template>
  <svg aria-hidden="true"><use :href="`/img/doodles.svg#${name}`" /></svg>
</template>
