import { BadgeSpec, BlockType, CharacterId, CodiAccessory, ConditionKind, LanguageCode, LearningConcept } from '../types/game';

export const BLOCK_META: Record<
  BlockType,
  {
    label: { en: string; hi: string };
    shortLabel: { en: string; hi: string };
    colorBg: string;
    colorBorder: string;
    colorText: string;
    python: string;
    java: string;
  }
> = {
  move_forward: {
    label: { en: 'Move Forward', hi: 'आगे बढ़ो' },
    shortLabel: { en: 'Forward', hi: 'आगे' },
    colorBg: '#0EA5E9',
    colorBorder: '#0284C7',
    colorText: '#FFFFFF',
    python: 'move_forward()',
    java: 'codi.moveForward();',
  },
  move_backward: {
    label: { en: 'Move Back', hi: 'पीछे जाओ' },
    shortLabel: { en: 'Back', hi: 'पीछे' },
    colorBg: '#6366F1',
    colorBorder: '#4F46E5',
    colorText: '#FFFFFF',
    python: 'move_backward()',
    java: 'codi.moveBackward();',
  },
  turn_left: {
    label: { en: 'Turn Left', hi: 'बाएँ मुड़ो' },
    shortLabel: { en: 'Left', hi: 'बाएँ' },
    colorBg: '#F59E0B',
    colorBorder: '#D97706',
    colorText: '#FFFFFF',
    python: 'turn_left()',
    java: 'codi.turnLeft();',
  },
  turn_right: {
    label: { en: 'Turn Right', hi: 'दाएँ मुड़ो' },
    shortLabel: { en: 'Right', hi: 'दाएँ' },
    colorBg: '#F97316',
    colorBorder: '#EA580C',
    colorText: '#FFFFFF',
    python: 'turn_right()',
    java: 'codi.turnRight();',
  },
  jump: {
    label: { en: 'Jump', hi: 'कूदो' },
    shortLabel: { en: 'Jump', hi: 'कूदो' },
    colorBg: '#10B981',
    colorBorder: '#059669',
    colorText: '#FFFFFF',
    python: 'jump()',
    java: 'codi.jump();',
  },
  collect: {
    label: { en: 'Collect', hi: 'उठाओ' },
    shortLabel: { en: 'Collect', hi: 'उठाओ' },
    colorBg: '#EAB308',
    colorBorder: '#CA8A04',
    colorText: '#1E293B',
    python: 'stars = collect(stars)',
    java: 'stars = codi.collect(stars);',
  },
  repeat: {
    label: { en: 'Repeat', hi: 'दोहराओ' },
    shortLabel: { en: 'Repeat', hi: 'दोहराओ' },
    colorBg: '#8B5CF6',
    colorBorder: '#7C3AED',
    colorText: '#FFFFFF',
    python: 'for i in range(n):',
    java: 'for (int i = 0; i < n; i++) {',
  },
  if_cond: {
    label: { en: 'If', hi: 'अगर' },
    shortLabel: { en: 'If', hi: 'अगर' },
    colorBg: '#14B8A6',
    colorBorder: '#0D9488',
    colorText: '#FFFFFF',
    python: 'if check():',
    java: 'if (codi.check()) {',
  },
  else_branch: {
    label: { en: 'Else', hi: 'वरना' },
    shortLabel: { en: 'Else', hi: 'वरना' },
    colorBg: '#F43F5E',
    colorBorder: '#E11D48',
    colorText: '#FFFFFF',
    python: 'else:',
    java: '} else {',
  },
  play_sound: {
    label: { en: 'Play Music', hi: 'संगीत बजाओ' },
    shortLabel: { en: 'Music', hi: 'संगीत' },
    colorBg: '#EC4899',
    colorBorder: '#DB2777',
    colorText: '#FFFFFF',
    python: 'play_sound()',
    java: 'codi.playSound();',
  },
  dance: {
    label: { en: 'Dance', hi: 'नाचो' },
    shortLabel: { en: 'Dance', hi: 'नाचो' },
    colorBg: '#D946EF',
    colorBorder: '#C026D3',
    colorText: '#FFFFFF',
    python: 'dance()',
    java: 'codi.dance();',
  },
  magic_move: {
    label: { en: 'Magic Move', hi: 'जादुई चाल' },
    shortLabel: { en: 'Magic', hi: 'जादू' },
    colorBg: '#7C3AED',
    colorBorder: '#5B21B6',
    colorText: '#FFFFFF',
    python: 'magic_move()',
    java: 'codi.magicMove();',
  },
};

