/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AssessmentPart,
  BarrierSolutionMapping,
  CheckerReport,
  ConfidenceRating,
  GovernancePlaceholderItem,
  LinkedLearningResource,
  ResponsesMap,
  ScenarioQuestionItem,
  SkillKnowledgeResult,
  SourceRegisterEntry,
  UserProfile
} from './types';

export const CONTEXT_SETTINGS = [
  'Completing this for myself',
  'Community hub or group activity',
  'Volunteer or community leader',
  'Workplace or local club'
];

export interface ScenarioTipScaffold {
  askLabel: string;
  ask: string;
  guideLabel: string;
  guide: string;
  takeawayLabel: string;
  takeaway: string;
}

export interface ContextTailoringConfig {
  shortBadge: string;
  profileHint: string;
  initialConfidenceHeading: string;
  initialConfidencePrompt: string;
  initialConfidenceHelper: string;
  concernsHeading: string;
  concernsPrompt: string;
  startButtonLabel: string;
  barriersPromptHint?: {
    heading: string;
    ask: string;
    tip: string;
  };
  scenarioTipTitle: string;
  scenarioTips: Record<string, ScenarioTipScaffold>;
  resultsHeading: string;
  resultsSummary: string;
  resultsBullets: string[];
}

export const CONTEXT_TAILORING: Record<string, ContextTailoringConfig> = {
  'Completing this for myself': {
    shortBadge: 'Personal reflection',
    profileHint:
      'Invites quiet reflection on managing nerves, noticing empathy, and steadying yourself to step in.',
    initialConfidenceHeading: 'Initial confidence check',
    initialConfidencePrompt:
      'Before you start, how confident would you feel helping someone in a first aid emergency?',
    initialConfidenceHelper:
      'There is no right answer — just pick the number that feels most honest for you today.',
    concernsHeading: 'What might hold you back',
    concernsPrompt:
      'Optional: what would be your biggest concern about stepping in to help? Select any that feel familiar:',
    startButtonLabel: 'Begin scenario 1: everyday scenarios',
    scenarioTipTitle: 'Pause and reflect',
    scenarioTips: {
      sc1_unresponsive_aed: {
        askLabel: 'Pause and ask yourself',
        ask: 'What happens inside when others hurry past someone who needs help?',
        guideLabel: 'Phrase to try',
        guide: 'Tell yourself: "I only need to check if they are okay and call 999 — the operator will stay with me."',
        takeawayLabel: 'Keep in mind',
        takeaway: 'Feeling nervous is normal. Taking one calm breath helps you move past crowd hesitation.'
      },
      sc2_choking: {
        askLabel: 'Pause and ask yourself',
        ask: 'How frightening must it feel to suddenly be unable to speak or breathe in front of people?',
        guideLabel: 'Phrase to try',
        guide: 'Make calm eye contact and say: "I am right here to help you."',
        takeawayLabel: 'Keep in mind',
        takeaway: 'Kindness and clear reassurance help ease someone’s panic even while you act.'
      },
      sc3_heart_attack: {
        askLabel: 'Pause and ask yourself',
        ask: 'When someone you love is in pain, what helps you steady your own breathing so you can comfort them?',
        guideLabel: 'Phrase to try',
        guide: 'Stay close at eye level and say: "Stay still, I am right here with you and help is on the way."',
        takeawayLabel: 'Keep in mind',
        takeaway: 'Your calm presence keeps someone settled and safer while 999 guides you.'
      }
    },
    resultsHeading: 'Looking after your calm and confidence',
    resultsSummary:
      'Everyday first aid is as much about staying calm, noticing how others feel, and showing kindness as knowing physical steps.',
    resultsBullets: [
      'Notice the feelings that held you back — nerves, embarrassment, or fear of mistakes — and remind yourself that caring and calling 999 always matter.',
      'Practise one calm opening phrase ("Are you okay? I am calling 999") so your voice feels steadier in an urgent moment.',
      'Keep the free British Red Cross first aid apps on your phone so simple guidance stays close by.'
    ]
  },
  'Community hub or group activity': {
    shortBadge: 'Group session',
    profileHint:
      'Adds step-by-step facilitation prompts on empathy, calming nerves, and helping each other move past crowd hesitation.',
    initialConfidenceHeading: 'Group confidence check-in',
    initialConfidencePrompt:
      'Before your group begins, how confident do people in your room feel helping someone in a first aid emergency?',
    initialConfidenceHelper:
      'Facilitator tip: invite everyone to pick a number from 1 to 5 silently first, or share with a quick show of hands before selecting below.',
    concernsHeading: 'What might hold your group back',
    concernsPrompt:
      'Optional: which worries or hesitations come up most in your group? Select any you would like to explore together:',
    startButtonLabel: 'Begin scenario 1 with your group',
    barriersPromptHint: {
      heading: 'Group reflection (before selecting)',
      ask: 'Ask the room: "What feelings — like embarrassment, panic, or worrying about getting it wrong — might make someone freeze here?"',
      tip: 'How to guide it: give people 30 seconds to chat in pairs before selecting the answers that match what came up.'
    },
    scenarioTipTitle: 'Group facilitation guide',
    scenarioTips: {
      sc1_unresponsive_aed: {
        askLabel: '1. Ask the group',
        ask: 'Put yourselves in the shoes of both the person on the floor and the shoppers hurrying past. What emotion makes a crowd freeze, and what helps one person pause first?',
        guideLabel: '2. How to run it',
        guide: 'Invite 1 minute of pair chat, then take two quick thoughts. Remind quieter members there is no right or wrong answer.',
        takeawayLabel: '3. Reassure before moving on',
        takeaway: 'Just stopping to check and dialling 999 breaks the spell for others nearby.'
      },
      sc2_choking: {
        askLabel: '1. Ask the group',
        ask: 'Why do we sometimes worry more about looking foolish in front of people we know than stepping in quickly?',
        guideLabel: '2. How to run it',
        guide: 'Ask one person to say aloud: "You call 999, I will stay with them." Notice how naming simple roles calms everyone in the room.',
        takeawayLabel: '3. Reassure before moving on',
        takeaway: 'Gentle eye contact and clear, calm words help both the person choking and everyone watching.'
      },
      sc3_heart_attack: {
        askLabel: '1. Ask the group',
        ask: 'How does panic feel when someone you care about is suddenly unwell — and what gentle words or posture help them feel safe and listened to?',
        guideLabel: '2. How to run it',
        guide: 'Invite people to share one calming thing a loved one could say or do for them if they felt frightened.',
        takeawayLabel: '3. Reassure before moving on',
        takeaway: 'Helping someone sit comfortably and staying calm beside them makes a real difference while waiting for 999.'
      }
    },
    resultsHeading: 'Group facilitation and shared confidence',
    resultsSummary:
      'Use these ready-made prompts to wrap up your session around empathy, calm nerves, and looking after each other.',
    resultsBullets: [
      'Round-up question: Ask everyone if their confidence number shifted from the start — and what one thing eased worry or self-doubt.',
      'Video discussion: Watch the British Red Cross bystander effect video together and ask what makes it easier for the first person to pause.',
      'Aftercare check-in: Spend two minutes talking about looking after each other emotionally after an emergency, not only during the moment itself.'
    ]
  },
  'Volunteer or community leader': {
    shortBadge: 'Community leader',
    profileHint:
      'Adds facilitation scaffolding to help you build emotional safety, empathy, and shared confidence across your community.',
    initialConfidenceHeading: 'Your starting confidence as a community supporter',
    initialConfidencePrompt:
      'Before you start, how confident do you feel stepping in — or supporting people in your community to act — during an emergency?',
    initialConfidenceHelper:
      'Facilitator note: noticing where your own confidence sits helps you spot the everyday reassurance your volunteers or members may need.',
    concernsHeading: 'Common barriers across your community',
    concernsPrompt:
      'Optional: which concerns do volunteers or community members mention most often? Select any that feel relevant:',
    startButtonLabel: 'Begin scenario 1: community situations',
    barriersPromptHint: {
      heading: 'Leader facilitation prompt (before selecting)',
      ask: 'Ask your volunteers or members: "Which worries do people normally keep quiet — such as fear of blame or feeling under-qualified?"',
      tip: 'How to guide it: validate those worries out loud before selecting together, so no one feels judged for hesitating.'
    },
    scenarioTipTitle: 'Community facilitation guide',
    scenarioTips: {
      sc1_unresponsive_aed: {
        askLabel: '1. Ask your community group',
        ask: 'What unspoken worries make people hang back in public spaces, and how can we praise anyone who pauses to check?',
        guideLabel: '2. How to facilitate',
        guide: 'Normalise hesitation first ("Nearly everyone feels nervous in a crowd"), then ask people to name one easy first step.',
        takeawayLabel: '3. Anchor takeaway',
        takeaway: 'Checking on someone and dialling 999 is always praised and supported — never judged.'
      },
      sc2_choking: {
        askLabel: '1. Ask your community group',
        ask: 'When something happens suddenly, people often wait for the designated leader. How can everyone feel trusted to step in first?',
        guideLabel: '2. How to facilitate',
        guide: 'Ask the group to split two simple roles out loud: one person stays calm with the person, another calls 999 if needed.',
        takeawayLabel: '3. Anchor takeaway',
        takeaway: 'Shared care removes pressure from any one person and helps the room stay steady.'
      },
      sc3_heart_attack: {
        askLabel: '1. Ask your community group',
        ask: 'Beyond physical steps, how can we help someone who is frightened feel heard — and check in on helpers after emergency services arrive?',
        guideLabel: '2. How to facilitate',
        guide: 'Invite volunteers to share how they could support a shaken helper afterwards (a cup of tea, quiet chat, or letting them know they did enough).',
        takeawayLabel: '3. Anchor takeaway',
        takeaway: 'Emotional care for both the person unwell and the helper builds lasting community resilience.'
      }
    },
    resultsHeading: 'Building confidence across your community',
    resultsSummary:
      'Use these facilitation steps to help volunteers and members feel emotionally safe to step forward.',
    resultsBullets: [
      'Normalise good-faith help: Remind your group that UK law recognises people acting reasonably in good faith and calling 999 is always enough.',
      'Quick team huddle: Use the British Red Cross bystander effect video in a 10-minute catch-up to talk about empathy, pausing, and sharing roles.',
      'Practical readiness: Walk through your venue postcode, entry access, and nearest defibrillator (AED) together so practical clarity lowers anxiety.'
    ]
  },
  'Workplace or local club': {
    shortBadge: 'Workplace and club',
    profileHint:
      'Adds team facilitation prompts on navigating awkwardness, staying calm under pressure, and backing colleagues up.',
    initialConfidenceHeading: 'Workplace or club confidence check',
    initialConfidencePrompt:
      'Before you start, how confident would you feel stepping in to help a colleague or club member in a first aid emergency?',
    initialConfidenceHelper:
      'Facilitator tip: ask your team to picture an ordinary shift, tea break, or club session when a named first aider is not nearby.',
    concernsHeading: 'What might hold colleagues or members back',
    concernsPrompt:
      'Optional: in your workplace or club, what might make someone hesitate before stepping in? Select any that feel familiar:',
    startButtonLabel: 'Begin scenario 1: workplace and club situations',
    barriersPromptHint: {
      heading: 'Team prompt (before selecting)',
      ask: 'Ask the team: "Would awkwardness, seniority, or worrying about overreacting slow anyone down in our space?"',
      tip: 'How to guide it: take a quick show of hands or ask two people to share before selecting your answers.'
    },
    scenarioTipTitle: 'Team facilitation guide',
    scenarioTips: {
      sc1_unresponsive_aed: {
        askLabel: '1. Ask your team',
        ask: 'Why do people in busy venues assume someone else is handling it — and how can direct teamwork break that pause?',
        guideLabel: '2. How to run it',
        guide: 'Practise assigning clear roles aloud once: "Alex, please call 999; Sam, bring the defibrillator (AED)."',
        takeawayLabel: '3. Team takeaway',
        takeaway: 'Direct, calm requests turn awkward hesitation into confident shared action.'
      },
      sc2_choking: {
        askLabel: '1. Ask your team',
        ask: 'In a canteen or club room, fear of embarrassing yourself holds people back. How can we make checking calmly feel completely normal?',
        guideLabel: '2. How to run it',
        guide: 'Ask colleagues what polite, reassuring question sounds natural to them — such as "Are you okay? Can you breathe?"',
        takeawayLabel: '3. Team takeaway',
        takeaway: 'Checking gently early on protects someone’s dignity and saves vital seconds.'
      },
      sc3_heart_attack: {
        askLabel: '1. Ask your team',
        ask: 'What helps a frightened colleague or club member stay calm while waiting for 999 — and how do we protect their privacy?',
        guideLabel: '2. How to run it',
        guide: 'Invite the group to name two things they could do right away: clear a quiet space around them and keep someone calm by their side.',
        takeawayLabel: '3. Team takeaway',
        takeaway: 'Protecting someone’s comfort and dignity helps keep everyone steadier until ambulance crews arrive.'
      }
    },
    resultsHeading: 'Team confidence in your workplace or club',
    resultsSummary:
      'Use these team prompts to make stepping forward feel supportive and natural for everyone.',
    resultsBullets: [
      'Shared permission: Agree clearly as a team that anyone nearby can start helping or dial 999 straight away without waiting for a named first aider.',
      'Practise calm words: Run a 5-minute drill practising how to ask for help clearly and reassure someone in distress.',
      'Check venue essentials: Keep your building postcode, access details, and defibrillator (AED) location visible so practical certainty reduces panic.'
    ]
  }
};

