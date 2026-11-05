/**
 * Bosh sahifaning asosiy rasmi.
 *
 * Fayllar `public/media/` da turadi (Vite hash qo'shmaydi) — chunki SPA'da
 * rasm boshlang'ich HTML'da bo'lmaydi va brauzer uni kech topadi. Shu sababli
 * `index.html` da `<link rel="preload">` bilan oldindan yuklanadi, bu esa
 * barqaror fayl nomini talab qiladi.
 *
 * Variantlar: AVIF → WebP → JPEG (fallback), har biri 640w va 1024w.
 */
export const heroImage = {
  /** Eski brauzerlar uchun asosiy manba */
  src: '/media/hero-train-1024.jpg',
  srcSet: {
    avif: '/media/hero-train-640.avif 640w, /media/hero-train-1024.avif 1024w',
    webp: '/media/hero-train-640.webp 640w, /media/hero-train-1024.webp 1024w',
    jpeg: '/media/hero-train-640.jpg 640w, /media/hero-train-1024.jpg 1024w',
  },
  /** Preload qilinadigan variant — `index.html` bilan bir xil bo'lishi shart */
  preloadHref: '/media/hero-train-1024.avif',
  width: 1024,
  height: 682,
  /**
   * Rasm yuklanguncha ko'rinadigan 24px'lik xira nusxa (~0.6 KB).
   * Qo'shimcha so'rov yo'q — data URI sifatida ichiga joylashtirilgan.
   */
  lqip:
    'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1' +
    'c2luZyBJSkcgSlBFRyB2NjIpLCBxdWFsaXR5ID0gNzAK/9sAQwATDQ4RDgwTEQ8RFRQTFx0wHx0aGh06' +
    'KiwjMEU9SUdEPUNBTFZtXUxRaFJBQ1+CYGhxdXt8e0pchpCFd49teHt2/9sAQwEUFRUdGR04Hx84dk9D' +
    'T3Z2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2/8AAEQgAEAAY' +
    'AwEiAAIRAQMRAf/EABgAAAIDAAAAAAAAAAAAAAAAAAAGAgQF/8QAIRAAAgICAgEFAAAAAAAAAAAAAQID' +
    'AwQREiFhIzEyQZH/xAAVAQEBAAAAAAAAAAAAAAAAAAABAv/EABoRAQACAwEAAAAAAAAAAAAAAAEAAxET' +
    'MSH/2gAMAwEAAhEDEQA/ANgPUD24kudWvmP2KeRkPU6s+x335lp6zdXutypP1uO1OwKx5GEWVN7ODCLm' +
    'CbcXI9ZeSnzCDc58laSf/9k=',
} as const;

/**
 * Bosh sahifaning fon videosi.
 *
 * `enabled: false` — video vaqtincha to'xtatilgan, o'rnida yuqoridagi rasm turadi.
 * Qayta yoqish uchun `true` qilish kifoya (fayl `public/media/` da saqlanib turibdi).
 */
export const heroVideo = {
  enabled: false,
  src: '/media/hero-video.mp4',
} as const;
