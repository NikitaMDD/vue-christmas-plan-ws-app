<script setup>
import {ref, onMounted, onUnmounted, computed, reactive, watch} from 'vue'
import ModalWindow from "../components/ModalWindow.vue";
import { vSnow } from '../directives/snow.js';
import MonthPicker from "../components/MonthPicker.vue";
import MonthPickerVertical from "../components/MonthPickerVertical.vue";
import { useRouter } from 'vue-router';
import confetti from 'canvas-confetti'

const router = useRouter();

const daysLeft = ref(0)
const typePlan = ref('')
const typePlanLabel = ref('')
let intervalId = null

const editingTask = ref(null)
const originalTaskText = ref('')

const taskToDelete = ref(null)

function calculateDaysUntilChristmas() {
  const now = new Date()
  const currentYear = now.getFullYear()
  let christmasDate = new Date(currentYear, 0, 7)
  if (now > christmasDate) {
    christmasDate = new Date(currentYear + 1, 0, 7)
  }
  const diffTime = christmasDate - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  daysLeft.value = diffDays
}

function calculateDaysUntilNewYear() {
  const now = new Date()
  const currentYear = now.getFullYear()
  let christmasDate = new Date(currentYear, 11, 30)
  if (now > christmasDate) {
    christmasDate = new Date(currentYear + 1, 11, 30)
  }
  const diffTime = christmasDate - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  daysLeft.value = diffDays
}

const authToken = ref('')
const successLogin = ref(false)
const planData = ref(null)

const loginAuth = async (email, password) => {
  const credentials = btoa(`${email}:${password}`)
  try {
    const response = await fetch('https://christmas.klepikov.ws/mobile-api/client/login/', {
      method: 'POST',
      headers: { 'Authorization': `Basic ${credentials}` }
    })
    if (!response.ok) return false
    const responseBody = await response.text()
    let token = null
    try {
      console.log(responseBody)
      const json = JSON.parse(responseBody)
      console.log(json)
      token = json.TOKEN || json.authToken || json['X-AUTH-TOKEN'] || null
    } catch (e) {
      token = responseBody.trim() || null
    }
    authToken.value = token
    successLogin.value = true
    return true
  } catch (error) {
    console.error('Сетевая ошибка:', error)
    return false
  }
}

const getListAll = async () => {
  try {
    const response = await fetch('https://christmas.klepikov.ws/mobile-api/plan/getListAll/', {
      method: 'POST',
      headers: { 'X-AUTH-TOKEN': authToken.value }
    })
    if (response.ok) {
      const data = await response.json()
      console.log('getlist data', data);
      planData.value = data
    } else {
      console.error('Ошибка getListAll:', response.status)
    }
  } catch (error) {
    console.error('Сетевая ошибка в getListAll:', error)
  }
}

const futureMonths = computed(() => {
  if (!planData.value?.ITEMS) return []

  const now = new Date()
  const currentMonthIndex = now.getMonth() + 1

  const monthsWithIndex = planData.value.ITEMS.map(month => ({
    ...month,
    numericId: parseInt(month.ID, 10)
  }))

  return monthsWithIndex
      .filter(month => month.numericId >= currentMonthIndex && month.numericId <= 12)
      .sort((a, b) => a.numericId - b.numericId)
})

// Новогодние эмодзи
const EMOJIS = ['🎄', '🎁', '⛄', '🎅', '❄️', '✨', '🎇', '🔔'];

const emojiShapes = EMOJIS.map(emoji =>
    confetti.shapeFromText({ text: emoji, scalar: 2 })
);

const newYearDefaults = {
  spread: 360,
  ticks: 60,
  gravity: 0.1,
  decay: 0.94,
  startVelocity: 25,
  scalar: 2,
  shapes: emojiShapes
};

function launchNewYearConfetti() {
  confetti({
    ...newYearDefaults,
    particleCount: 30,
    origin: { y: 0.7 }
  });

  confetti({
    ...newYearDefaults,
    particleCount: 15,
    scalar: 1,
    shapes: ['circle'],
    colors: ['#ffffff', '#e0f7fa']
  });

  setTimeout(() => {
    confetti({
      ...newYearDefaults,
      particleCount: 10,
      startVelocity: 15,
      decay: 0.96,
      origin: { y: 0.7 }
    });
  }, 100);
}

const toggleTaskStatus = async (task) => {
  const newStatus = task.STATUS === '1' ? '0' : '1'
  const wasCompleted = task.STATUS === '1'

  task.STATUS = newStatus

  try {
    const response = await fetch('https://christmas.klepikov.ws/mobile-api/plan/updateStatus/  ', {
      method: 'POST',
      headers: {
        'X-AUTH-TOKEN': authToken.value,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ TASK_ID: task.ID, STATUS: newStatus })
    })

    if (!response.ok) {
      console.error('Не удалось обновить статус')
      task.STATUS = wasCompleted ? '1' : '0' // откат
    } else if (newStatus === '1') {

      // default confetti

      // confetti({
      //   particleCount: 100,
      //   spread: 70,
      //   origin: { y: 0.6 },
      //   colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']
      // })

      // christmas confetti

      // confetti({
      //   particleCount: 80,
      //   angle: 60,
      //   spread: 55,
      //   startVelocity: 45,
      //   decay: 0.92,
      //   colors: ['#D70816', '#0A5E1A', '#FFFFFF', '#FFD700'],
      //   origin: { x: Math.random(), y: 0.7 }
      // })

      // dual confetti

      const defaults = {
        colors: ['#D70816', '#0A5E1A', '#FFFFFF'],
      }

      const christmasColors = {
        colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#59ef77', '#96CEB4', '#FFEAA7']
      }

      confetti({ ...defaults, origin: { y: 1 }, angle: 60, spread: 55 })
      confetti({ ...christmasColors, origin: { y: 1 }, angle: 120, spread: 55 })
      confetti({ ...christmasColors, origin: { y: -0.5 }, angle: -60, spread: 55 })
      confetti({ ...defaults, origin: { y: -0.5 }, angle: -120, spread: 55 })

      // launchNewYearConfetti();

    }
  } catch (error) {
    console.error('Ошибка при обновлении статуса:', error)
    task.STATUS = wasCompleted ? '1' : '0'
  }
}