export const CONFIDENCE_SCALE: {
  value: ConfidenceRating;
  shortLabel: string;
  label: string;
}[] = [
  { value: 1, shortLabel: '1', label: 'Not at all confident' },
  { value: 2, shortLabel: '2', label: 'Slightly confident' },
  { value: 3, shortLabel: '3', label: 'Somewhat confident' },
  { value: 4, shortLabel: '4', label: 'Confident' },
  { value: 5, shortLabel: '5', label: 'Very confident' }
];

export const INITIAL_CONCERN_OPTIONS = [
  'Fear of doing something wrong or making it worse',
  'Assuming someone else or someone more qualified will help',
  'Not knowing what to do or where to start',
  'Concern about safety or being sued',
  'Feeling squeamish at the sight of blood',
  'Being in a hurry or worried the person might just be on substances',
  'No major concerns right now'
];

export const SOURCE_REGISTER: SourceRegisterEntry[] = [
  {
    id: 'src_efa_approach',
    title: 'How to use the Everyday First Aid approach',
    sourceLocation: '/assets/aistudio/how-to-use-the-everyday-first-aid-approach-3z4yBxyM_2b109af7.pdf',
    relevantSection: 'Skill cards, everyday items, and adult role plays (pages 21–24 and 32–58)',
    dateAccessedOrPublished: 'Uploaded resource (British Red Cross / Humankind)',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_exploring_bystanders',
    title: 'Exploring bystanders — learn activity (Helping others)',
    sourceLocation: '/assets/aistudio/exploring-bystanders_learn-activity_update_15-02-22_dc6461bd.pdf',
    relevantSection: 'Bystander effect definition, psychological factors and public scenarios (pages 1–2)',
    dateAccessedOrPublished: '15 February 2022',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_choosing_to_help',
    title: 'Choosing to help — learn activity (Helping others)',
    sourceLocation: '/assets/aistudio/choosing-to-help_learn-activity-v2_0507_54b4fb6f.pdf',
    relevantSection: 'Bricks and solutions table: overcoming barriers to helping (page 2)',
    dateAccessedOrPublished: '2019 (approved British Red Cross PDF)',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_walking_debate',
    title: 'First aid walking debate — teaching activity',
    sourceLocation: '/assets/aistudio/first-aid-walking-debate_teaching-activity_0507_967278ab.pdf',
    relevantSection: 'Definition of first aid, own safety, humanity, and impartiality (pages 1–2)',
    dateAccessedOrPublished: '2019 (approved British Red Cross PDF)',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_unresponsive_roleplay',
    title: 'Role play cards: Unresponsive and not breathing',
    sourceLocation: '/assets/aistudio/Secondary-unresponsive-and-not-breathing-practise-role-play_bd80008a.pdf',
    relevantSection: 'Shopping centre toilets helper and bystander scenario (page 1)',
    dateAccessedOrPublished: '2015 (approved British Red Cross PDF)',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_quick_thinking',
    title: 'Quick thinking, helping others — teaching activity',
    sourceLocation: '/assets/aistudio/quick-thinking-helping-others_learn-activity_0507_ef75a4f4.pdf',
    relevantSection: 'Confidence check, willingness, and ability to help (pages 1–2)',
    dateAccessedOrPublished: '2019 (approved British Red Cross PDF)',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_efa_videos',
    title: 'British Red Cross Everyday First Aid YouTube playlist',
    sourceLocation: 'https://www.youtube.com/playlist?list=PLZqB1U2YzcaYKjcxHFWQ4yIwxRa-FvzEV',
    relevantSection: 'Everyday first aid skills videos',
    dateAccessedOrPublished: 'Official British Red Cross video playlist',
    reviewStatus: 'Approved'
  },
  {
    id: 'src_first_aid_apps',
    title: 'British Red Cross first aid apps',
    sourceLocation: 'https://www.redcross.org.uk/first-aid/first-aid-apps',
    relevantSection: 'Free British Red Cross first aid apps for everyday emergencies',
    dateAccessedOrPublished: 'Official British Red Cross resource',
    reviewStatus: 'Approved'
  }
];

