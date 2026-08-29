import type { Locale } from '../types/locale';

const messages = {
  en: {
    learn: 'Learn', concepts: 'Concept Map', progress: 'Progress', language: 'Language', units: 'open units', tracks: 'active tracks',
    interactiveUnit: 'INTERACTIVE UNIT', concept: 'CONCEPT', beginnerGuide: 'BEGINNER GUIDE', beginnerTitle: 'Understand the problem before the Kubernetes words.', beginnerIntro: 'Start with the real-world problem, build a plain-language picture, then attach the official names.',
    problem: 'WHAT PROBLEM DOES IT SOLVE?', analogy: 'PLAIN-LANGUAGE ANALOGY', journey: 'WHAT ACTUALLY HAPPENS', why: 'WHY IS IT DESIGNED THIS WAY?', mistakes: 'COMMON BEGINNER TRAPS', vocabulary: 'TERMS TO RECOGNIZE',
    visualModel: 'VISUAL MODEL', touchSystem: 'Touch every part of the system', nowTry: 'NOW YOU TRY', changeSystem: 'Now change the system yourself', prediction: 'PREDICT BEFORE REVEAL', commit: 'Commit to what happens next.', transfer: 'TRANSFER CHECK', newSituation: 'Use the model in a new situation.',
    deepDive: 'DEEP DIVE', deepTitle: 'Build the complete operational model.', incident: 'INCIDENT & CKA LAB', incidentTitle: 'Diagnose from evidence, then practise the operation.', tutor: 'MENTAL MODEL COACH', tutorTitle: 'Ask from the current system context.', keyModel: 'KEY MENTAL MODEL', completeLoop: 'COMPLETE THE LOOP', modelReady: 'MODEL READY', completeLesson: 'Complete lesson', nextUnit: 'Next unit', chooseUnit: 'Choose another unit',
  },
  'zh-TW': {
    learn: '學習', concepts: '觀念地圖', progress: '學習進度', language: '語言', units: '個開放單元', tracks: '條學習路線',
    interactiveUnit: '互動學習單元', concept: '觀念', beginnerGuide: '初學者白話導讀', beginnerTitle: '先理解問題，再記 Kubernetes 名詞。', beginnerIntro: '先從真實世界遇到的問題開始，用白話建立腦中畫面，最後才把官方術語掛上去。',
    problem: '它要解決什麼問題？', analogy: '白話比喻', journey: '系統實際發生什麼事？', why: '為什麼要這樣設計？', mistakes: '初學者常踩的坑', vocabulary: '一定要認得的術語',
    visualModel: '視覺化心智模型', touchSystem: '親手點擊每個元件，理解彼此關係', nowTry: '換你動手操作', changeSystem: '現在親手改變系統狀態', prediction: '先預測，再看答案', commit: '先選出你認為會發生的結果。', transfer: '換一個情境再推理', newSituation: '不要背答案，試著把同一個心智模型用在新問題。',
    deepDive: '深入理解', deepTitle: '把完整的系統運作模型建立起來。', incident: '故障情境與 CKA 練習', incidentTitle: '先看證據找根因，再練習實際操作。', tutor: '心智模型教練', tutorTitle: '針對目前課程與系統狀態提問。', keyModel: '本課最重要的心智模型', completeLoop: '尚未完成學習循環', modelReady: '已建立本課模型', completeLesson: '完成本課', nextUnit: '下一個單元', chooseUnit: '選擇其他單元',
  },
} as const;

export type MessageKey = keyof typeof messages.en;
export function translate(locale: Locale, key: MessageKey): string { return messages[locale][key]; }

