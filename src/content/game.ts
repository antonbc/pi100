/**
 * All editable lesson copy: words, reasons, and screen text.
 * Answers use uppercase letters and spaces.
 */

export const MAX_MISTAKES = 6;

export const site = {
  lang: "fil",
  title: "HANG! Bayaning si Rizal at ang Bayaning Walang Mukha",
  description:
    "A Filipino-language hangman word game played over seven words in three rounds. Each word is a clue about everyday heroes versus the single famous hero, and a short explanation appears after every word, win or lose. A weathered street of wooden houses with a Coca-Cola kiosk is the backdrop, with a faceless hangman figure on a gallows. Also known as Hang Bayaning si Rizal, a salitaan or word-guessing game.",
} as const;

export type TextPart = {
  text: string;
  strong?: boolean;
};

export const screens = {
  backgroundLabel:
    "Kalye sa isang komunidad na may mga kahoy na bahay at tindahang may Coca-Cola",
  intro: {
    eyebrow: "Larong salitaan",
    title: "HANG!",
    titleAccent: "BAYANING SI RIZAL",
    subtitle: "at ang bayaning walang mukha",
    idea: "Hindi si Rizal ang kailangang burahin sa kasaysayan. Ang kailangang patayin ay ang ideya na sa iisang tao lamang umiikot ang kabayanihan.",
    rules: [
      [
        { text: "May " },
        { text: "7 salita", strong: true },
        { text: " sa " },
        { text: "3 round", strong: true },
        { text: ". Hulaan ang bawat salita mula sa palatandaan." },
      ],
      [
        { text: "May " },
        { text: "6 pagkakamali", strong: true },
        { text: " bawat salita. Hanggang doon lang ang hangin ng bayani." },
      ],
      [
        { text: "Lalabas ang " },
        { text: "rason", strong: true },
        { text: " pagkatapos ng bawat laro, matalo man o manalo." },
      ],
    ] as TextPart[][],
    start: "SIMULAN",
  },
  play: {
    progressLabel: "Progreso",
    figureCaption: "Ang bayaning walang mukha",
    livesLabel: "Natitirang pagkakamali:",
    promptLive: "polite" as const,
    keysLabel: "Mga titik",
    letterLabel: (letter: string) => `Titik ${letter}`,
    blank: "blangko",
    space: "puwang",
    reasonEyebrow: "Ang rason",
    winVerdict: "NAHULAAN MO!",
    lossVerdict: (answer: string) => `HINDI NAHULAAN. ANG SAGOT AY ${answer}.`,
    nextWord: "SUSUNOD NA SALITA",
    finish: "TAPUSIN",
    roundLabel: (round: number, wordNumber: number, total: number) =>
      `Round ${round} · Salita ${wordNumber} ng ${total}`,
  },
  end: {
    eyebrow: "Tapos na ang laro",
    title: "HINDI LANG SI RIZAL.",
    titleAccent: "BAYANI ANG SAMBAYANAN.",
    close:
      "Ang kabayanihan ay hindi lamang nasa iisang tao. Nasa sama-samang paglaban at pakikibaka ito ng taumbayan.",
    scoreLine: (correct: number, total: number) =>
      `Nahulaan mo ang ${correct} sa ${total} salita`,
    wonMark: "✓ ",
    lostMark: "✗ ",
    again: "LARO ULIT",
  },
} as const;