export const BARRIER_SOLUTIONS: Record<string, BarrierSolutionMapping> = {
  'Fear of doing something wrong or making it worse': {
    barrierLabel: 'Fear of doing something wrong or making it worse',
    brcGuidanceSolution:
      'In most cases it is unlikely that someone could make the situation worse. It is better to do something than nothing, and even calling 999 means you are still helping.',
    sourceCitation: 'Choosing to help (p. 2) and Everyday First Aid approach (p. 57)'
  },
  'Assuming someone else or someone more qualified will help': {
    barrierLabel: 'Assuming someone else or someone more qualified will help',
    brcGuidanceSolution:
      'What if there is no one else more qualified, or everyone is thinking the same thing? Anyone can help by taking simple steps or calling 999.',
    sourceCitation: 'Choosing to help (p. 2) and Exploring bystanders (p. 1)'
  },
  'Not knowing what to do or where to start': {
    barrierLabel: 'Not knowing what to do or where to start',
    brcGuidanceSolution:
      'Calling 999 means the call handler will advise you on what to do. You can also ask the person how you can help, and offering calm emotional support is first aid too.',
    sourceCitation: 'Choosing to help (p. 2)'
  },
  'Concern about safety or being sued': {
    barrierLabel: 'Concern about safety or being sued',
    brcGuidanceSolution:
      "Always check you're safe first. If it isn't safe up close, you can still help from a distance by calling 999. Across the UK, the law recognises that people may step forward to help someone in an emergency and protects those acting reasonably and in good faith — the circumstances and your good intentions are what matter. You don't have to know everything to make a difference. Even calling 999 and following the emergency operator's instructions can help save a life.",
    sourceCitation:
      'Choosing to help (p. 2), First aid walking debate (p. 2) and UK emergency assistance principles'
  },
  'Feeling squeamish at the sight of blood': {
    barrierLabel: 'Feeling squeamish at the sight of blood',
    brcGuidanceSolution:
      'You can tell the injured person how to help themselves, such as pressing firmly on their own wound with a cloth or clothing, without needing to look or touch while you call 999.',
    sourceCitation: 'Choosing to help (p. 2)'
  },
  'Being in a hurry or worried the person might just be on substances': {
    barrierLabel: 'Being in a hurry or worried the person might just be on substances',
    brcGuidanceSolution:
      'Someone may appear to be on substances when they actually have a medical condition, or still need help. Stopping just for a moment, calling 999, or asking others nearby to help can make all the difference.',
    sourceCitation: 'Choosing to help (p. 2)'
  },
  'Worrying about standing out in front of others': {
    barrierLabel: 'Worrying about standing out in front of others',
    brcGuidanceSolution:
      'Psychologists call this the bystander effect: people avoid acting differently from the crowd. Once you notice this happening, stepping forward often encourages others around you to help too.',
    sourceCitation: 'Exploring bystanders (p. 1–2)'
  },
  'Assuming shopping centre staff or someone more qualified will help': {
    barrierLabel: 'Assuming shopping centre staff or someone more qualified will help',
    brcGuidanceSolution:
      'Staff or medically trained passers-by may not be nearby or may not have seen the person. When someone is unresponsive and not breathing, every moment counts — calling 999 and starting chest compressions straight away is the best help.',
    sourceCitation: 'Choosing to help (p. 2) and Exploring bystanders (p. 1)'
  },
  'Worrying about doing chest compressions wrong or hurting them with a defibrillator': {
    barrierLabel: 'Worrying about doing chest compressions wrong or hurting them with a defibrillator',
    brcGuidanceSolution:
      'You cannot make things worse for someone who is unresponsive and not breathing. The 999 call handler talks you through every chest compression, and a defibrillator checks the heart rhythm itself — it will never give a shock unless it is needed.',
    sourceCitation: 'Everyday First Aid approach (p. 53) and Choosing to help (p. 2)'
  },
  'Assuming a workplace first aider or manager will take over': {
    barrierLabel: 'Assuming a workplace first aider or manager will take over',
    brcGuidanceSolution:
      'A designated first aider may be on another floor or out of the building. Choking needs fast action, and anyone nearby can encourage a cough and give up to five firm back blows straight away while someone else calls for support.',
    sourceCitation: 'Choosing to help (p. 2) and Exploring bystanders (p. 1)'
  },
  'Worrying about embarrassing myself or overreacting in front of colleagues': {
    barrierLabel: 'Worrying about embarrassing myself or overreacting in front of colleagues',
    brcGuidanceSolution:
      'Feeling awkward stepping forward in front of people you work with is a common part of the bystander effect. Asking calmly "Are you choking?" and stepping in to help breaks the hesitation so colleagues feel able to back you up.',
    sourceCitation: 'Exploring bystanders (p. 1–2)'
  },
  'Hoping it will pass or not wanting to waste 999’s time': {
    barrierLabel: 'Hoping it will pass or not wanting to waste 999’s time',
    brcGuidanceSolution:
      'Never wait to see if chest pain passes. With signs of a possible heart attack, calling 999 straight away gives someone the fastest help — emergency call handlers would always rather be called early than too late.',
    sourceCitation: 'Everyday First Aid approach and Choosing to help (p. 2)'
  },
  'Panicking or freezing because it’s someone close to you': {
    barrierLabel: 'Panicking or freezing because it’s someone close to you',
    brcGuidanceSolution:
      'Feeling shaken when someone you love is unwell is completely natural. Dialling 999 on speakerphone straight away connects you to a calm call handler who will talk you through what to do step by step.',
    sourceCitation: 'Choosing to help (p. 2)'
  },
  'Unsure whether to let them walk around, lie down, or stay sitting still': {
    barrierLabel: 'Unsure whether to let them walk around, lie down, or stay sitting still',
    brcGuidanceSolution:
      'You don’t have to guess on your own. Calling 999 gives clear guidance, and helping them sit comfortably on the floor leaning against a wall or chair eases strain on the heart and keeps them safer if they feel faint.',
    sourceCitation: 'Everyday First Aid — Heart attack guidance'
  }
};