export const CONDITION_LABELS: Record<ConditionKind, { en: string; hi: string; py: string; java: string }> = {
  star_ahead: {
    en: 'Star Ahead',
    hi: 'आगे तारा',
    py: 'see_star()',
    java: 'codi.seeStar()',
  },
  wall_ahead: {
    en: 'Blocked',
    hi: 'रास्ता बंद',
    py: 'path_blocked()',
    java: 'codi.isBlocked()',
  },
  green_tile: {
    en: 'Green Tile',
    hi: 'हरा पत्थर',
    py: 'on_green()',
    java: 'codi.onGreenTile()',
  },
  gem_ahead: {
    en: 'Gem Ahead',
    hi: 'आगे रत्न',
    py: 'see_gem()',
    java: 'codi.seeGem()',
  },
};

export const CHARACTER_META: Record<
  CharacterId,
  {
    name: string;
    role: { en: string; hi: string };
    color: string;
    greeting: { en: string; hi: string };
  }
> = {
  codi: {
    name: 'Codi',
    role: { en: 'Friendly Robot Hero', hi: 'प्यारा रोबोट दोस्त' },
    color: '#0EA5E9',
    greeting: {
      en: 'Hi friend! Tap blocks and press Play to help me!',
      hi: 'नमस्ते दोस्त! ब्लॉक चुनें और प्ले दबाएं!',
    },
  },
  pyra: {
    name: 'Pyra',
    role: { en: 'Python Dragon', hi: 'पायथन ड्रैगन' },
    color: '#10B981',
    greeting: {
      en: 'Hello! I am Pyra! Let us play with Python blocks!',
      hi: 'नमस्ते! मैं पायरा हूँ! चलो पायथन ब्लॉक से खेलें!',
    },
  },
  javo: {
    name: 'Javo',
    role: { en: 'Java Robot Knight', hi: 'जावा रोबोट शूरवीर' },
    color: '#6366F1',
    greeting: {
      en: 'Greetings hero! I am Javo! Every robot can learn cool actions!',
      hi: 'शाबाश दोस्त! मैं जावो हूँ! हर रोबोट नई चालें सीख सकता है!',
    },
  },
  loopi: {
    name: 'Loopi',
    role: { en: 'Loop Sprite', hi: 'दोहराने वाला दोस्त' },
    color: '#F43F5E',
    greeting: {
      en: 'Wheee! I am Loopi! Let us repeat fun moves together!',
      hi: 'वाह! मैं लूपी हूँ! चलो मजेदार चालें दोहराएं!',
    },
  },
  logic: {
    name: 'Logic',
    role: { en: 'Wise Owl', hi: 'बुद्धिमान उल्लू' },
    color: '#D97706',
    greeting: {
      en: 'Hoo-hoo! Look carefully and pick the clever path!',
      hi: 'हू-हू! ध्यान से देखो और सही रास्ता चुनो!',
    },
  },
};

export const CONCEPT_LABELS: Record<LearningConcept, { en: string; hi: string; track: 'core' | 'python' | 'java' }> = {
  colors_patterns: { en: 'Colors & Patterns', hi: 'रंग और पैटर्न', track: 'core' },
  sequencing: { en: 'Step-by-Step Sequencing', hi: 'क्रम से सोचना', track: 'core' },
  loops: { en: 'Repetition & Loops', hi: 'दोहराव और लूप', track: 'core' },
  conditionals: { en: 'If / Else Decisions', hi: 'अगर / वरना निर्णय', track: 'core' },
  python_commands: { en: 'Python Commands', hi: 'पायथन कमांड', track: 'python' },
  python_variables: { en: 'Python Variables (Counting)', hi: 'पायथन वेरिएबल', track: 'python' },
  python_functions: { en: 'Python Reusable Functions', hi: 'पायथन फंक्शन', track: 'python' },
  java_objects: { en: 'Java Objects & Characters', hi: 'जावा ऑब्जेक्ट', track: 'java' },
  java_classes: { en: 'Java Classes (Blueprints)', hi: 'जावा क्लास ब्लूप्रिंट', track: 'java' },
  java_methods: { en: 'Java Methods (Actions)', hi: 'जावा मेथड', track: 'java' },
  debugging: { en: 'Debugging & Fixing Code', hi: 'गलती सुधारना', track: 'core' },
  creative_logic: { en: 'Multi-Step Problem Solving', hi: 'रचनात्मक तर्क', track: 'core' },
};