export const screensEn = {
  backgroundLabel: "A community street of wooden houses and a small store",
  intro: {
    eyebrow: "A word game",
    title: "HANG!",
    titleAccent: "BAYANING SI RIZAL",
    subtitle: "and the hero without a face",
    idea: "Rizal is not the one who must be erased from history. What must be killed is the idea that heroism revolves around a single person.",
    rules: [
      [
        { text: "There are " },
        { text: "7 words", strong: true },
        { text: " in " },
        { text: "3 rounds", strong: true },
        { text: ". Guess each word from its clue." },
      ],
      [
        { text: "Each word allows " },
        { text: "6 mistakes", strong: true },
        { text: ". That is as far as the hero's breath goes." },
      ],
      [
        { text: "The " },
        { text: "reason", strong: true },
        { text: " appears after every word, whether you lose or win." },
      ],
    ] as TextPart[][],
    start: "START",
  },
  play: {
    progressLabel: "Progress",
    figureCaption: "The hero without a face",
    livesLabel: "Mistakes left:",
    promptLive: "polite" as const,
    keysLabel: "Letters",
    letterLabel: (letter: string) => `Letter ${letter}`,
    blank: "blank",
    space: "space",
    reasonEyebrow: "The reason",
    winVerdict: "YOU GUESSED IT!",
    lossVerdict: (answer: string) => `NOT GUESSED. THE ANSWER IS ${answer}.`,
    nextWord: "NEXT WORD",
    finish: "FINISH",
    roundLabel: (round: number, wordNumber: number, total: number) =>
      `Round ${round} · Word ${wordNumber} of ${total}`,
  },
  end: {
    eyebrow: "The game is over",
    title: "NOT ONLY RIZAL.",
    titleAccent: "THE PEOPLE ARE THE HERO.",
    close:
      "Heroism does not live in one person alone. It lives in the people's shared resistance and struggle.",
    scoreLine: (correct: number, total: number) => `You guessed ${correct} of ${total} words`,
    wonMark: "✓ ",
    lostMark: "✗ ",
    again: "PLAY AGAIN",
  },
} as const;

export type Lang = "fil" | "en";

export function chromeFor(lang: Lang) {
  return lang === "en" ? screensEn : screens;
}

export type Word = {
  prompt: string;
  promptEn: string;
  answer: string;
  reason: string;
  reasonEn: string;
};

export type Round = {
  title: string;
  titleEn: string;
  words: Word[];
};