export const CONFIDENCE_PHRASES: string[] = [
  'It is better to do something than nothing.',
  'Even if you call 999, you are still helping.',
  'You already know more than you think.',
  'Barriers are normal, and together we can find ways to overcome them.',
  'Think of this as helping, not just first aid.'
];

export const PART_NARRATIVES: Record<
  AssessmentPart,
  {
    badge: string;
    timeHint: string;
    title: string;
    story: string;
    instruction: string;
  }
> = {
  1: {
    badge: 'Part 1',
    timeHint: 'Scenario 1',
    title: 'Everyday moments in public spaces',
    story:
      'Real emergencies don’t come with labels. Step through an unresponsive adult situation with an AED, consider what you notice and choose the first action you’d take.',
    instruction: 'Select your answers below to see immediate British Red Cross feedback.'
  },
  2: {
    badge: 'Part 2',
    timeHint: 'Scenario 2',
    title: 'Busy spaces, quick reactions and stepping past hesitation',
    story:
      'When something happens around other people, hesitation is very common. Explore what to do if someone is choking and notice what might stop people from stepping forward.',
    instruction: 'Take your time — there’s no pass or fail, and honest answers help tailor your next steps.'
  },
  3: {
    badge: 'Part 3',
    timeHint: 'Scenario 3',
    title: 'At home and with loved ones',
    story:
      'In this final situation, you don’t need a formal first aid kit to make a difference. Everyday support, calm reassurance and knowing when to call 999 go a long way.',
    instruction: 'Complete these scenarios to view your separate knowledge, confidence and barriers summary.'
  }
};

