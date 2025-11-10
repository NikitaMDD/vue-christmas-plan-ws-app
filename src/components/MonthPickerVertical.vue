<script setup>
import { Swiper, SwiperSlide } from 'swiper/vue';
import 'swiper/css';
import { FreeMode } from 'swiper/modules';
import { ref } from 'vue';

const props = defineProps({
  months: { type: Array, required: true },
  vertical: { type: Boolean, default: false }
});

const emit = defineEmits(['update:selectedMonth']);
let swiperInstance = null;

function onSwiper(swiper) {
  swiperInstance = swiper;
  updateCenterMonth();

  swiper.on('touchMove', () => requestAnimationFrame(updateCenterMonth));
  swiper.on('touchEnd', updateCenterMonth);
  swiper.on('transitionEnd', updateCenterMonth);
}

function updateCenterMonth() {
  if (!swiperInstance?.slides?.length) return;

  const containerRect = swiperInstance.el.getBoundingClientRect();
  const isVertical = props.vertical;
  const containerCenter = isVertical
      ? containerRect.top + containerRect.height / 2
      : containerRect.left + containerRect.width / 2;

  let closestIndex = 0;
  let minDist = Infinity;

  swiperInstance.slides.forEach((slide, i) => {
    const slideRect = slide.getBoundingClientRect();
    const slideCenter = isVertical
        ? slideRect.top + slideRect.height / 2
        : slideRect.left + slideRect.width / 2;

    const dist = Math.abs(slideCenter - containerCenter);
    if (dist < minDist) {
      minDist = dist;
      closestIndex = i;
    }
  });

  emit('update:selectedMonth', props.months[closestIndex]);
}
</script>

<template>
  <Swiper
      :direction="vertical ? 'vertical' : 'horizontal'"
      :modules="[FreeMode]"
      :free-mode="{
        enabled: true,
        sticky: true
      }"
      :slides-per-view="'auto'"
      :space-between="10"
      :watch-slides-progress="true"
      @swiper="onSwiper"
      class="month-swiper"
  >
    <SwiperSlide v-for="(month, i) in months" :key="i" class="month-slide">
      <div class="month-item">{{ month }}</div>
    </SwiperSlide>
  </Swiper>
</template>

<style scoped>
.month-swiper {
  padding: 52px 0;
  overflow: hidden;
}

.month-slide {
  width: 150px;
  height: 40px;
  margin: 0 auto;
}

.month-item {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #595959;
  cursor: pointer;
  transition: color 0.3s, font-size 0.3s;
}

.swiper-slide-active .month-item {
  color: #D70816;
  font-size: 16px;
}
</style>