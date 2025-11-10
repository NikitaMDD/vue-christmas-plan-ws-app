<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const props = defineProps({
  title: String,
  subtitle: String,
  width: Number,
  height: Number,
  isNeedBackBtn: Boolean,
  slideFrom: {
    type: String,
    default: 'top',
    validator: v => ['top', 'bottom'].includes(v)
  },
  topOffset: {
    type: [String, Number],
    default: '40px'
  }
});

const emit = defineEmits(["close", "goBack"]);

const goBack = () => emit('goBack');
const close = () => emit('close');

onMounted(() => {
  const escapeHandler = (e) => {
    if (e.key === 'Escape') close();
  }
  window.addEventListener('keydown', escapeHandler);
  onUnmounted(() => window.removeEventListener('keydown', escapeHandler));
});
</script>

<template>
  <div
      class="modal__overlay"
      @click.self="close"
      :style="{
      paddingTop: typeof topOffset === 'number' ? topOffset + 'px' : topOffset,
    }"
  >
      <div
          class="modal__window"
          :style="{
          width: width || '924px',
          ...(height ? { height } : {}),
        }"
      >
        <div class="slide-btn" @click="close"></div>
        <div class="modal__header">
          <div class="modal__container">
            <div v-if="isNeedBackBtn" class="modal__go-back" @click="goBack">
              <!-- SVG -->
            </div>
            <div>
              <div class="modal__title">{{ title }}</div>
              <div class="modal__subtitle">{{ subtitle }}</div>
            </div>
          </div>
        </div>
        <div class="modal__body">
          <slot></slot>
        </div>
        <div class="modal__footer">
          <slot name="footer"></slot>
        </div>
      </div>
  </div>
</template>

<style scoped>

.slide-bottom-enter-active .modal__window,
.slide-bottom-leave-active .modal__window {
  transition: transform 0.5s ease, opacity 0.5s ease;
}

.slide-bottom-enter-from .modal__window,
.slide-bottom-leave-to .modal__window {
  transform: translateY(500px);
  opacity: 0;
}

.slide-bottom-enter-to .modal__window,
.slide-bottom-leave-from .modal__window {
  transform: translateY(0);
  opacity: 1;
}

.slide-btn {
  width: 56px;
  height: 8px;
  border-radius: 4px;
  background-color: rgba(17, 17, 17, 1);
  margin: 0 auto 30px;
}

/* Overlay: фон и позиционирование */
.modal__overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.54);
  display: flex;
  justify-content: center;
  padding: 40px 0;
  z-index: 1000;
  overflow-y: auto;
  transition: opacity 0.3s ease;
}

.slide-bottom-enter-active .modal__overlay,
.slide-bottom-leave-active .modal__overlay {
  opacity: 1;
}

.modal__window {
  background: white;
  border-radius: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  width: 924px;
  padding: 19px;
  position: relative;
  align-self: flex-start;
  min-height: fit-content;
  font-family: Comfortaa;
  height: 100%;
  overflow-y: auto;
}

/* === Остальной UI === */

.modal__header {
  margin: 0 0 30px;
}

.modal__title {
  font-weight: 500;
  font-size: 22px;
  line-height: 26px;
  color: #1C212D;
}

.modal__subtitle {
  font-weight: 400;
  font-size: 16px;
  line-height: 22px;
  color: #737B8A;
  margin: 8px 0 0;
}

.modal__go-back {
  padding: 9px 11px;
  background: #EFFE7D;
  border-radius: 8px;
  height: 38px;
  margin: 0 24px 0 0;
}

.modal__container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal__footer div {
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal__btn {
  width: 410px !important;
  justify-content: center !important;
}

.modal__footer .modal__btn_grey {
  background-color: #D3D9D7 !important;
  color: #007AFF !important;
}

.modal__footer .modal__btn_grey:hover {
  background-color: #D3D9D7 !important;
  color: #007AFF !important;
}

#copy-footer .modal__btn,
#quest-footer .modal__btn {
  width: 253px !important;
  justify-content: center;
}

#create-offer .get-report {
  margin: 0 0 32px 0;
}

#quest-footer-btn.button_disabled,
#quest-footer-btn-reset.button_disabled {
  background: #D3D9D7 !important;
  opacity: 0.4;
}

.field__phone-container {
  display: flex;
}

.country-code__dropdown .dropdown-menu {
  width: 95px;
}

/* File uploader */
.file-info__container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.file-info__icon {
  margin: 0 11.5px 0 0;
  height: 20px;
}

.file-info__date {
  font-size: 12px;
  line-height: 12px;
  font-weight: 500;
  margin: 0 0 4px;
  color: #737B8A;
}

.file-info__name {
  font-size: 14px;
  font-weight: 500;
  line-height: 18px;
}

.file-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20px 0 0;
}

.file-info__remove {
  height: 20px;
  cursor: pointer;
}

.file-upload-btn {
  color: #007AFF;
  font-weight: 500;
  font-size: 16px;
  text-decoration: underline;
  cursor: pointer;
}

/* Date picker styles (оставлены без изменений, так как не связаны с анимацией) */
.date-picker-container {
  padding: 20px;
  max-width: 350px;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 auto;
}

.date-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.date-picker-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.close-btn:hover {
  color: #333;
}

.month-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 3px;
}

.nav-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
}

.nav-btn:hover {
  color: #007AFF;
}

.month-label,
.month-year {
  font-weight: bold;
  font-size: 16px;
  width: 100px;
  text-align: center;
}

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 8px;
  text-align: center;
  font-weight: bold;
}

.weekdays span {
  font-size: 14px;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 0fr);
}

.day {
  width: 40px;
  height: 33px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.4s ease-in-out;
  margin: 4px 0;
  box-sizing: border-box;
}

.day:hover {
  background-color: #f0f0f0;
}

.day.today {
  background-color: rgba(239, 254, 125, 1);
  color: rgba(51, 54, 63, 1);
}

.day.today:hover {
  opacity: 0.6;
}

.day.selected {
  background-color: #007AFF;
  color: white;
  font-weight: bold;
}

.day.other-month {
  color: #ccc;
  cursor: default;
}

.day.other-month:hover {
  background: none;
}

.date-picker-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.btn-cancel,
.btn-confirm {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  font-size: 14px;
}

.btn-cancel {
  background-color: #f0f0f0;
  color: #666;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.btn-confirm {
  background-color: #F7B200;
  color: white;
}

.btn-confirm:hover {
  background-color: #FFC107;
}

.month-cont {
  display: flex;
  justify-content: space-around;
}

.day.date-range-selected {
  background-color: rgba(239, 254, 125, 1);
  color: rgba(51, 54, 63, 1);
  font-weight: normal;
}

.day.date-range-start {
  border-top-left-radius: 8px;
  border-bottom-left-radius: 8px;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.day.date-range-end {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-top-right-radius: 8px;
  border-bottom-right-radius: 8px;
}

.day.date-range-selected:not(.date-range-start):not(.date-range-end) {
  border-radius: 0;
}
</style>