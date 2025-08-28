const card_items = document.querySelectorAll('.card-number'); //карточки в игре
const tutorial_items = document.querySelectorAll('.tutorial-number'); //карточки в туториале
const tutorial_click = document.getElementById('tutorialClick'); //кнопка начала игры 
const tutorial_container = document.getElementById('tutorialContainer'); //контейнер обучения
const loading_container = document.getElementById('loadingContainer'); //контейнер загрузки
const game_container = document.getElementById('gameContainer'); //контейнер игры
const footer_container = document.getElementById('footerContainer'); //контейнер футера
const task_container = document.getElementById('taskContainer'); //контейнер задания
const gameNumbers_container = document.getElementById('gameContainerNumbers'); //контейнер значений игры
const task_value = document.getElementById('taskNumber'); //контейнер задания
const confirm_container = document.getElementById('confirmContainer'); //контейнер правильного/неправильного значка
const TIMER = document.getElementById('res-time');
const LEVEL_ITEM = document.getElementById('res-level');
const BONUS_ITEM_DOT = document.getElementById('bonus-dot');
const BONUS_ITEM_TEXT = document.getElementById('bonus-text');
const SCORE_ITEM = document.getElementById('res-score');
let LEVEL = 0; //Уровень
let SCORE = 0; //Текущий счёт
let BONUS_DOT = "◯◯◯◯◯" //Множитель очков визуальный
let BONUS_NUMBER = 1 //Множитель очков
let loadingTimerId = null; // защита от двойного старта игры
let gameTimerId = null;  // таймер обратного отсчёта в игре
let CARD_ARRAY = []; //Список чисел в игре
let TASK_NUMBER = 0; //Искомое число 
//Шансы  добавления анимации на каждый уровень
const ANIM_RULES_ARR = [
    null, null, null,
    [['anim-tilt',0.2]],
    [['anim-tilt',0.2], ['anim-fade',0.2]],
    [['anim-tilt',0.2], ['anim-fade',0.2], ['anim-scale',0.2]],
    [['anim-tilt',0.3], ['anim-fade',0.3], ['anim-scale',0.3]],
    [['anim-tilt',0.4], ['anim-fade',0.4], ['anim-scale',0.4]],
    [['anim-tilt',0.5], ['anim-fade',0.5], ['anim-scale',0.5]],
    [['anim-tilt',0.6], ['anim-fade',0.6], ['anim-scale',0.6]],
  ];
const MAX_RULE = 9;
const CLASS_LIST = ['anim-tilt','anim-fade','anim-scale'];
const show = e => e && e.removeAttribute('hidden'); //показать элемент
const hide = e => e && e.setAttribute('hidden', '');//скрыть элемент
//Случайное число
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
//Кнопка для туториала
if (tutorial_click) {
    tutorial_click.addEventListener('click', () =>{
        handleStartClick()
    }); 
}
//анимация перелистывания
function swipeOutIn(page, outMs = 650, gapMs = 100){
    page.classList.remove('swipe-out-left', 'swipe-in-left');
    page.classList.add('swipe-out-left');
  
    setTimeout(() => {
      setTimeout(() => {
        generateCards();
        page.classList.remove('swipe-out-left');
        page.classList.add('swipe-in-left');
      }, gapMs);
  
    }, outMs);
  }
  

//Список случайных цветов
const colorVars = [
    '--number1-color', '--number2-color', '--number3-color',
    '--number4-color', '--number5-color', '--number6-color'
];


//Случайный цвет для карты в обучении
tutorial_items.forEach(el => {
    const pick = colorVars[Math.floor(Math.random() * colorVars.length)];
    el.style.setProperty('--card-bg', `var(${pick})`);
});

//Определяем шанс выпадения анимации
function chance(p) { return Math.random() < p; }