export const BADGES: BadgeSpec[] = [
  {
    id: 'first_star',
    title: { en: 'Little Coding Hero', hi: 'नन्हा कोडिंग हीरो' },
    description: { en: 'Completed your very first mission!', hi: 'पहला मिशन पूरा किया!' },
    color: '#F59E0B',
    icon: 'star',
  },
  {
    id: 'forest_friend',
    title: { en: 'Forest Explorer', hi: 'जंगल खोजकर्ता' },
    description: { en: 'Earned 10 stars in Color Forest', hi: 'कलर फॉरेस्ट में 10 तारे जीते' },
    color: '#10B981',
    icon: 'forest',
  },
  {
    id: 'island_captain',
    title: { en: 'Sequence Captain', hi: 'क्रम कप्तान' },
    description: { en: 'Earned 10 stars on Sequence Island', hi: 'सीक्वेंस आइलैंड में 10 तारे जीते' },
    color: '#0EA5E9',
    icon: 'island',
  },
  {
    id: 'loop_wizard',
    title: { en: 'Loop Wizard', hi: 'लूप जादूगर' },
    description: { en: 'Used Repeat blocks on Loop Mountain', hi: 'लूप माउंटेन पर दोहराव सीखा' },
    color: '#8B5CF6',
    icon: 'loop',
  },
  {
    id: 'desert_finder',
    title: { en: 'Clever Path Finder', hi: 'चतुर मार्गदर्शक' },
    description: { en: 'Solved If/Else puzzles in Decision Desert', hi: 'अगर/वरना पहेलियाँ सुलझाईं' },
    color: '#D97706',
    icon: 'compass',
  },
  {
    id: 'python_pal',
    title: { en: 'Pyra’s Python Pal', hi: 'पायरा का दोस्त' },
    description: { en: 'Completed 3 adventures in Python City', hi: 'पायथन सिटी के 3 मिशन पूरे किए' },
    color: '#059669',
    icon: 'python',
  },
  {
    id: 'java_knight',
    title: { en: 'Java Castle Knight', hi: 'जावा कैसल शूरवीर' },
    description: { en: 'Completed 3 adventures in Java Castle', hi: 'जावा कैसल के 3 मिशन पूरे किए' },
    color: '#4F46E5',
    icon: 'java',
  },
  {
    id: 'bug_fixer',
    title: { en: 'Super Bug Fixer', hi: 'सुपर बग फिक्सर' },
    description: { en: 'Fixed a mixed-up code puzzle!', hi: 'गलत कोड को सही किया!' },
    color: '#EC4899',
    icon: 'bug',
  },
  {
    id: 'dance_star',
    title: { en: 'Happy Dancer', hi: 'खुश डांसर' },
    description: { en: 'Made Codi play music and dance!', hi: 'कोडी के साथ संगीत और डांस किया!' },
    color: '#D946EF',
    icon: 'music',
  },
  {
    id: 'galaxy_hero',
    title: { en: 'Galaxy Champion', hi: 'गैलेक्सी चैंपियन' },
    description: { en: 'Conquered challenges in Coding Galaxy', hi: 'कोडिंग गैलेक्सी की चुनौतियाँ जीतीं' },
    color: '#7C3AED',
    icon: 'galaxy',
  },
];

export const ACCESSORIES: {
  id: CodiAccessory;
  name: { en: string; hi: string };
  starsRequired: number;
  swatch: string;
}[] = [
  { id: 'none', name: { en: 'Classic Codi', hi: 'क्लासिक कोडी' }, starsRequired: 0, swatch: '#38BDF8' },
  { id: 'party_bow', name: { en: 'Sunny Bow', hi: 'धूप धनुष' }, starsRequired: 3, swatch: '#F43F5E' },
  { id: 'wizard_hat', name: { en: 'Star Wizard Hat', hi: 'जादुई टोपी' }, starsRequired: 6, swatch: '#8B5CF6' },
  { id: 'knight_plume', name: { en: 'Javo Knight Plume', hi: 'शूरवीर मुकुट' }, starsRequired: 12, swatch: '#4F46E5' },
  { id: 'space_helmet', name: { en: 'Galaxy Bubble', hi: 'अंतरिक्ष हेलमेट' }, starsRequired: 20, swatch: '#06B6D4' },
  { id: 'crown', name: { en: 'Coding Hero Crown', hi: 'हीरो ताज' }, starsRequired: 30, swatch: '#F59E0B' },
];