export const rounds: Round[] = [
  {
    title: "Ang bayaning kilala natin",
    titleEn: "The hero we know",
    words: [
      {
        prompt:
          "Pangalanan ang bayaning karaniwang unang pumapasok sa isip ng isang Pilipino kapag tinanong kung sino ang kanilang kilalang bayani.",
        promptEn:
          "Name the hero who usually comes to mind first when a Filipino is asked who their known hero is.",
        answer: "JOSE RIZAL",
        reason:
          "Kadalasan, nakasentro sa isang personalidad ang nakasanayan nating pag-unawa sa kabayanihan. Mahalaga man ang ambag ni Rizal sa lipunan, hindi nangangahulugang sa kanya lamang umiikot ang kasaysayan ng pakikibaka ng mga Pilipino.",
        reasonEn:
          "Our usual understanding of heroism is centered on one personality. Rizal's contribution to society matters, but that does not mean the history of the Filipino struggle revolves around him alone.",
      },
    ],
  },
  {
    title: "Ang mga bayaning hindi napapansin",
    titleEn: "The heroes who go unnoticed",
    words: [
      {
        prompt:
          "Sektor na hindi madalas nabibigyang-pansin sa kasaysayan ngunit malaki ang bahagi sa pakikibaka para sa kalayaan.",
        promptEn:
          "A sector rarely given attention in history, yet with a large part in the struggle for freedom.",
        answer: "KABABAIHAN",
        reason:
          "Madalas hindi nabibigyang-pansin ang kontribusyon ng mga kababaihan, mula sa kanilang papel sa rebolusyon hanggang sa mga hindi bayad na gawaing bahay at pag-aalaga ng pamilya sa kasalukuyan. Sa kabila ng kanilang mahalagang ambag sa lipunan, patuloy silang nakakaranas ng diskriminasyon, hindi pantay na oportunidad, at karahasan. Hindi pa rin natatapos ang kanilang pakikibaka para sa pagkilala at pagkakapantay-pantay.",
        reasonEn:
          "The contribution of women is often overlooked, from their role in the revolution to unpaid housework and caring for the family today. Despite that contribution, they still face discrimination, unequal opportunity, and violence. Their struggle for recognition and equality is not over.",
      },
      {
        prompt:
          "Mga mamamayang nakaranas ng pang-aabuso at pang-aagaw ng lupa noong panahon ng kolonyalismo hanggang ngayon.",
        promptEn:
          "People who suffered abuse and the seizure of land from the colonial period until now.",
        answer: "MAGSASAKA",
        reason:
          "Matagal nang nakararanas ng pang-aagaw ng lupa, kawalan ng seguridad sa kabuhayan, at pagsasamantala ang mga magsasaka. Sa kabila ng kanilang mahalagang papel sa produksyon ng pagkain, marami pa rin ang walang sariling lupang sinasaka at hindi nakatatanggap ng sapat na pagkilala at proteksyon mula noon hanggang sa kasalukuyan.",
        reasonEn:
          "Farmers have long endured land grabbing, insecure livelihood, and exploitation. Despite their vital role in producing food, many still have no land of their own to till and have not received enough recognition and protection, from then until now.",
      },
      {
        prompt:
          "Sino ang bumubuo sa lipunan at may kakayahang makilahok sa paglikha ng pagbabago?",
        promptEn: "Who makes up society and is able to take part in creating change?",
        answer: "MAMAMAYAN",
        reason:
          "Madalas na naiuugnay ang pagbabago sa mga pinuno at kilalang personalidad, samantalang nakakalimutang ang mga ordinaryong mamamayan ang direktang nakararanas ng mga suliranin ng lipunan. Sa pamamagitan ng pakikilahok, pagtutulungan, at sama-samang pagkilos, nagkakaroon tayo ng kapangyarihang baguhin ang mga kondisyong nakakaapekto sa ating buhay.",
        reasonEn:
          "Change is often tied to leaders and famous personalities, while it is forgotten that ordinary citizens directly experience society's problems. Through participation, cooperation, and collective action, we gain the power to change the conditions that affect our lives.",
      },
    ],
  },
  {
    title: "Higit sa kabayanihan ng isang tao",
    titleEn: "More than the heroism of one person",
    words: [
      {
        prompt:
          "Mahalagang puwersa na nagbibigay ng kakayahan sa mga ordinaryong Pilipino na magsama-sama at ipaglaban ang kanilang karapatan at kalayaan.",
        promptEn:
          "An important force that lets ordinary Filipinos come together and fight for their rights and freedom.",
        answer: "PAGKAKAISA",
        reason:
          "Hindi sapat ang pagkilos ng iisang tao lamang para lutasin at tugunan ang mga malalim at sistemikong suliranin sa loob ng lipunan. Mahalaga ang pagkakaisa ng iba't ibang sektor upang maisulong ang kanilang mga karapatan at makamit ang pagbabagong hindi kayang likhain ng indibidwal na pagkilos lamang.",
        reasonEn:
          "The action of one person is not enough to answer the deep, systemic problems in society. Unity among different sectors is needed to advance their rights and to achieve change that individual action cannot create.",
      },
      {
        prompt:
          "Patuloy na paglaban ng mga mamamayan laban sa pang-aapi, pagsasamantala, at kawalan ng katarungan.",
        promptEn:
          "The continuing struggle of the people against oppression, exploitation, and the lack of justice.",
        answer: "PAKIKIBAKA",
        reason:
          "Ang mga karapatang ating tinatamasa sa kasalukuyan ay bunga ng mahabang kasaysayan ng paglaban ng mga mamamayan. Mula sa panahon ng kolonyalismo hanggang sa kasalukuyang pagharap sa kahirapan, diskriminasyon, at kawalan ng katarungan, nananatiling mahalaga ang pakikibaka upang hamunin ang mga sistemang nagpapanatili ng pang-aapi sa lipunan.",
        reasonEn:
          "The rights we enjoy today come from a long history of the people's resistance. From the colonial period to today's poverty, discrimination, and lack of justice, struggle is still needed to challenge the systems that keep oppression in place.",
      },
      {
        prompt: "Ito ang kolektibong mamamayang bumubuo sa kasaysayan.",
        promptEn: "This is the collective people who make history.",
        answer: "SAMBAYANAN",
        reason:
          "Ang kasaysayan ay hindi lamang binubuo ng mga kilalang bayani at personalidad. Ito ay ibinubuo ng milyun-milyong ordinaryong mamamayang kumikilos, nagsasakripisyo, at lumalaban para sa pagbabago. Sila ang bumubuo sa sambayanang hindi lamang saksi sa kasaysayan kundi aktibong lumilikha nito.",
        reasonEn:
          "History is not made only of famous heroes and personalities. It is made by millions of ordinary people who act, sacrifice, and fight for change. They are a people who do not only witness history, but actively create it.",
      },
    ],
  },
];