//Функция для задания минимального и максимального числа на определенный уровень
function numberRangeForLevel(level) {
    min = 1000;
    max = 9999;
    if (level < 5) {
        min = 10 ** (level - 1);
        max = (10 ** level) - 1;
    }

    return { min, max }
}
//добавить анимацию с шансом
function applyRandomAnims(card, level){
    if (level < 3) return;
    if (level > 9) level = 9;
  
    const rules = ANIM_RULES_ARR[level];
    if (!rules || !rules.length) return;
  
    const idx  = Math.floor(Math.random() * rules.length);
    const pair = rules[idx];                 // [name, prob]
    const name = pair[0];
    const prob = pair[1];
  
    if (chance(prob)) card.classList.add(name);
  }
//Функция для генерации чисел 
function generateArray(card_amount) {
    const { min, max } = numberRangeForLevel(LEVEL);
  
    const random_array = [];
    while (random_array.length < card_amount) {
      const n = randomInt(min, max);
      if (!random_array.includes(n)) random_array.push(n);
    }
  
    TASK_NUMBER = random_array[Math.floor(Math.random() * random_array.length)];
    return random_array;
  }
//Функция для создания карточек с числами
function renderCards(card_list) {
    const numbers_items = document.createElement("div");
    numbers_items.classList.add('find-numbers__items');
    for (i = 0; i < card_list.length; i++) {
        numberCard = document.createElement("div");
        numberCard.classList.add('card-number');
        const pick = colorVars[Math.floor(Math.random() * colorVars.length)];
        numberCard.style.setProperty('--card-bg', `var(${pick})`);
        number = document.createElement("p");
        number.classList.add('number');
        const value = String(card_list[i]); //само число из списка
        number.textContent = value
        numberCard.appendChild(number);

        //Функция нажатия на карточку
        numberCard.addEventListener('click', () =>{
            handleCardClick(value)
        }); 
        applyRandomAnims(numberCard, LEVEL) //присваивание рандомных анимаций на каждый уровень
        numbers_items.appendChild(numberCard)

    } 
    return numbers_items
}



//Кнопка старта
function handleStartClick() {
    //скрыть лишние контейнеры
    hide(tutorial_container)
    hide(footer_container)
    hide(task_container)

    //открытие загрузочного контейнера
    show(loading_container)

    const loading_circle = document.createElement("div");
    loading_circle.classList.add('loading-circle');

    const loading_number = document.createElement("p");
    loading_number.classList.add('loading-number');

    loading_circle.appendChild(loading_number);
    loading_container.appendChild(loading_circle);
    // Не запускать второй таймер параллельно
    if (loadingTimerId) return;

    let remaining = 3;// секунды до начала игры
    loading_number.textContent = String(remaining);

    loadingTimerId = setInterval(() => {
        remaining -= 1;
        loading_number.textContent = String(Math.max(remaining, 0));

        if (remaining <= 0) {
            clearInterval(loadingTimerId);
            loadingTimerId = null;

            // Скрыть загрузочный контейнер и стартануть игру
            hide(loading_container);
            //Начало игры
            startGame();
        }
    }, 800);
}