export const UI_TEXT: Record<LanguageCode, Record<string, string>> = {
  en: {
    tagline: 'Play, Explore, Think, and Become a Little Coding Hero!',
    playAdventure: 'Play Adventure',
    parentCorner: 'Parents',
    adventureMap: 'Adventure Map',
    worlds: '7 Magical Worlds',
    pythonTrack: 'Python City',
    javaTrack: 'Java Castle',
    wardrobe: 'Codi Hats',
    badges: 'Badges',
    play: 'PLAY',
    stop: 'STOP',
    clear: 'Clear',
    hint: 'Hint',
    tryAgain: 'Try Again',
    nextMission: 'Next Mission',
    replay: 'Play Again',
    missionComplete: 'Great Job!',
    almostThere: 'Almost there! Let us tweak the blocks and try again!',
    praise1: 'Great job! You helped Codi!',
    praise2: 'Wonderful! You solved the puzzle!',
    praise3: 'Yay! You are a Little Coding Hero!',
    praise4: 'Super thinking! Look at those shining stars!',
    dropBlocksHere: 'Tap or drag colorful blocks here, then press PLAY!',
    codePeek: 'Code View',
    hideDock: 'Hide Blocks',
    showDock: 'Show Blocks',
    stars: 'Stars',
    mission: 'Mission',
    world: 'World',
    speak: 'Listen',
    resetCamera: 'Reset View',
    debugBanner: 'Oops! Some blocks are mixed up. Fix them and press PLAY!',
    blueprintTitle: 'Java Blueprint: Choose Your Robot!',
    spawnRobot: 'Create Robot',
    bedtimeTitle: 'Time for a Little Break!',
    bedtimeBody: 'You did amazing coding today! Ask a parent to add more playtime or rest your eyes.',
    askParent: 'Parent Controls',
    controlHint: 'Tap or Drag Blocks · Press PLAY · Drag Sky to Look Around',
  },
  hi: {
    tagline: 'खेलो, खोजो, सोचो और बनो नन्हे कोडिंग हीरो!',
    playAdventure: 'खेल शुरू करें',
    parentCorner: 'माता-पिता',
    adventureMap: 'साहसिक नक्शा',
    worlds: '7 जादुई दुनिया',
    pythonTrack: 'पायथन सिटी',
    javaTrack: 'जावा कैसल',
    wardrobe: 'कोडी टोपी',
    badges: 'बैज',
    play: 'चलाओ',
    stop: 'रुको',
    clear: 'साफ़ करें',
    hint: 'मदद',
    tryAgain: 'फिर से कोशिश',
    nextMission: 'अगला मिशन',
    replay: 'फिर खेलें',
    missionComplete: 'शाबाश!',
    almostThere: 'बहुत करीब! चलो ब्लॉक बदलकर फिर से कोशिश करें!',
    praise1: 'बहुत बढ़िया! आपने कोडी की मदद की!',
    praise2: 'शाबाश! आपने पहेली सुलझा ली!',
    praise3: 'वाह! आप एक नन्हे कोडिंग हीरो हैं!',
    praise4: 'कमाल का दिमाग! चमकते तारे देखो!',
    dropBlocksHere: 'यहाँ रंगीन ब्लॉक चुनें या खींचें, फिर चलाओ दबाएं!',
    codePeek: 'कोड देखें',
    hideDock: 'ब्लॉक छुपाएँ',
    showDock: 'ब्लॉक दिखाएँ',
    stars: 'तारे',
    mission: 'मिशन',
    world: 'दुनिया',
    speak: 'सुनें',
    resetCamera: 'कैमरा रीसेट',
    debugBanner: 'अरे! कुछ ब्लॉक गलत लगे हैं। उन्हें ठीक करें और चलाओ दबाएं!',
    blueprintTitle: 'जावा ब्लूप्रिंट: अपना रोबोट चुनें!',
    spawnRobot: 'रोबोट बनाएं',
    bedtimeTitle: 'थोड़ा आराम करने का समय!',
    bedtimeBody: 'आपने आज कमाल की कोडिंग की! थोड़ा आराम करें या माता-पिता से पूछें।',
    askParent: 'माता-पिता सेटिंग्स',
    controlHint: 'ब्लॉक चुनें या खींचें · चलाओ दबाएं · दुनिया घुमाने के लिए खींचें',
  },
};
