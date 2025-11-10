<script>

export default {
  mounted() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Bitter:ital,wght@0,100..900;1,100..900&family=Jura:wght@300..700&display=swap&family=Comfortaa:wght@300..700&display=swap';
    document.head.appendChild(link);
  }
}

</script>

<template>
  <router-view/>
</template>

<style scoped>
</style>
