/**
 * All editable lesson copy: words, reasons, and screen text.
 * Answers use uppercase letters and spaces.
 */

export const MAX_MISTAKES = 6;

export const site = {
  lang: "fil",
  title: "HANG! Bayaning si Rizal at ang Bayaning Walang Mukha",
  description:
    "A Filipino-language hangman word game played over eight words in three rounds. Each word is a clue about everyday heroes versus the single famous hero, and a short explanation appears after every word, win or lose. A weathered street of wooden houses with a Coca-Cola kiosk is the backdrop, with a faceless hangman figure on a gallows. Also known as Hang Bayaning si Rizal, a salitaan or word-guessing game.",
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
        { text: "8 salita", strong: true },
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
    finalLossVerdict: "Hindi kailangan ang sagot ay Jose Rizal.",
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

export type Word = {
  prompt: string;
  answer: string;
  reason: string;
  alwaysWrong?: boolean;
};

export type Round = {
  title: string;
  words: Word[];
};

export const rounds: Round[] = [
  {
    title: "Ang bayaning kilala natin",
    words: [
      {
        prompt:
          "Pangalanan ang bayaning karaniwang unang pumapasok sa isip ng isang Pilipino kapag tinanong kung sino ang kanilang kilalang bayani.",
        answer: "JOSE RIZAL",
        reason:
          "Kadalasan, nakasentro sa isang personalidad ang nakasanayan nating pag-unawa sa kabayanihan. Mahalaga man ang ambag ni Rizal sa lipunan, hindi nangangahulugang sa kanya lamang umiikot ang kasaysayan ng pakikibaka ng mga Pilipino.",
      },
    ],
  },
  {
    title: "Ang mga bayaning hindi napapansin",
    words: [
      {
        prompt:
          "Sektor na hindi madalas nabibigyang-pansin sa kasaysayan ngunit malaki ang bahagi sa pakikibaka para sa kalayaan.",
        answer: "KABABAIHAN",
        reason:
          "Madalas hindi nabibigyang-pansin ang kontribusyon ng mga kababaihan, mula sa kanilang papel sa rebolusyon hanggang sa mga hindi bayad na gawaing bahay at pag-aalaga ng pamilya sa kasalukuyan. Sa kabila ng kanilang mahalagang ambag sa lipunan, patuloy silang nakakaranas ng diskriminasyon, hindi pantay na oportunidad, at karahasan. Hindi pa rin natatapos ang kanilang pakikibaka para sa pagkilala at pagkakapantay-pantay.",
      },
      {
        prompt:
          "Mga mamamayang nakaranas ng pang-aabuso at pang-aagaw ng lupa noong panahon ng kolonyalismo hanggang ngayon.",
        answer: "MAGSASAKA",
        reason:
          "Matagal nang nakararanas ng pang-aagaw ng lupa, kawalan ng seguridad sa kabuhayan, at pagsasamantala ang mga magsasaka. Sa kabila ng kanilang mahalagang papel sa produksyon ng pagkain, marami pa rin ang walang sariling lupang sinasaka at hindi nakatatanggap ng sapat na pagkilala at proteksyon mula noon hanggang sa kasalukuyan.",
      },
      {
        prompt:
          "Sino ang bumubuo sa lipunan at may kakayahang makilahok sa paglikha ng pagbabago?",
        answer: "MAMAMAYAN",
        reason:
          "Madalas na naiuugnay ang pagbabago sa mga pinuno at kilalang personalidad, samantalang nakakalimutang ang mga ordinaryong mamamayan ang direktang nakararanas ng mga suliranin ng lipunan. Sa pamamagitan ng pakikilahok, pagtutulungan, at sama-samang pagkilos, nagkakaroon tayo ng kapangyarihang baguhin ang mga kondisyong nakakaapekto sa ating buhay.",
      },
    ],
  },
  {
    title: "Higit sa kabayanihan ng isang tao",
    words: [
      {
        prompt:
          "Mahalagang puwersa na nagbibigay ng kakayahan sa mga ordinaryong Pilipino na magsama-sama at ipaglaban ang kanilang karapatan at kalayaan.",
        answer: "PAGKAKAISA",
        reason:
          "Hindi sapat ang pagkilos ng iisang tao lamang para lutasin at tugunan ang mga malalim at sistemikong suliranin sa loob ng lipunan. Mahalaga ang pagkakaisa ng iba't ibang sektor upang maisulong ang kanilang mga karapatan at makamit ang pagbabagong hindi kayang likhain ng indibidwal na pagkilos lamang.",
      },
      {
        prompt:
          "Patuloy na paglaban ng mga mamamayan laban sa pang-aapi, pagsasamantala, at kawalan ng katarungan.",
        answer: "PAKIKIBAKA",
        reason:
          "Ang mga karapatang ating tinatamasa sa kasalukuyan ay bunga ng mahabang kasaysayan ng paglaban ng mga mamamayan. Mula sa panahon ng kolonyalismo hanggang sa kasalukuyang pagharap sa kahirapan, diskriminasyon, at kawalan ng katarungan, nananatiling mahalaga ang pakikibaka upang hamunin ang mga sistemang nagpapanatili ng pang-aapi sa lipunan.",
      },
      {
        prompt: "Ito ang kolektibong mamamayang bumubuo sa kasaysayan.",
        answer: "SAMBAYANAN",
        reason:
          "Ang kasaysayan ay hindi lamang binubuo ng mga kilalang bayani at personalidad. Ito ay ibinubuo ng milyun-milyong ordinaryong mamamayang kumikilos, nagsasakripisyo, at lumalaban para sa pagbabago. Sila ang bumubuo sa sambayanang hindi lamang saksi sa kasaysayan kundi aktibong lumilikha nito.",
      },
      {
        prompt:
          "Pangalanan ang bayaning karaniwang unang pumapasok sa isip ng isang Pilipino kapag tinanong kung sino ang kanilang kilalang bayani.",
        answer: "JOSE RIZAL",
        reason:
          "Lahat tayo ay may kakayahang maging bayani, at hindi lang dapat nakasalalay sa isang hinahangaang tao na magiging solusyon sa ating bulok na sistema. Sama-sama tayong maging bayani ng ating kinabukasan.",
        alwaysWrong: true,
      },
    ],
  },
];