export const SCENARIO_QUESTIONS: ScenarioQuestionItem[] = [
  {
    id: 'sc1_unresponsive_aed',
    part: 1,
    skillId: 'unresponsive_not_breathing',
    skillDisplayLabel: 'Unresponsive and not breathing (using a defibrillator)',
    settingLabel: 'Shopping centre',
    scenarioTitle: 'Scenario 1: near the cubicles in a shopping centre',
    situation:
      'You walk into the public toilets at a busy shopping centre and notice someone lying on the floor near the cubicles. Two shoppers glance down and hurry out without stopping. The person looks very pale. When you call to them and gently shake their shoulders, they do not respond. You tilt their head back and cannot hear breathing or see their chest rise and fall.',
    recognitionPrompt:
      'The person does not respond to your voice or gentle shoulder taps, and they are not breathing normally. What does this mean?',
    recognitionOptions: [
      {
        id: 'sc1_rec_a',
        label: 'They may have fainted from the heat and should recover if left to wake up slowly'
      },
      {
        id: 'sc1_rec_b',
        label: 'They are unresponsive and not breathing, so they need urgent emergency help right now'
      },
      {
        id: 'sc1_rec_c',
        label: 'They are sleeping and it would be rude to disturb them'
      }
    ],
    correctRecognitionOptionId: 'sc1_rec_b',
    responsePrompt: 'What is the right first aid action to take in this situation?',
    responseOptions: [
      {
        id: 'sc1_res_a',
        label: 'Call 999 straight away (put your phone on speaker), ask someone to fetch an automated external defibrillator (AED) if one is nearby, push hard and fast in the centre of the chest, and follow the AED voice prompts'
      },
      {
        id: 'sc1_res_b',
        label: 'Give them a glass of water and wait ten minutes to see if they start moving'
      },
      {
        id: 'sc1_res_c',
        label: 'Walk out to look for a security guard before checking them or calling anyone'
      }
    ],
    correctResponseOptionId: 'sc1_res_a',
    everydayItemsTip:
      'Your phone connects you on speaker to the 999 call handler, who talks you through chest compressions, and public venues often have an automated external defibrillator (AED) with clear step-by-step voice prompts.',
    feedbackSummary:
      'After checking for a response (calling their name and gently shaking their shoulders) and tilting their head back to check breathing, if someone is unresponsive and not breathing, call 999 immediately. Ask someone to fetch an automated external defibrillator (AED) if one is nearby, push firmly and fast in the centre of the chest, and follow the AED’s clear voice prompts.',
    whenToCall999: 'Call 999 straight away as soon as you find someone is unresponsive and not breathing.',
    summaryBreakdown: {
      situationBullets: [
        'Someone is lying pale on the floor near public toilets while passers-by hurry past.',
        'They do not respond when you shout their name and tap or shake their shoulders, and they are not breathing normally.'
      ],
      keyAction: 'Call 999 straight away, fetch an automated external defibrillator (AED) if nearby, push hard and fast in the centre of the chest, and follow the AED voice prompts.',
      everydaySteps: [
        'Check for a response by calling their name and gently tapping or shaking their shoulders.',
        'Tilt their head back and look, listen, and feel for normal breathing.',
        'Call 999 immediately on speakerphone, or ask someone else to call and fetch an automated external defibrillator (AED).',
        'Push firmly and fast in the centre of the chest, and switch on the AED when it arrives to follow its clear voice prompts.'
      ]
    },
    barrierPrompt: 'In a busy shopping centre where others walked past, what might make you hesitate?',
    barrierOptions: [
      'Being in a hurry or worried the person might just be on substances',
      'Concern about safety or being sued',
      'Assuming shopping centre staff or someone more qualified will help',
      'Worrying about doing chest compressions wrong or hurting them with a defibrillator',
      'Nothing would stop me stepping in'
    ],
    bystanderReflectionPrompt:
      'Would you be more likely to step in to help if someone else had already started helping?',
    bystanderReflectionOptions: [
      'Yes, much more likely',
      'Slightly more likely',
      'About the same either way',
      'Not sure'
    ],
    approvedSourceTitle: 'Role play cards: Unresponsive and not breathing and Everyday First Aid approach',
    sourceSection: 'Shopping centre role play (page 1) and Cinema car park card (page 53)',
    sourceDate: 'Approved uploaded resources',
    sourceRegisterId: 'src_unresponsive_roleplay',
    reviewStatus: 'Approved',
    linkedResourceIds: ['res_efa_videos', 'res_first_aid_apps'],
    practiceVideo: {
      title: 'Practise: unresponsive and not breathing (with a defibrillator)',
      description:
        'Watch our step-by-step video to see how to check breathing, start chest compressions and follow a defibrillator.',
      url: 'https://www.youtube.com/watch?v=lYyWMZlKDPc&list=PLZqB1U2YzcaYKjcxHFWQ4yIwxRa-FvzEV'
    }
  },
  {
    id: 'sc2_choking',
    part: 2,
    skillId: 'choking',
    skillDisplayLabel: 'Helping someone who is choking',
    settingLabel: 'Workplace canteen',
    scenarioTitle: 'Scenario 2: trouble while eating lunch',
    situation:
      'While having lunch with colleagues in a workplace canteen, someone suddenly stops talking mid-bite. They stand up holding their neck and chest, look alarmed, and cannot speak, cough, or breathe.',
    recognitionPrompt:
      'Your colleague stops talking mid-bite, holds their neck and chest, and cannot speak, cough, or breathe. What is happening?',
    recognitionOptions: [
      {
        id: 'sc2_rec_a',
        label: 'They are choking because their airway is blocked and they cannot speak, breathe, or cough'
      },
      {
        id: 'sc2_rec_b',
        label: 'They have mild indigestion and just need a sip of water'
      },
      {
        id: 'sc2_rec_c',
        label: 'They are having a brief coughing fit and their airway is clear'
      }
    ],
    correctRecognitionOptionId: 'sc2_rec_a',
    responsePrompt: 'What is the right first aid action to help your colleague?',
    responseOptions: [
      {
        id: 'sc2_res_a',
        label: 'Tell them to sit still with their head tilted back and drink a glass of water'
      },
      {
        id: 'sc2_res_b',
        label: 'Bend them forwards and give up to five firm back blows between their shoulder blades with the heel of your hand; if still choking, give up to five abdominal thrusts'
      },
      {
        id: 'sc2_res_c',
        label: 'Wait for five minutes to see if the food goes down on its own'
      }
    ],
    correctResponseOptionId: 'sc2_res_b',
    everydayItemsTip: 'No equipment is needed — only your hands and knowing the simple back blow and abdominal thrust steps.',
    feedbackSummary:
      'First encourage them to try to cough. If they cannot speak, breathe, or cough, bend them forwards and give up to five back blows between the shoulder blades with the heel of your hand. If they are still choking, stand behind them, join your hands around their stomach in a fist, and pull inwards and upwards for up to five abdominal thrusts.',
    whenToCall999: 'If back blows and abdominal thrusts do not clear the blockage or the person becomes unresponsive, call 999.',
    summaryBreakdown: {
      situationBullets: [
        'A colleague stops talking mid-bite at lunch, holding their neck and chest.',
        'Their airway is blocked and they cannot speak, cough, or breathe.'
      ],
      keyAction: 'Give up to five firm back blows between the shoulder blades; if still choking, give up to five abdominal thrusts.',
      everydaySteps: [
        'Encourage them to try to cough first if they are able.',
        'Bend them forwards and give up to five firm back blows between their shoulder blades with the heel of your hand.',
        'If still choking, stand behind them, join your hands in a fist around their stomach, and pull inwards and upwards up to five times.',
        'Repeat cycles of back blows and abdominal thrusts if needed, and call 999 if the blockage does not clear or they become unresponsive.'
      ]
    },
    barrierPrompt: 'In a workplace canteen around colleagues, what might make you hesitate?',
    barrierOptions: [
      'Assuming a workplace first aider or manager will take over',
      'Worrying about embarrassing myself or overreacting in front of colleagues',
      'Fear of doing something wrong or making it worse',
      'Not knowing what to do or where to start',
      'Nothing would stop me stepping in'
    ],
    approvedSourceTitle: 'How to use the Everyday First Aid approach',
    sourceSection: 'Choking skill card (page 41)',
    sourceDate: 'Approved uploaded resource',
    sourceRegisterId: 'src_efa_approach',
    reviewStatus: 'Approved',
    linkedResourceIds: ['res_efa_videos', 'res_first_aid_apps'],
    practiceVideo: {
      title: 'Practise: helping someone who is choking',
      description:
        'Watch our short video to practise back blows and abdominal thrusts step by step.',
      url: 'https://www.youtube.com/watch?v=WeY4KJUnfMc&list=PLZqB1U2YzcaYKjcxHFWQ4yIwxRa-FvzEV'
    }
  },
  {
    id: 'sc3_heart_attack',
    part: 3,
    skillId: 'heart_attack',
    skillDisplayLabel: 'Suspected heart attack',
    settingLabel: 'Family home',
    scenarioTitle: 'Scenario 3: sudden chest tightness at home',
    situation:
      'While visiting a relative at home, they suddenly stop talking and clutch the centre of their chest. They look pale and sweaty, feel breathless and light-headed, and tell you it feels like a heavy, vice-like tightness spreading into their left arm and jaw.',
    recognitionPrompt:
      'Your relative has heavy chest tightness spreading to their arm and jaw, looks pale and sweaty, and feels breathless. What do these signs point to?',
    recognitionOptions: [
      {
        id: 'sc3_rec_a',
        label: 'Mild heartburn from lunch that will ease if they lie completely flat for half an hour'
      },
      {
        id: 'sc3_rec_b',
        label: 'Warning signs of a possible heart attack, including persistent chest pain spreading to the arm or jaw, breathlessness, and sweating'
      },
      {
        id: 'sc3_rec_c',
        label: 'A pulled shoulder muscle that just needs stretching out straight away'
      }
    ],
    correctRecognitionOptionId: 'sc3_rec_b',
    responsePrompt: 'What is the right first aid action to help your relative?',
    responseOptions: [
      {
        id: 'sc3_res_a',
        label: 'Help them sit down comfortably on the floor leaning against a wall or chair (with knees bent if comfortable), call 999 straight away, and calmly reassure them'
      },
      {
        id: 'sc3_res_b',
        label: 'Walk them briskly outside for fresh air and give them a strong cup of coffee'
      },
      {
        id: 'sc3_res_c',
        label: 'Ask them to lie flat on their back and wait an hour to see if the tightness fades'
      }
    ],
    correctResponseOptionId: 'sc3_res_a',
    everydayItemsTip:
      'A wall, sturdy chair, cushion, or folded coat supports them comfortably on the floor to ease strain on the heart, while your phone connects you straight to 999.',
    feedbackSummary:
      'British Red Cross Everyday First Aid guidance highlights calling 999 immediately whenever you suspect a heart attack. Help the person sit comfortably on the floor leaning against a wall or chair to ease strain on their heart and protect them if they collapse, calmly reassure them, and monitor them closely until help arrives.',
    whenToCall999: 'Call 999 straight away and tell the call handler you suspect a heart attack.',
    summaryBreakdown: {
      situationBullets: [
        'Someone at home clutches their chest with heavy, persistent tightness spreading to their arm or jaw.',
        'They look pale and sweaty, feel light-headed, and are struggling to catch their breath.'
      ],
      keyAction: 'Call 999 straight away and help them sit comfortably on the floor leaning against a wall or chair.',
      everydaySteps: [
        'Call 999 immediately on speakerphone and tell the call handler you suspect a heart attack.',
        'Help them sit down comfortably on the floor leaning against a wall or sturdy chair (with knees bent and cushions if handy) to ease strain on the heart.',
        'Keep them calm, reassure them gently, and avoid letting them walk around.',
        'Watch their breathing closely; if they become unresponsive and stop breathing normally, start chest compressions and use an automated external defibrillator (AED) if available.'
      ]
    },
    barrierPrompt: 'At home with a relative suddenly in chest pain, what might make you hesitate?',
    barrierOptions: [
      'Hoping it will pass or not wanting to waste 999’s time',
      'Panicking or freezing because it’s someone close to you',
      'Unsure whether to let them walk around, lie down, or stay sitting still',
      'Fear of doing something wrong or making it worse',
      'Nothing would stop me stepping in'
    ],
    approvedSourceTitle: 'British Red Cross Everyday First Aid — Heart attack',
    sourceSection: 'Recognising a heart attack and immediate first aid steps',
    sourceDate: 'Official British Red Cross guidance',
    sourceRegisterId: 'src_first_aid_apps',
    reviewStatus: 'Approved',
    linkedResourceIds: ['res_efa_videos', 'res_first_aid_apps'],
    practiceVideo: {
      title: 'Practise: helping someone having a heart attack',
      description:
        'Watch our video to see how to spot heart attack signs and help someone sit safely while calling 999.',
      url: 'https://www.youtube.com/watch?v=vYWFVebej5A&list=PLZqB1U2YzcaYKjcxHFWQ4yIwxRa-FvzEV'
    }
  }
];

