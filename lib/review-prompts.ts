export const REVIEW_PROMPTS = [
  { category: "Okunabilirlik", choices: [
    { label: "Metinler rahat okunuyor", text: "Metinleri rahat okuyabildim; açıklamaların genel olarak anlaşılır olduğunu düşünüyorum." },
    { label: "Bazı metinleri okumak zor", text: "Bazı metinleri okurken zorlandım; daha sade bir anlatım ve daha kısa paragraflar görmek isterim." },
  ] },
  { category: "Anlama katkısı", choices: [
    { label: "Konuyu daha iyi anladım", text: "İncelediğim açıklamalar konuyu daha iyi anlamama yardımcı oldu." },
    { label: "Daha fazla açıklamaya ihtiyacım var", text: "Konuyu tam anlayabilmek için bazı bölümlerde daha ayrıntılı açıklamalara ihtiyacım var." },
  ] },
  { category: "Metin biçimi", choices: [
    { label: "Yazı biçimi iyileştirilmeli", text: "Yazı boyutu, satır aralıkları ve metin düzeninin iyileştirilmesini isterim." },
    { label: "Başlık ve örnek düzeni geliştirilmeli", text: "Başlıkların ve örneklerin daha tutarlı bir düzende sunulmasının okumayı kolaylaştıracağını düşünüyorum." },
  ] },
  { category: "İçerik", choices: [
    { label: "Örnekler yararlı", text: "İncelediğim örnek ve açıklamaları çalışmam için yararlı buldum." },
    { label: "Daha fazla örnek ve çözüm gerekli", text: "İçerikte daha fazla örnek, açıklamalı çözüm ve uygulama görmek isterim." },
  ] },
  { category: "Netfener’in genel değeri", choices: [
    { label: "Benim için yararlı bir kaynak", text: "Netfener’de incelediğim kaynakları yararlı buldum ve çalışmamda kullanmayı düşünüyorum." },
    { label: "Karar vermeden önce daha fazla denemeliyim", text: "Netfener’in benim için değerini değerlendirebilmek için daha fazla içeriği denemeye ihtiyacım var." },
  ] },
] as const;

export function toggleReviewLine(body: string, line: string, checked: boolean) {
  const lines = body.split("\n");
  return checked ? (lines.includes(line) ? body : [body.trimEnd(), line].filter(Boolean).join("\n")) : lines.filter(value => value !== line).join("\n");
}

/** The same prompts in English, in the same order; the lines added to the review follow the site language. */
export const REVIEW_PROMPTS_EN: { category: string; choices: { label: string; text: string }[] }[] = [
  { category: "Readability", choices: [
    { label: "Texts are easy to read", text: "I could read the texts comfortably; I think the explanations are generally clear." },
    { label: "Some texts are hard to read", text: "I found some texts hard to read; I'd like simpler wording and shorter paragraphs." },
  ] },
  { category: "Understanding", choices: [
    { label: "I understood the topic better", text: "The explanations I read helped me understand the topic better." },
    { label: "I need more explanation", text: "I need more detailed explanations in some parts to fully understand the topic." },
  ] },
  { category: "Text layout", choices: [
    { label: "Text layout should be improved", text: "I'd like the font size, line spacing and text layout to be improved." },
    { label: "Headings and examples need a better layout", text: "I think presenting headings and examples more consistently would make reading easier." },
  ] },
  { category: "Content", choices: [
    { label: "The examples are useful", text: "I found the examples and explanations I read useful for my studies." },
    { label: "More examples and solutions needed", text: "I'd like to see more examples, worked solutions and practice in the content." },
  ] },
  { category: "Netfener's overall value", choices: [
    { label: "A useful resource for me", text: "I found the resources I looked at on Netfener useful and plan to use them in my studies." },
    { label: "I need to try more before deciding", text: "I need to try more content to judge Netfener's value for me." },
  ] },
];
