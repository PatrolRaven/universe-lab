import type { LessonId } from './education-physics'

interface Lesson {
  title: string
  intro: string
  control: string
  result: string
  question: string
  answers: [string, string, string]
  explanation: string
  hint: string
}

export const lessons: Record<'ru' | 'en', Record<LessonId, Lesson>> = {
  ru: {
    period: {
      title: 'Размер орбиты и год', intro: 'Сравните круговые орбиты одной планеты у звезды солнечной массы. Как меняется продолжительность года при удвоении радиуса?',
      control: 'Радиус орбиты, а.е.', result: 'Период обращения, земных лет',
      question: 'Радиус вырос с 1 до 2 а.е. Во сколько раз увеличился период?',
      answers: ['В 2 раза', 'Примерно в 2,83 раза', 'В 4 раза'],
      explanation: 'При постоянной суммарной массе квадрат периода пропорционален кубу большой полуоси. Получаем √8 ≈ 2,83.',
      hint: 'Сравните периоды при 1 и 2 а.е. и разделите второй на первый.',
    },
    barycenter: {
      title: 'Где находится центр масс?', intro: 'Оставьте расстояние между звездой и планетой равным 1 а.е. Увеличьте массу планеты и проследите за положением общего центра масс.',
      control: 'Масса планеты, масс Земли', result: 'От центра звезды до барицентра, км',
      question: 'Куда смещается барицентр при увеличении массы планеты?',
      answers: ['К планете', 'К центру звезды', 'Остаётся на месте'],
      explanation: 'Оба тела обращаются вокруг барицентра. Чем тяжелее планета, тем ближе к ней общий центр масс при том же расстоянии между телами.',
      hint: 'Посмотрите, как изменилось расстояние от центра звезды до барицентра.',
    },
    galileo: {
      title: 'Галилей и спутники Юпитера', intro: '7 января 1610 года Галилей заметил у Юпитера три светлые точки. Наблюдения в следующие ночи выявили четвёртую и показали, что точки меняют положение относительно планеты. Сравните несколько ночей модели с условными начальными фазами.',
      control: 'Сутки от начала модели', result: 'Смещение от Юпитера вдоль одной оси неба, км',
      question: 'Какое наблюдение указывает на обращение спутников вокруг Юпитера?',
      answers: ['Они всё время находятся с одной стороны', 'Их яркость совпадает с яркостью Юпитера', 'Они переходят с одной стороны планеты на другую, оставаясь рядом'],
      explanation: 'Смена сторон при сохранении близости к планете согласуется с обращением вокруг Юпитера. Значения показывают проекцию расчётных орбит. Исторические наблюдения описаны в источнике.',
      hint: 'Сравните знаки смещения одного спутника в разные сутки.',
    },
    radial: {
      title: '51 Пегаса b и лучевая скорость', intro: 'В 1995 году Мишель Майор и Дидье Кело обнаружили 51 Пегаса b по периодическим изменениям лучевой скорости звезды. Исследуйте модель сигнала за два оборота. Луч зрения лежит в плоскости орбиты. Положительная скорость означает удаление.',
      control: 'Момент наблюдения, сут.', result: 'Лучевая скорость звезды, м/с',
      question: 'Почему знак лучевой скорости звезды периодически меняется?',
      answers: ['Планета попеременно закрывает части звезды', 'Звезда обращается вокруг барицентра, приближаясь и удаляясь', 'Меняется скорость распространения света'],
      explanation: 'Притяжение планеты меняет направление движения звезды относительно наблюдателя. Интервал между соседними пиками даёт орбитальный период.',
      hint: 'Проследите, когда звезда движется к наблюдателю и когда от него.',
    },
  },
  en: {
    period: {
      title: 'Orbit size and the length of a year', intro: 'Compare circular orbits of the same planet around a solar-mass star. What happens to the length of its year when you double the radius?',
      control: 'Orbital radius, AU', result: 'Orbital period, Earth years',
      question: 'The radius grew from 1 to 2 AU. By what factor did the period increase?',
      answers: ['2', 'About 2.83', '4'],
      explanation: 'For a fixed total mass, the period squared is proportional to the semimajor axis cubed. Doubling the radius gives a factor of √8 ≈ 2.83.',
      hint: 'Compare the periods at 1 and 2 AU and divide the second by the first.',
    },
    barycenter: {
      title: 'Where is the center of mass?', intro: 'Keep a star and planet 1 AU apart. Increase the mass of the planet and watch what happens to their shared center of mass.',
      control: 'Planet mass, Earth masses', result: 'Distance from the star’s center to the barycenter, km',
      question: 'Which way does the barycenter shift as the planet gains mass?',
      answers: ['Toward the planet', 'Toward the center of the star', 'It stays in place'],
      explanation: 'Both bodies orbit the barycenter. At a fixed separation, increasing the planet’s mass brings the shared center of mass closer to the planet.',
      hint: 'Look at how the distance from the center of the star to the barycenter changed.',
    },
    galileo: {
      title: 'Galileo and the moons of Jupiter', intro: 'On January 7, 1610, Galileo saw three points of light near Jupiter. Over subsequent nights a fourth appeared and the points changed position relative to the planet. Compare several nights in a model with illustrative starting positions.',
      control: 'Days since model start', result: 'Offset from Jupiter along one sky axis, km',
      question: 'Which observation suggests the moons orbit Jupiter?',
      answers: ['They always stay on the same side', 'They match Jupiter in brightness', 'They change sides while staying close to the planet'],
      explanation: 'Switching sides while staying close is consistent with orbits around Jupiter. The offsets are projections of calculated orbits. The source describes the historical observations.',
      hint: 'Compare the sign of one moon’s offset on different days.',
    },
    radial: {
      title: '51 Pegasi b and radial velocity', intro: 'In 1995 Michel Mayor and Didier Queloz detected 51 Pegasi b through periodic changes in its star’s radial velocity. Explore a simulated signal spanning two orbits. The line of sight lies in the orbital plane. Positive velocity means the star is receding.',
      control: 'Observation time, days', result: 'Stellar radial velocity, m/s',
      question: 'Why does the sign of the star’s radial velocity change periodically?',
      answers: ['The planet blocks different parts of the star', 'The star orbits the barycenter, approaching and receding', 'The speed of light changes'],
      explanation: 'The planet’s gravity changes the direction of the star’s motion relative to the observer. The interval between neighboring peaks gives the orbital period.',
      hint: 'Follow when the star moves toward the observer and when it moves away.',
    },
  },
}

export const lessonUI = {
  ru: {
    title: 'Учебная лаборатория', choose: 'Выбор урока', done: 'Пройден', replay: 'Пройти заново', check: 'Проверить ответ',
    retry: 'Попробуйте ещё раз.', correct: 'Верно.', pick: 'Выберите один ответ.', explore: 'Исследовать в 3D',
    memory: 'Прогресс доступен только в этой вкладке.', chart: 'Модель лучевой скорости за два оборота',
    table: 'Таблица точек графика', moons: ['Ио', 'Европа', 'Ганимед', 'Каллисто'], source: 'Источник', planet: 'Учебная планета',
  },
  en: {
    title: 'Learning lab', choose: 'Choose a lesson', done: 'Completed', replay: 'Start again', check: 'Check answer',
    retry: 'Try again.', correct: 'Correct.', pick: 'Choose one answer.', explore: 'Explore in 3D',
    memory: 'Progress is available only in this tab.', chart: 'Simulated radial velocity over two orbits',
    table: 'Chart data table', moons: ['Io', 'Europa', 'Ganymede', 'Callisto'], source: 'Source', planet: 'Model planet',
  },
}