const translateMonthName = (monthName) => {
  const dict = {
    'January': 'Январь',
    'February': 'Февраль',
    'March': 'Март',
    'April': 'Апрель',
    'May': 'Май',
    'June': 'Июнь',
    'July': 'Июль',
    'August': 'Август',
    'September': 'Сентябрь',
    'October': 'Октябрь',
    'November': 'Ноябрь',
    'December': 'Декабрь'
  }

  return dict[monthName] || monthName
}

const editingTaskId = ref(null)

const toggleEditButtons = (taskId) => {
  editingTaskId.value = editingTaskId.value === taskId ? null : taskId
}

const deleteTask = (task) => {
  taskToDelete.value = task
  openModal('delete');
}

const isDeleteModalVisible = ref(false)

const editTask = (task) => {

  let currentMonth = null
  let currentPeriod = null

  outer: for (const month of planData.value.ITEMS) {
    for (const period of month.PERIOD_LIST || []) {
      if (period.ITEMS.some(t => t.ID === task.ID)) {
        currentMonth = month
        currentPeriod = period
        break outer
      }
    }
  }

  if (!currentMonth || !currentPeriod) {
    selectedMonth.value = 'Октябрь'
  } else {
    const monthName = translateMonthName(currentMonth.MONTH)
    selectedMonth.value = realMonths.includes(monthName) ? monthName : realMonths[0]
  }

  const periods = periodsForSelectedMonth.value
  const matchedPeriod = periods.find(p => p.id === currentPeriod?.ID) || periods[0] || null
  selectedPeriod.value = matchedPeriod
  if (matchedPeriod) {
  }

  editingTask.value = {
    ...task,
    _originalMonthId: currentMonth?.ID || null,
    _originalPeriodId: currentPeriod?.ID || null
  }
  originalTaskText.value = task.TEXT

  openModal('edit')
}

const cancelEdit = () => {
  if (editingTask.value) {
    editingTask.value.TEXT = originalTaskText.value
  }
  closeModal()
}

const saveEdit = () => {
  if (!editingTask.value?.TEXT?.trim()) {
    console.log('Текст задачи не может быть пустым')
    return
  }

  const newMonthName = selectedMonth.value
  const newMonthIndex = realMonths.indexOf(newMonthName)
  const newMonthId = (newMonthIndex + 1).toString()

  let rawPeriodLabel = null

  if (selectedPeriod.value?.label) {
    rawPeriodLabel = selectedPeriod.value.label.split(' ')[0]
  } else if (typeof selectedPeriod.value === 'string') {
    rawPeriodLabel = selectedPeriod.value.split(' ')[0]
  } else {
    rawPeriodLabel = selectedPeriod.value
  }

  if (rawPeriodLabel && basePeriods.includes(rawPeriodLabel)) {
  } else {
    rawPeriodLabel = basePeriods.find(p => selectedPeriod.value?.includes(p)) || null
  }

  const newPeriodId = formatPeriodRange(rawPeriodLabel, newMonthName)

  if (!newPeriodId) {
    alert('Пожалуйста, выберите период')
    return
  }

  console.log('Сохраняем задачу:', editingTask.value.TEXT)
  console.log('Новый месяц:', newMonthName, '(ID:', newMonthId, ')')
  console.log('Новый период ID:', newPeriodId)

  const origMonthId = editingTask.value._originalMonthId
  const origPeriodId = editingTask.value._originalPeriodId

  if (origMonthId && origPeriodId) {
    console.log('Удаляем задачу из старого месяца', origMonthId, 'и периода', origPeriodId)
    for (const month of planData.value.ITEMS) {
      if (month.ID === origMonthId) {
        for (const period of month.PERIOD_LIST || []) {
          if (period.ID === origPeriodId) {
            period.ITEMS = period.ITEMS.filter(t => t.ID !== editingTask.value.ID)
            break
          }
        }
        break
      }
    }
  }

  let targetMonth = planData.value.ITEMS.find(m => m.ID === newMonthId)
  if (!targetMonth) {
    targetMonth = {
      ID: newMonthId,
      MONTH: realMonths[newMonthIndex].toUpperCase(),
      SLOGAN: 'Новый месяц',
      PERIOD_LIST: []
    }
    planData.value.ITEMS.push(targetMonth)
  }

  if (!targetMonth.PERIOD_LIST) {
    targetMonth.PERIOD_LIST = []
  }

  let targetPeriod = targetMonth.PERIOD_LIST.find(p => p.ID === newPeriodId)
  if (!targetPeriod) {
    console.log('Создаём новый период с ID:', newPeriodId)
    targetPeriod = {
      ID: newPeriodId,
      ITEMS: []
    }
    targetMonth.PERIOD_LIST.push(targetPeriod)
    targetMonth.PERIOD_LIST.sort((a, b) => parseInt(a.ID) - parseInt(b.ID))
  }

  const updatedTask = {
    ...editingTask.value,
    TEXT: editingTask.value.TEXT.trim()
  }

  delete updatedTask._originalMonthId
  delete updatedTask._originalPeriodId

  targetPeriod.ITEMS = targetPeriod.ITEMS.filter(t => t.ID !== updatedTask.ID)
  targetPeriod.ITEMS.push(updatedTask)

  console.log('Задача успешно сохранена в', newMonthName, ', период', newPeriodId)

  editingTaskId.value = null
  closeModal()
}

onMounted(async () => {

  typePlan.value = sessionStorage.getItem('typePlan')

  console.log('typePlan')
  console.log(typePlan.value)

  if( typePlan.value === 'newYear' ) {
    typePlanLabel.value = 'Нового Года'
    calculateDaysUntilNewYear()
    intervalId = setInterval(calculateDaysUntilNewYear, 60 * 60 * 1000)
  }
  else if( typePlan.value === 'christmas' ) {
    typePlanLabel.value = 'Рождества'
    calculateDaysUntilChristmas()
    intervalId = setInterval(calculateDaysUntilChristmas, 60 * 60 * 1000)
  }

  // await loginAuth('test123', 'test123')
  const savedToken = sessionStorage.getItem('authToken');
  if (savedToken) {
    authToken.value = savedToken;
    successLogin.value = true;
  }
  await getListAll()
  console.log(periodsForSelectedMonth.value);
})