/**
 * Governance backlog items for topics requested in the project scope where
 * step-by-step clinical guidance was not included in the supplied sources.
 * Excluded from active assessment until approved British Red Cross guidance is added.
 */
export const GOVERNANCE_PLACEHOLDERS: GovernancePlaceholderItem[] = [
  {
    id: 'gov_seizures',
    skillDisplayLabel: 'Seizures',
    scenarioStatusNote: 'British Red Cross guidance required.',
    requiredActionNote: 'British Red Cross guidance required.',
    reviewStatus: 'Awaiting clinical review',
    sourceRegisterNote: 'Not detailed in the six supplied British Red Cross documents.'
  },
  {
    id: 'gov_allergic_reactions',
    skillDisplayLabel: 'Severe allergic reactions',
    scenarioStatusNote: 'British Red Cross guidance required.',
    requiredActionNote: 'British Red Cross guidance required.',
    reviewStatus: 'Draft',
    sourceRegisterNote: 'Mentioned briefly as a reflection quote only (Everyday First Aid approach, p. 23); clinical steps not supplied.'
  }
];

/**
 * Personalised learning next steps signposted exclusively to the two official British Red Cross resources requested.
 */
export const BYSTANDER_EFFECT_VIDEO = {
  sourceLabel: 'Official British Red Cross video',
  title: 'British Red Cross: Understanding the bystander effect',
  description:
    'Watch this short British Red Cross video to see why people hesitate in crowds and how one person stepping forward encourages others to help.',
  url: 'https://youtu.be/rSV3JStfWgc?si=EzE2iXqVOdWjiJpJ',
  actionLabel: 'Watch video'
} as const;