function handleCardClick(card_value){
    console.log(card_value)
    if (card_value == TASK_NUMBER){
        //console.log("Правильно")
        show(confirm_container);
        const confirm_icon = document.createElement("p");
        confirm_icon.textContent = "✔"
        confirm_icon.classList.add('confirm-icon');
        confirm_icon.classList.add('pulse-fade-once');
        confirm_icon.classList.add('confirm-true-color');

        confirm_container.appendChild(confirm_icon);
        
        swipeOutIn(gameNumbers_container, 1000);
        gameNumbers_container.classList.add('swipe-out-left');
        // удалить через 3 секунды и скрыть контейнер
        setTimeout(() => {
            confirm_icon.remove();
            hide(confirm_container);
        }, 700);


        score_updater(Math.floor(Math.random() * (150 - 100 + 1)) + 100);
        if(BONUS_NUMBER < 5)
            BONUS_NUMBER++;

        
    }
    else{
        //console.log("Неправильно")
        show(confirm_container);
        const confirm_icon = document.createElement("p");
        confirm_icon.textContent = "✘"
        confirm_icon.classList.add('confirm-icon');
        confirm_icon.classList.add('pulse-fade-once');
        confirm_icon.classList.add('confirm-false-color');

        confirm_container.appendChild(confirm_icon);

        swipeOutIn(gameNumbers_container, 1000);

        // удалить через 3 секунды и скрыть контейнер
        setTimeout(() => {
            confirm_icon.remove();
            hide(confirm_container);
        }, 700);
        
        if(BONUS_NUMBER > 1)
            BONUS_NUMBER--;
    }
    bonus_dot_updater(BONUS_NUMBER);
}
//Обработчик множителя
function bonus_dot_updater(bonus_val){
    BONUS_ITEM_TEXT.textContent = `x${bonus_val}`;
    switch(bonus_val){
        case 1:
            BONUS_ITEM_DOT.textContent = `⚫◯◯◯◯`;
            break;
        case 2:
            BONUS_ITEM_DOT.textContent = `⚫⚫◯◯◯`;
            break;
        case 3:
            BONUS_ITEM_DOT.textContent = `⚫⚫⚫◯◯`;
            break;
        case 4:
            BONUS_ITEM_DOT.textContent = `⚫⚫⚫⚫◯`;
            break;
        case 5:
            BONUS_ITEM_DOT.textContent = `⚫⚫⚫⚫⚫`;
            break;
    }
}
//Обработчик счёта
function score_updater(base_score){
    SCORE += base_score * BONUS_NUMBER;
    SCORE_ITEM.textContent = String(SCORE);
}
//Функция для начала игры
function startGame() {
    bonus_dot_updater(BONUS_NUMBER);
    if (gameTimerId) clearInterval(gameTimerId);
    let t = 60;
    TIMER.textContent = '01:00';
    gameTimerId = setInterval(() => {
        t--;
        const m = String(Math.floor(t / 60)).padStart(2,'0');
        const s = String(t % 60).padStart(2,'0');
        TIMER.textContent = `${m}:${s}`;
        if (t <= 0){ clearInterval(gameTimerId); gameTimerId = null; }
    }, 1000);

    show(game_container);
    show(task_container);
    generateCards();
}
//Функция для генерации карточек на каждый уровень
function generateCards() {
    if (TIMER.textContent == "00:00"){
        alert("Игра окончена");
        clearGame();
    }
    else{
        if (LEVEL != 9)
            LEVEL++;
        switch (LEVEL) {
            case 1:
            case 2:
            case 3:
                CARD_ARRAY = generateArray(6);
                break;
            case 4:
            case 5:
                CARD_ARRAY = generateArray(12);
                break;
            case 6:
            case 7:
            case 8:
                CARD_ARRAY = generateArray(16);
                break;
            case 9:
                CARD_ARRAY = generateArray(25);
                break;
        }
    
        gameNumbers_container.replaceChildren();
        gameNumbers_container.appendChild(renderCards(CARD_ARRAY));
        task_value.textContent = String(TASK_NUMBER);
    
        LEVEL_ITEM.textContent = `${String(LEVEL)}-9`;

    }
    
    
}


//Функция для очищения игры
function clearGame() {
  if (loadingTimerId){
    clearInterval(loadingTimerId);
    loadingTimerId = null; 
}
  if (gameTimerId){
    clearInterval(gameTimerId);
    gameTimerId = null;
 }
  LEVEL= 0;
  SCORE= 0;
  BONUS_NUMBER= 1;
  CARD_ARRAY= [];
  TASK_NUMBER= 0;

  SCORE_ITEM.textContent = '0';
  LEVEL_ITEM.textContent = '0-9';
  TIMER.textContent      = '01:00';    
  BONUS_ITEM_TEXT.textContent = 'x1';
  BONUS_ITEM_DOT.textContent  = '◯◯◯◯◯'; 
  loading_container.replaceChildren()
  confirm_container.replaceChildren()
  gameNumbers_container.replaceChildren()
  hide(loading_container);
  hide(game_container);
  hide(task_container);
  show(tutorial_container);
  show(footer_container);
}