const basePeriods = ['1–7', '8–15', '16–23', '24–30', '31–31'];
const periods = ref([...basePeriods]);

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})

const isModalVisible = ref(false);
const modalConfig = reactive({
  title: "",
  subtitle: "",
  width: "",
});

const closeModal = () => {
  isModalVisible.value = false;
  document.documentElement.style.overflowY = ''
  document.documentElement.style.overflowX = ''
}

const openModal = (mode = 'create') => {
  isModalVisible.value = true;
  modalConfig.width = '414px';
  document.documentElement.style.overflowY = 'hidden';
  document.documentElement.style.overflowX = 'hidden';
  modalConfig.mode = mode;
  if (mode === 'edit' && editingTask.value) {
    modalConfig.title = 'Редактировать задачу'
  } else if (mode === 'delete') {
    modalConfig.title = 'Удалить задачу'
  } else if (mode === 'profile') {
    modalConfig.title = 'Профиль';
  } else {
    modalConfig.title = 'Добавляем новую задачу'
    editingTask.value = null
  }
}


const totalTasks = computed(() => {
  if (!planData.value?.ITEMS) return 0
  return planData.value.ITEMS.reduce((total, month) => {
    return total + (month.PERIOD_LIST?.reduce((sum, period) => {
      return sum + (period.ITEMS?.length || 0)
    }, 0) || 0)
  }, 0)
})

const completedTasks = computed(() => {
  if (!planData.value?.ITEMS) return 0
  return planData.value.ITEMS.reduce((total, month) => {
    return total + (month.PERIOD_LIST?.reduce((sum, period) => {
      return sum + (period.ITEMS?.filter(task => task.STATUS === '1').length || 0)
    }, 0) || 0)
  }, 0)
})

const realMonths = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const months = ref([
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
]);

const monthsNew = ref([
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
]);

const closeDeleteModal = () => {
  isModalVisible.value = false
  taskToDelete.value = null
  document.body.style.overflowY = 'auto'
}

const selectedMonth = ref(months[0]);

const monthScroller = ref(null);

let rafId = null;

const onScroll = () => {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    const container = monthScroller.value;
    if (!container || !container.children.length) {
      rafId = null;
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const indicatorCenterY = containerRect.top + container.clientHeight / 2;

    let closestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < months.length; i++) {
      const item = container.children[i];
      if (!item) continue;

      const itemRect = item.getBoundingClientRect();
      const itemCenterY = itemRect.top + itemRect.height / 2;
      const distance = Math.abs(itemCenterY - indicatorCenterY);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }

    selectedMonth.value = months[closestIndex];
    rafId = null;
  });
};

const selectedPeriod = ref(null)

const periodsForSelectedMonth = computed(() => {
  if (!selectedMonth.value) return []

  const monthIndex = realMonths.indexOf(selectedMonth.value)
  if (monthIndex === -1) return []

  const year = new Date().getFullYear()
  const firstDay = new Date(year, monthIndex, 1)
  const lastDay = new Date(year, monthIndex + 1, 0)
  const daysInMonth = lastDay.getDate()

  const periods = []
  let start = 1
  let weekNum = 1

  while (start <= daysInMonth) {
    const end = Math.min(start + 6, daysInMonth)
    periods.push({
      label: `${start}–${end}`,
      id: `${weekNum}`
    })
    start = end + 1
    weekNum++
  }

  return periods
})

const periodScroller = ref(null)
let periodRafId = null

const onPeriodScroll = () => {
  if (periodRafId) return
  periodRafId = requestAnimationFrame(() => {
    const container = periodScroller.value
    if (!container || !container.children.length) {
      periodRafId = null
      return
    }

    const containerRect = container.getBoundingClientRect()
    const indicatorCenterY = containerRect.top + container.clientHeight / 2

    let closestIndex = 0
    let minDistance = Infinity

    for (let i = 0; i < periodsForSelectedMonth.value.length; i++) {
      const item = container.children[i]
      if (!item) continue

      const itemRect = item.getBoundingClientRect()
      const itemCenterY = itemRect.top + itemRect.height / 2
      const distance = Math.abs(itemCenterY - indicatorCenterY)

      if (distance < minDistance) {
        minDistance = distance
        closestIndex = i
      }
    }

    selectedPeriod.value = periodsForSelectedMonth.value[closestIndex]
    periodRafId = null
  })
}

const confirmDelete = async () => {
  if (!taskToDelete.value) return

  try {
    const response = await fetch('https://christmas.klepikov.ws/mobile-api/plan/deleteTask/', {
      method: 'POST',
      headers: {
        'X-AUTH-TOKEN': authToken.value,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ TASK_ID: taskToDelete.value.ID })
    })

    if (response.ok) {
      for (const month of planData.value.ITEMS) {
        for (const period of month.PERIOD_LIST || []) {
          period.ITEMS = period.ITEMS.filter(t => t.ID !== taskToDelete.value.ID)
        }
      }
      editingTaskId.value = null
    } else {
      console.error('Ошибка удаления задачи')
    }
  } catch (error) {
    console.error('Сетевая ошибка при удалении:', error)
  } finally {
    closeDeleteModal()
  }
}

const displayedPeriods = computed(() => {
  const genitive = {
    'Январь': 'января',
    'Февраль': 'февраля',
    'Март': 'марта',
    'Апрель': 'апреля',
    'Май': 'мая',
    'Июнь': 'июня',
    'Июль': 'июля',
    'Август': 'августа',
    'Сентябрь': 'сентября',
    'Октябрь': 'октября',
    'Ноябрь': 'ноября',
    'Декабрь': 'декабря',
  }[selectedMonth.value];

  if (!genitive) return basePeriods;

  return basePeriods.map(p => `${p} ${genitive}`);
});

function handleMonthSelect(month) {
  selectedMonth.value = month;
  console.log(selectedMonth.value);
  // answers.value.q5 = month;
}