export const LEARNING_RESOURCES: LinkedLearningResource[] = [
  {
    id: 'res_efa_videos',
    title: 'Learn everyday first aid skills with our videos',
    description:
      'Watch official British Red Cross Everyday First Aid videos covering unresponsive adults and using an automated external defibrillator (AED), choking, and heart attack response.',
    url: 'https://www.youtube.com/playlist?list=PLZqB1U2YzcaYKjcxHFWQ4yIwxRa-FvzEV',
    actionLabel: 'Watch video playlist',
    tag: 'Video playlist',
    skillTopics: [
      'unresponsive_not_breathing',
      'choking',
      'heart_attack',
      'bystander_effect'
    ],
    relatedBarriers: [
      'Not knowing what to do or where to start',
      'Fear of doing something wrong or making it worse',
      'Worrying about doing chest compressions wrong or hurting them with a defibrillator',
      'Unsure whether to let them walk around, lie down, or stay sitting still'
    ],
    sourceRegisterId: 'src_efa_videos'
  },
  {
    id: 'res_first_aid_apps',
    title: 'Download free British Red Cross first aid apps',
    description:
      'Keep simple first aid steps, everyday guidance and confidence-building checklists close to hand on your phone whenever you need them.',
    url: 'https://www.redcross.org.uk/first-aid/first-aid-apps',
    actionLabel: 'Get free first aid apps',
    tag: 'First aid apps',
    skillTopics: [
      'unresponsive_not_breathing',
      'choking',
      'heart_attack',
      'bystander_effect'
    ],
    relatedBarriers: [
      'Assuming someone else or someone more qualified will help',
      'Assuming shopping centre staff or someone more qualified will help',
      'Assuming a workplace first aider or manager will take over',
      'Worrying about standing out in front of others',
      'Worrying about embarrassing myself or overreacting in front of colleagues',
      'Concern about safety or being sued',
      'Feeling squeamish at the sight of blood',
      'Being in a hurry or worried the person might just be on substances',
      'Hoping it will pass or not wanting to waste 999’s time',
      'Panicking or freezing because it’s someone close to you'
    ],
    sourceRegisterId: 'src_first_aid_apps'
  }
];

export const APPROVED_SCENARIOS = SCENARIO_QUESTIONS.filter(
  item => item.reviewStatus === 'Approved'
);

export function getScenariosByPart(part: AssessmentPart): ScenarioQuestionItem[] {
  return APPROVED_SCENARIOS.filter(item => item.part === part);
}

export function getAnsweredCount(responses: ResponsesMap): number {
  return APPROVED_SCENARIOS.filter(s => {
    const r = responses[s.id];
    return Boolean(r?.recognitionOptionId && r?.responseOptionId);
  }).length;
}