function handlePeriodSelect(period) {
  selectedPeriod.value = period;
  console.log(selectedPeriod.value);
  // answers.value.q5 = month;
}

function formatPeriodRange(periodLabel, monthName) {

  const monthIndex = realMonths.indexOf(monthName);
  if (monthIndex === -1) return null;

  const mm = String(monthIndex + 1).padStart(2, '0');

  const [startStr, endStr] = periodLabel.split('–').map(s => s.trim());
  const start = parseInt(startStr, 10);
  const end = parseInt(endStr, 10);

  if (isNaN(start) || isNaN(end)) return null;

  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(start)}.${mm} - ${pad(end)}.${mm}`;
}

// Добавляем новую задачу

const addTaskText = ref('');

const saveNewTask = () => {
  if (!addTaskText.value.trim()) {
    console.log('Текст задачи не может быть пустым')
    return
  }

  const newMonthName = selectedMonth.value
  const newMonthIndex = realMonths.indexOf(newMonthName)
  if (newMonthIndex === -1) {
    console.log('Некорректный месяц')
    return
  }
  const newMonthId = String(newMonthIndex + 1)

  let rawPeriodLabel = null
  if (selectedPeriod.value?.label) {
    rawPeriodLabel = selectedPeriod.value.label.split(' ')[0]
  } else if (typeof selectedPeriod.value === 'string') {
    rawPeriodLabel = selectedPeriod.value.split(' ')[0]
  } else {
    rawPeriodLabel = selectedPeriod.value
  }

  if (!rawPeriodLabel || !basePeriods.includes(rawPeriodLabel)) {
    rawPeriodLabel = basePeriods.find(p => selectedPeriod.value?.includes?.(p)) || null
  }

  const newPeriodId = formatPeriodRange(rawPeriodLabel, newMonthName)
  if (!newPeriodId) {
    console.log('Не удалось определить период')
    return
  }

  const newTask = {
    ID: 'temp_' + Date.now(),
    TEXT: addTaskText.value.trim(),
    STATUS: '0'
  }

  let targetMonth = planData.value.ITEMS.find(m => m.ID === newMonthId)
  if (!targetMonth) {
    targetMonth = {
      ID: newMonthId,
      MONTH: newMonthName.toUpperCase(),
      SLOGAN: 'Новый месяц',
      PERIOD_LIST: []
    }
    planData.value.ITEMS.push(targetMonth)
  }

  if (!targetMonth.PERIOD_LIST) {
    targetMonth.PERIOD_LIST = []
  }

  let targetPeriod = targetMonth.PERIOD_LIST.find(p => p.ID === newPeriodId)
  if (!targetPeriod) {
    targetPeriod = { ID: newPeriodId, ITEMS: [] }
    targetMonth.PERIOD_LIST.push(targetPeriod)
    targetMonth.PERIOD_LIST.sort((a, b) => {
      const aStart = parseInt(a.ID.split('.')[0])
      const bStart = parseInt(b.ID.split('.')[0])
      return aStart - bStart
    })
  }

  targetPeriod.ITEMS.push(newTask)

  console.log('Новая задача добавлена:', newTask, 'в период', newPeriodId)

  closeModal()
}

const openAddTaskModal = () => {
  addTaskText.value = ''

  const now = new Date()
  const currentMonthIndex = now.getMonth()
  const firstFuture = futureMonths.value[0]
  selectedMonth.value = firstFuture
      ? translateMonthName(firstFuture.MONTH)
      : realMonths[currentMonthIndex]

  selectedPeriod.value = null
  openModal('create')
}

const exit = () => {
  router.push('/').catch(err => {
    if (err.name !== 'NavigationDuplicated') {
      console.warn('Navigation error:', err);
    }
  });
}

const retry = async () => {
  try {
    const response = await fetch('https://christmas.klepikov.ws/mobile-api/plan/reload/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AUTH-TOKEN': authToken.value
      },
      body: {}
    });

    console.log('response')
    console.log(response)

    if (response.ok) {
      /*const result = await response.json();
      submitted.value = true;*/

      const jsonData = await response.json();
      console.log('Fetched data:', jsonData);

      if( jsonData['STATUS'] === "SUCCESS" ) {
        router.push('/').catch(err => {
          if (err.name !== 'NavigationDuplicated') {
            console.warn('Navigation error:', err);
          }
        });
      }

    } else {
      console.error('Ошибка сохранения:', response.status, await response.text());
    }
  } catch (error) {
    console.error('Сетевая ошибка при отправке:', error);
  }
}

</script>

<template>
  <div class="app-container">
    <div class="counter-container">
      <img class="todo-logo" src="../assets/image/icon-2%201.svg" @click="openModal('profile')">
      <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="131" height="88">
        <defs>
          <pattern id="pattern_0" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse" width="100%" height="100%" x="0" y="0">
            <image id="img_0" x="0" y="0" transform="scale(0.175309 0.175309)" width="338" height="405" xlink:href="data:image/png;base64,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"/>
          </pattern>
        </defs>
        <path fill="url(#pattern_0)" transform="translate(36 17)" d="M0 0L58.900322 0L58.900322 71L0 71L0 0Z"/>
        <path fill="#D70816" d="M63.151226 65.084999Q62.981228 65.084999 62.692226 65.101997Q62.403225 65.119003 62.071728 65.127502Q61.740227 65.136002 61.391727 65.153Q61.043224 65.169998 60.754227 65.169998Q59.615227 65.169998 58.527225 64.821503Q57.439224 64.473 56.597725 63.733501Q55.756226 62.993999 55.237724 61.829498Q54.719227 60.665001 54.719227 59.033001Q54.719227 57.536999 55.288727 56.381001Q55.858227 55.224998 56.793224 54.443001Q57.728226 53.660999 58.901226 53.252998Q60.074226 52.845001 61.298225 52.845001Q61.570225 52.845001 62.037727 52.879002Q62.505226 52.912998 62.972725 52.964001Q63.440228 53.014999 63.805725 53.074501Q64.171227 53.133999 64.273224 53.185001Q64.494225 52.59 64.766228 52.131001Q65.038223 51.672001 65.514229 51.433998Q65.650223 51.382999 65.820229 51.417Q65.990227 51.451 65.990227 51.587002Q65.905228 51.740002 65.862724 51.773998Q65.820229 51.807999 65.752228 51.807999Q65.548225 51.807999 65.35273 51.994999Q65.157227 52.181999 64.987228 52.4795Q64.817223 52.777 64.689728 53.1595Q64.562225 53.542 64.494225 53.932999Q64.460228 54.119999 64.417725 54.366501Q64.375229 54.612999 64.341225 54.851002Q64.307228 55.089001 64.29023 55.310001Q64.273224 55.530998 64.273224 55.683998Q64.273224 55.769001 64.205223 55.828499Q64.137222 55.888 64.069229 55.888Q63.967224 55.888 63.831226 55.785999Q63.763226 55.361 63.550728 54.936001Q63.338226 54.511002 62.955727 54.171001Q62.573227 53.831001 62.003727 53.626999Q61.434227 53.423 60.652225 53.423Q59.819225 53.423 59.164726 53.813999Q58.510227 54.205002 58.059727 54.884998Q57.609226 55.564999 57.371227 56.5Q57.133224 57.435001 57.133224 58.506001Q57.133224 59.985001 57.430725 61.1325Q57.728226 62.279999 58.255226 63.078999Q58.782227 63.877998 59.513226 64.294502Q60.244225 64.710999 61.111225 64.710999Q61.689224 64.710999 62.241726 64.524002Q62.794228 64.336998 63.261726 64.014Q63.729225 63.691002 64.094727 63.265999Q64.460228 62.841 64.664223 62.365002Q64.698227 62.297001 64.842728 62.263Q64.987228 62.229 64.987228 62.297001Q64.987228 62.518002 64.842728 62.900501Q64.698227 63.283001 64.511223 63.665501Q64.324226 64.047997 64.137222 64.362503Q63.950226 64.677002 63.882225 64.778999Q63.831226 64.898003 63.754726 65.093498Q63.678226 65.289001 63.618725 65.5355Q63.559227 65.781998 63.508224 66.045502Q63.457226 66.308998 63.457226 66.564003Q63.457226 66.835999 63.389225 66.903999Q63.321224 66.972 63.100227 66.972Q62.913227 66.972 62.930225 66.708504Q62.947227 66.445 63.015224 66.105003Q63.083225 65.764999 63.151226 65.467499Q63.219227 65.169998 63.151226 65.084999ZM68.965225 59.866001Q69.050224 60.104 69.560226 60.316502Q70.070229 60.528999 70.886223 60.528999Q71.634224 60.528999 72.254723 60.248501Q72.875229 59.967999 73.325729 59.407001Q73.776222 58.846001 74.022728 58.0215Q74.269226 57.196999 74.269226 56.109001Q74.269226 55.310001 74.031227 54.655499Q73.793228 54.000999 73.376724 53.542Q72.960228 53.083 72.399223 52.827999Q71.838226 52.573002 71.192223 52.573002Q70.835228 52.573002 70.486725 52.6665Q70.138229 52.759998 69.857727 52.887501Q69.577225 53.014999 69.398727 53.1595Q69.220222 53.304001 69.186226 53.423Q69.152229 53.525002 69.126724 53.932999Q69.101227 54.341 69.075729 54.927502Q69.050224 55.514 69.024727 56.219501Q68.999229 56.924999 68.990723 57.605Q68.982224 58.285 68.973724 58.8885Q68.965225 59.492001 68.965225 59.866001ZM66.942223 59.900002Q66.942223 57.826 66.908226 56.516998Q66.874229 55.208 66.806229 54.468498Q66.738228 53.729 66.636223 53.457001Q66.534225 53.185001 66.381226 53.185001Q66.330223 53.185001 66.177223 53.193501Q66.024223 53.202 65.845726 53.202Q65.667229 53.202 65.531227 53.193501Q65.395226 53.185001 65.395226 53.151001Q65.395226 53.099998 65.395226 52.955502Q65.395226 52.811001 65.463226 52.777Q65.548225 52.759998 65.837227 52.759998Q66.126228 52.759998 66.508728 52.777Q66.891228 52.793999 67.299225 52.802502Q67.70723 52.811001 68.047226 52.811001Q68.387222 52.811001 68.599724 52.811001Q68.812225 52.811001 68.795227 52.777Q68.863228 52.777 69.126724 52.6665Q69.390228 52.556 69.789726 52.419998Q70.189224 52.284 70.707726 52.1735Q71.226227 52.063 71.787224 52.063Q73.912224 52.063 75.119225 52.955502Q76.326225 53.848 76.326225 55.411999Q76.326225 56.737999 75.799225 57.783501Q75.272224 58.828999 74.413727 59.568501Q73.555229 60.307999 72.475723 60.699001Q71.396225 61.09 70.291229 61.09Q69.951225 61.09 69.551727 61.056Q69.152229 61.021999 68.965225 60.937Q68.965225 61.362 68.965225 62.042Q68.965225 62.722 68.982224 63.402Q68.999229 64.082001 69.050224 64.634499Q69.101227 65.186996 69.186226 65.357002Q69.237228 65.475998 69.398727 65.501503Q69.560226 65.527 69.764229 65.518501Q69.968224 65.510002 70.180725 65.484497Q70.393227 65.459 70.546227 65.459Q70.597229 65.475998 70.614227 65.5355Q70.631226 65.595001 70.631226 65.671501Q70.631226 65.748001 70.614227 65.807503Q70.597229 65.866997 70.546227 65.866997Q70.223228 65.866997 69.806725 65.943497Q69.390228 66.019997 68.922729 66.147499Q68.455223 66.275002 67.987724 66.445Q67.520226 66.614998 67.095222 66.802002Q66.687225 66.972 66.075226 67.337502Q65.463226 67.703003 64.851227 68.068497Q64.239227 68.433998 63.729225 68.706001Q63.219227 68.977997 63.015224 68.977997Q62.930225 68.977997 62.819725 68.910004Q62.709225 68.842003 62.632725 68.757004Q62.556225 68.671997 62.573227 68.595497Q62.590225 68.518997 62.760227 68.485001Q63.185226 68.417 63.763226 68.144997Q64.341225 67.873001 64.885223 67.550003Q65.42923 67.226997 65.845726 66.929497Q66.262222 66.632004 66.381226 66.513Q66.466225 66.428001 66.559723 65.7565Q66.653229 65.084999 66.738228 64.124496Q66.823227 63.164001 66.882729 62.033501Q66.942223 60.903 66.942223 59.900002Z"/>
      </svg>
      <div class="counter">{{ daysLeft }}</div>
      <span class="text text_medium">
        {{ daysLeft === 1 ? 'день' : daysLeft % 10 >= 2 && daysLeft % 10 <= 4 && (daysLeft % 100 < 10 || daysLeft % 100 >= 20) ? 'дня' : 'дней' }}
        до {{ typePlanLabel }}
      </span>
    </div>

    <div v-if="futureMonths.length > 0" class="months-list">
      <div v-for="month in futureMonths" :key="month.ID" class="month-section">
        <h2>{{ translateMonthName(month.MONTH) }}</h2>
        <p class="slogan">{{ month.SLOGAN }}</p>

        <div v-if="month.PERIOD_LIST && month.PERIOD_LIST.length > 0" class="periods">
          <div v-for="period in month.PERIOD_LIST" :key="period.ID" class="period-section">
            <div class="period-date">{{ period.ID }}</div>
            <div v-if="period.ITEMS && period.ITEMS.length > 0" class="tasks">
              <div v-for="task in period.ITEMS" :key="task.ID" class="task-item">
                <div
                  class="task-wrapper"
                  :class="{
                    'task-wrapper_active': editingTaskId === task.ID,
                  }"
                >
                  <div class="task-content">
                    <div
                        class="task-text-wrapper"
                        :class="{ 'text-hidden': editingTaskId === task.ID }"
                    >
                    <span
                        class="task-text"
                        :class="{
                          'task-text_checked': task.STATUS === '1',
                        }"
                        @click="toggleEditButtons(task.ID)"
                    >{{ task.TEXT }}</span>
                    </div>

                    <label :for="'task-' + task.ID" class="custom-checkbox-label">
                      <input
                          type="checkbox"
                          :id="'task-' + task.ID"
                          :checked="task.STATUS === '1'"
                          @change="toggleTaskStatus(task)"
                          :disabled="!authToken"
                          class="visually-hidden"
                      />
                      <span class="checkbox-mark">
                      <img v-if="task.STATUS === '1'" class="check-icon" src="/ball.svg" alt="Выполнено">
                    </span>
                    </label>

                    <div v-if="editingTaskId === task.ID" class="edit-buttons">
                      <button @click="editTask(task)" class="btn-edit">
                        <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="29" height="25">
                          <defs>
                            <pattern id="pattern_0" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse" width="100%" height="100%" x="0" y="0">
                              <image id="img_0" x="0" y="0" transform="scale(0.0414286 0.0414286)" width="700" height="580" xlink:href="data:image/png;base64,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"/>
                            </pattern>
                          </defs>
                          <path fill="url(#pattern_0)" d="M0 0L29 0L29 24.028572L0 24.028572L0 0Z"/>
                        </svg>
                      </button>
                      <button @click="deleteTask(task)" class="btn-delete">
                        <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="29" height="24">
                          <defs>
                            <pattern id="pattern_0" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse" width="100%" height="100%" x="0" y="0">
                              <image id="img_0" x="0" y="0" transform="scale(0.0414286 0.0414286)" width="700" height="590" xlink:href="data:image/png;base64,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"/>
                            </pattern>
                          </defs>
                          <path fill="url(#pattern_0)" d="M0 0L29 0L29 24L0 24L0 0Z"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="no-tasks">
              Нет задач в этом периоде.
            </div>
          </div>
        </div>
        <div v-else class="no-periods">
          Нет периодов в этом месяце.
        </div>
      </div>
    </div>



    <div v-else-if="successLogin && !planData" class="loading">
      Загрузка плана...
    </div>

    <div v-else-if="!successLogin" class="error">
      Не удалось авторизоваться.
    </div>


    <div v-if="totalTasks > 0" class="progress-bar" @click="openAddTaskModal">
      <div>
        <span>{{ completedTasks }} / {{ totalTasks }}</span> <span class="progress-bar_smaller-text">целей выполнены</span>
      </div>
      <div class="btn-plus">
        <div class="line"></div>
        <div class="line line_revert"></div>
      </div>
<!--      <div class="progress-text">-->

<!--      </div>-->
    </div>
  </div>
<!--  <button class="btn" @click="openModal()">Открыть модалку</button>-->
  <transition name="slide-bottom" appear>
    <ModalWindow
        v-if="isModalVisible"
        @close="closeModal"
        :title="modalConfig.title"
        :subtitle="modalConfig.subtitle"
        :width="modalConfig.width"
        slideFrom="bottom"
    >
      <div v-if="modalConfig.mode === 'edit'" class="modal-edit-form">
        <div class="month-picker-container">
          <!-- Индикатор по центру -->
          <div class="month-picker-indicator"></div>

          <MonthPickerVertical
              :vertical="true"
              :months="monthsNew"
              @update:selected-month="handleMonthSelect"
              style="height: 38px"
          />

          <!-- Вертикальный скролл -->
<!--          <div-->
<!--              ref="monthScroller"-->
<!--              class="month-scroller-vertical"-->
<!--              @scroll.passive="onScroll"-->
<!--          >-->
<!--            <div-->
<!--                v-for="(month, index) in months"-->
<!--                :key="index"-->
<!--                class="month-item"-->
<!--                :class="{ selected: selectedMonth === month }"-->
<!--            >-->
<!--              {{ month }}-->
<!--            </div>-->
<!--          </div>-->
        </div>
        <div class="period-picker-container">
          <div class="period-picker-indicator"></div>
          <MonthPickerVertical
              :vertical="true"
              :months="displayedPeriods"
              @update:selected-month="handlePeriodSelect"
              style="height: 38px"
          />
        </div>
        <div class="task-container">
          <div class="task-container__custom-label">
            Что запланируем?
          </div>
          <textarea
              v-model="editingTask.TEXT"
              class="edit-task-input"
              placeholder=""
          ></textarea>
        </div>
<!--        <div class="modal__footer">-->
<!--          <button class="modal__btn modal__btn_grey" >Отмена</button>-->
<!--          <button class="modal__btn" >Сохранить</button>-->
<!--        </div>-->
      </div>

      <div v-if="modalConfig.mode === 'create'" class="modal-edit-form">
        <div class="month-picker-container">
          <div class="month-picker-indicator"></div>

          <MonthPickerVertical
              :vertical="true"
              :months="monthsNew"
              @update:selected-month="handleMonthSelect"
              style="height: 38px"
          />

          <!-- Вертикальный скролл -->
          <!--          <div-->
          <!--              ref="monthScroller"-->
          <!--              class="month-scroller-vertical"-->
          <!--              @scroll.passive="onScroll"-->
          <!--          >-->
          <!--            <div-->
          <!--                v-for="(month, index) in months"-->
          <!--                :key="index"-->
          <!--                class="month-item"-->
          <!--                :class="{ selected: selectedMonth === month }"-->
          <!--            >-->
          <!--              {{ month }}-->
          <!--            </div>-->
          <!--          </div>-->
        </div>
        <div class="period-picker-container">
          <div class="period-picker-indicator"></div>
          <MonthPickerVertical
              :vertical="true"
              :months="displayedPeriods"
              @update:selected-month="handlePeriodSelect"
              style="height: 38px"
          />
        </div>
        <div class="task-container">
          <div class="task-container__custom-label">
            Что запланируем?
          </div>
          <textarea
              v-model="addTaskText"
              class="edit-task-input"
              placeholder=""
          ></textarea>
        </div>
        <!--        <div class="modal__footer">-->
        <!--          <button class="modal__btn modal__btn_grey" >Отмена</button>-->
        <!--          <button class="modal__btn" >Сохранить</button>-->
        <!--        </div>-->
      </div>

      <div v-if="modalConfig.mode === 'profile'" class="modal-profile">
        <div class="settings">
          <div class="settings__item">
            <div class="settings__cont">
              <img class="settings-logo" src="../assets/image/people-1.svg" alt="">
              <div class="settings__text">
                <span class="settings__label">Мой профиль</span>

                <!-- ToDO добавить метод на беке который возвращает данные пользователя -->

                <span>gmail@gmail.com</span>
              </div>
            </div>
          </div>
          <div class="settings__item" @click="modalConfig.mode = 'confirm-retry'; modalConfig.title='Сформировать план заново'">
            <div class="settings__cont">
              <img class="settings-logo" src="../assets/image/reload.svg" alt="">
              <div class="settings__text">
                <span>Сформировать план заново</span>
              </div>
            </div>
          </div>
          <div class="settings__item" @click="modalConfig.mode = 'confirm-exit'; modalConfig.title='Выйти из аккаунта'">
            <div class="settings__cont">
              <img class="settings-logo settings-logo_without-borders" src="../assets/image/quit.svg" alt="">
              <div class="settings__text">
                <span>Выйти из аккаунта</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="modalConfig.mode === 'confirm-exit'" class="modal-profile">
        <div class="confirm-delete">
          <div class="confirm-delete__text">Вы действительно хотите выйти из своего аккаунта?</div>
          <div
              class="btn modal__btn service-main_button"
              @click="exit"
              id="quest-footer-btn"
              v-snow
          >
            Да
          </div>
          <div
              class="modal__btn modal__btn-back service-main_button"
              @click="modalConfig.mode = 'profile'; modalConfig.title='Профиль'"
              id="quest-footer-btn-reset"
          >
            Отмена
          </div>
        </div>
      </div>

      <div v-if="modalConfig.mode === 'confirm-retry'" class="modal-profile">
        <div class="confirm-delete">
          <div class="confirm-delete__text">Вы действительно хотите сформировать план заново?</div>
          <div
              class="btn modal__btn service-main_button"
              @click="retry"
              id="quest-footer-btn"
              v-snow
          >
            Да
          </div>
          <div
              class="modal__btn modal__btn-back service-main_button"
              @click="modalConfig.mode = 'profile'; modalConfig.title='Профиль'"
              id="quest-footer-btn-reset"
          >
            Отмена
          </div>
        </div>
      </div>

      <div v-else-if="modalConfig.mode === 'delete'">
        <div class="">Вы уверены, что хотите удалить задачу? Это действие нельзя отменить.</div>
      </div>

      <div v-else>
      </div>

      <template #footer>
        <div id="quest-footer" v-if="modalConfig.mode === 'edit'">
          <div
              class="btn modal__btn service-main_button"
              @click="saveEdit"
              id="quest-footer-btn"
              v-snow
          >
            Сохранить
          </div>
          <div
              class="modal__btn modal__btn-back service-main_button"
              @click="cancelEdit"
              id="quest-footer-btn-reset"
          >
            Отменить
          </div>
        </div>
        <div id="quest-footer" v-if="modalConfig.mode === 'delete'">
          <div
              class="btn modal__btn service-main_button"
              @click="confirmDelete"
              id="quest-footer-btn"
              v-snow
          >
            Удалить
          </div>
          <div
              class="modal__btn modal__btn-back service-main_button"
              @click="closeDeleteModal"
              id="quest-footer-btn-reset"
          >
            Отмена
          </div>
        </div>
        <div id="quest-footer" v-else-if="modalConfig.mode === 'create'">
          <div class="btn modal__btn service-main_button" @click="saveNewTask" v-snow>Добавить</div>
          <div class="modal__btn modal__btn-back service-main_button" @click="closeModal">Отменить</div>
        </div>
      </template>
    </ModalWindow>
  </transition>
  <div class="handmade-bg">
    <img src="../assets/image/background.svg">
  </div>
<!--  <MonthPickerVertical-->
<!--      :vertical="true"-->
<!--      :months="months"-->
<!--      style="height: 200px"-->
<!--      @update:selected-month="handleMonthSelect"-->
<!--  />-->
</template>

<!-- ToDo пройтись по стилям перебрать их, удалить не нужные -->
<style scoped>

.confirm-delete {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.confirm-delete__text {
  font-family: Comfortaa;
  font-size: 16px;
  font-weight: 700;
  line-height: 25px;
  margin: 0 0 17px;
}

.settings__item {
  margin: 0 0 20px;
}

.settings__label {
  color: rgba(89, 89, 89, 1);
  font-family: Comfortaa;
  font-size: 12px;
  font-weight: 700;
  margin: 0 0 3px;
}

.settings-logo {
  padding: 8px 10px 8px 9px;
  border: 1px solid rgba(17, 17, 17, 1);
  border-radius: 10px;
  margin: 0 9px 0 0;
}

.settings-logo_without-borders {
  border: none;
  padding: 0;
  width: 36px;
  height: 36px;
}

.settings__cont {
  display: flex;
  align-items: center;
}

.settings__text {
  display: flex;
  flex-direction: column;
}

.counter-container {
  position: relative;
  width: 314px;
  margin: 0 auto;
}

.todo-logo {
  width: 27px;
  position: absolute;
  top: -28px;
  right: 0;
  padding: 39px 15px 15px;
  border-radius: 28px;
  background-color: rgba(75, 140, 13, .3);
  cursor: pointer;
}

.handmade-bg {
  width: 417px;
  height: 334px;
  display: block;
  margin: 82px auto 0;
  position: relative;
  z-index: 0;
  left: 0;
  bottom: 0;
  transform: none;
}

.slogan {
  width: 374px;
  text-align: center;
  color: rgba(255, 255, 255, 1);
  padding: 10px 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='374px' height='39px' viewBox='0 0 374 39' version='1.1'%3E%3Ctitle%3ERectangle 34%3C/title%3E%3Cg id='Page-1' stroke='none' stroke-width='1' fill='none' fill-rule='evenodd'%3E%3Cg id='mobile-/-list' fill-rule='nonzero' transform='translate(-20, -292)' fill='%23D70816'%3E%3Cg id='septembre' fill-rule='evenodd' transform='translate(19, 223)'%3E%3Cpolygon id='Rectangle-34' fill-rule='nonzero' points='1 69 375 69 365 88.5 375 108 1 108 11 88.5'/%3E%3C/g%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  font-family: Comfortaa;
  font-size: 16px;
  font-weight: 700;
}

.month-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.month-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.month-section h2{
  font-family: Bitter;
  font-size: 36px;
  font-weight: 500;
}

.periods {
  display: flex;
  flex-direction: column;
  align-items: center;
  /* margin: 0 auto; */
  /* text-align: center; */
  justify-content: center;
}

.period-section {
  width: 374px;
}

.task-item .task-text-wrapper {
  color: rgba(89, 89, 89, 1);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.period-section h3{
  color: rgba(17, 17, 17, 1);
  font-family: Comfortaa;
  font-size: 20px;
  font-weight: 700;
  font-style: bold;
}

.counter-container .text_medium{
  font-family: Comfortaa;
  font-size: 16px;
  font-weight: 400;
  text-align: center;
  line-height: 24px;
}

.progress-bar {
  padding: 11px 19px;
  width: 374px;
  border-radius: 45px;
  transform: translateX(-50%);
  background-color: rgba(75, 140, 13, 1);
  position: fixed;
  bottom: 28px;
  left: 50%;
  color: rgba(255, 255, 255, 1);
  font-family: Comfortaa;
  font-size: 26px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  z-index: 1;
}

.edit-task-input {
  width: 100%;
  height: 100px;
  padding: 22px 14px;
  border: 1px solid #ccc;
  border-radius: 8px;
  border: 1px solid rgba(218, 218, 218, 1);
  font-family: Comfortaa;
  font-size: 16px;
  font-weight: 700;
  box-sizing: border-box;
}

.modal__btn {
  padding: 12px 20px;
  height: auto;
  text-align: center;
  width: 218px;
  cursor: pointer;
}

#quest-footer {
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  margin: 27px 0 0;
}

.modal__btn-back {
  margin: 24px 0 0;
}
.task-container {
  position: relative;
  margin: 29px 0 0;
}
.task-container__custom-label {
  position: absolute;
  top: 5px;
  left: 14px;
  color: rgba(89, 89, 89, 1);
  font-family: Comfortaa;
  font-size: 12px;
  font-weight: 700;
}


.month-picker-container {
  position: relative;
  height: 125px;
  overflow: hidden;
  border-top: 1px solid rgba(214, 215, 216, 1);
  border-bottom: 1px solid rgba(214, 215, 216, 1);
}

.month-scroller-vertical {
  height: 100%;
  overflow-y: auto;
  /* scroll-snap-type: y mandatory; */
}

.month-item {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  /* scroll-snap-align: center; */
  font-family: Comfortaa;
  font-size: 18px;
  font-weight: 700;
  color: rgba(231, 231, 231, 1);
}

.month-item.selected {
  color: rgba(43, 48, 51, 1);
  font-weight: bold;
}

.month-picker-indicator {
  position: absolute;
  top: 50px;
  left: 50%;
  right: 0;
  pointer-events: none;
  max-width: 374px;
  height: 38px;
  z-index: 10;
  border: 1px solid rgba(214, 215, 216, 1);
  border-radius: 8px;
  transform: translateX(-50%);
  width: 90%;
}

.period-picker-container {
  position: relative;
  height: 125px;
  overflow: hidden;
  border-top: 1px solid rgba(214, 215, 216, 1);
  border-bottom: 1px solid rgba(214, 215, 216, 1);
  margin-top: 16px;
}

.period-scroller-vertical {
  height: 100%;
  overflow-y: auto;
}

.period-item {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: Comfortaa;
  font-size: 18px;
  font-weight: 700;
  color: rgba(231, 231, 231, 1);
}

.period-item.selected {
  color: rgba(43, 48, 51, 1);
  font-weight: bold;
}

.period-picker-indicator {
  position: absolute;
  top: 50px;
  left: 20px;
  right: 0;
  pointer-events: none;
  width: 374px;
  height: 38px;
  z-index: 10;
  border: 1px solid rgba(214, 215, 216, 1);
  border-radius: 8px;
}

@media (max-width: 416px) {
  .progress-bar {
    width: 300px;
  }
}

</style>