export function buildCheckerReport(
  profile: UserProfile,
  responses: ResponsesMap,
  endConfidence: ConfidenceRating | null
): CheckerReport {
  const skillResults: SkillKnowledgeResult[] = APPROVED_SCENARIOS.map(scenario => {
    const r = responses[scenario.id] || {};
    const recognitionAligned = r.recognitionOptionId === scenario.correctRecognitionOptionId;
    const responseAligned = r.responseOptionId === scenario.correctResponseOptionId;
    const answeredBoth = Boolean(r.recognitionOptionId && r.responseOptionId);

    const correctRec =
      scenario.recognitionOptions.find(
        o => o.id === scenario.correctRecognitionOptionId
      )?.label || '';
    const correctAct =
      scenario.summaryBreakdown?.keyAction ||
      scenario.responseOptions.find(
        o => o.id === scenario.correctResponseOptionId
      )?.label ||
      '';

    return {
      scenarioId: scenario.id,
      skillId: scenario.skillId,
      skillLabel: scenario.skillDisplayLabel,
      settingLabel: scenario.settingLabel,
      recognitionAligned,
      responseAligned,
      answeredBoth,
      confidence: r.confidence,
      selectedBarriers: r.selectedBarriers,
      feedbackSummary: scenario.feedbackSummary,
      keySignsSummary: correctRec,
      keyActionSummary: correctAct,
      whenToCall999: scenario.whenToCall999,
      everydayItemsTip: scenario.everydayItemsTip,
      practiceVideo: scenario.practiceVideo,
      approvedSourceTitle: scenario.approvedSourceTitle,
      sourceSection: scenario.sourceSection
    };
  });

  const completedScenarios = skillResults.filter(s => s.answeredBoth).length;
  const recognitionAlignedCount = skillResults.filter(s => s.recognitionAligned).length;
  const responseAlignedCount = skillResults.filter(s => s.responseAligned).length;
  const alignedCount = recognitionAlignedCount + responseAlignedCount;
  const totalKnowledgeChecks = APPROVED_SCENARIOS.length * 2;

  const strengths = skillResults.filter(s => s.answeredBoth && s.recognitionAligned && s.responseAligned);
  const learningAreas = skillResults.filter(s => !s.answeredBoth || !s.recognitionAligned || !s.responseAligned);

  // Separate confidence tracking (never combined into knowledge score)
  const confidenceRatings = skillResults
    .map(s => s.confidence)
    .filter((c): c is ConfidenceRating => typeof c === 'number');

  const averageScenarioConfidence =
    confidenceRatings.length > 0
      ? Math.round((confidenceRatings.reduce((acc, v) => acc + v, 0) / confidenceRatings.length) * 10) / 10
      : null;

  const lowConfidenceSkills = skillResults.filter(
    s => typeof s.confidence === 'number' && s.confidence <= 2
  );
  const highConfidenceSkills = skillResults.filter(
    s => typeof s.confidence === 'number' && s.confidence >= 4
  );

  // Aggregate barriers from initial profile + scenario reflections (excluding non-barrier / N/A options)
  const barrierCounts: Record<string, number> = {};
  const addBarrier = (label?: string) => {
    if (!label) return;
    const lower = label.toLowerCase();
    if (
      lower.includes('nothing would stop me') ||
      lower.includes('no major concerns') ||
      lower.startsWith('n/a')
    ) {
      return;
    }
    barrierCounts[label] = (barrierCounts[label] || 0) + 1;
  };

  (profile.initialConcerns || []).forEach(addBarrier);
  APPROVED_SCENARIOS.forEach(s => {
    (responses[s.id]?.selectedBarriers || []).forEach(addBarrier);
  });

  const identifiedBarriers = Object.entries(barrierCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([barrier, count]) => ({
      barrier,
      count,
      guidance: BARRIER_SOLUTIONS[barrier] || {
        barrierLabel: barrier,
        brcGuidanceSolution:
          'Remember that calling 999 is always helping, and first aid can be simple practical steps using everyday items.',
        sourceCitation: 'British Red Cross Choosing to help (p. 2)'
      }
    }));

  const bystanderInfluenceResponse = APPROVED_SCENARIOS.map(
    s => responses[s.id]?.bystanderReflection
  ).find((val): val is string => Boolean(val));

  // Prioritise relevant approved British Red Cross resources based on gaps, low confidence, and barriers
  const gapSkillIds = new Set(learningAreas.map(l => l.skillId));
  const lowConfSkillIds = new Set(lowConfidenceSkills.map(l => l.skillId));
  const barrierSet = new Set(identifiedBarriers.map(b => b.barrier));

  const recommendedResources = [...LEARNING_RESOURCES].sort((a, b) => {
    const scoreResource = (res: LinkedLearningResource) => {
      let weight = 0;
      res.skillTopics.forEach(t => {
        if (gapSkillIds.has(t)) weight += 2;
        if (lowConfSkillIds.has(t)) weight += 2;
      });
      (res.relatedBarriers || []).forEach(rb => {
        if (barrierSet.has(rb)) weight += 3;
      });
      return weight;
    };
    return scoreResource(b) - scoreResource(a);
  });

  return {
    totalScenarios: APPROVED_SCENARIOS.length,
    completedScenarios,
    alignedCount,
    totalKnowledgeChecks,
    recognitionAlignedCount,
    responseAlignedCount,
    skillResults,
    strengths,
    learningAreas,
    confidence: {
      initialConfidence: profile.initialConfidence,
      averageScenarioConfidence,
      endConfidence,
      answeredConfidenceCount: confidenceRatings.length,
      lowConfidenceSkills,
      highConfidenceSkills
    },
    barriers: {
      identifiedBarriers,
      bystanderInfluenceResponse,
      bystanderKeyTakeaway:
        'Knowing about the bystander effect makes people more likely to step forward — and even one person pausing to help or calling 999 can break the crowd hesitation.'
    },
    recommendedResources,
    calculationExplanation:
      'This isn’t a test and there’s no pass or fail. It shows which warning signs and first steps you already spotted across the three everyday situations, separately from how confident you felt.'
  };
}

export const ONWARD_SHARE_URL = 'https://www.redcross.org.uk/first-aid/first-aid-apps';
