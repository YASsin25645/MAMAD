import type {
  AIModelOption,
  AIToolSpec,
  ConnectedAppItem,
  PersonaPreset,
} from '../types';

export const AI_MODELS: AIModelOption[] = [
  {
    id: 'gemini-helium',
    provider: 'gemini',
    label: 'Gemini Helium',
    shortLabel: 'Gemini Helium',
    providerLabel: 'Google Gemini',
    description: 'نموذج متوازن وسريع للمحادثة العربية والبرمجة والتحليل.',
    supportsThinking: true,
    externalUrl: 'https://gemini.google.com/app',
    envVar: 'GEMINI_API_KEY',
  },
  {
    id: 'gemini-3.5-flash-lite',
    provider: 'gemini',
    label: 'Gemini Flash Lite',
    shortLabel: 'Gemini Lite',
    providerLabel: 'Google Gemini',
    description: 'استجابة فورية خفيفة للأسئلة اليومية والتلخيص السريع.',
    supportsThinking: false,
    externalUrl: 'https://gemini.google.com/app',
    envVar: 'GEMINI_API_KEY',
  },
  {
    id: 'gpt-4o-mini',
    provider: 'openai',
    label: 'ChatGPT (GPT-4o mini)',
    shortLabel: 'GPT-4o mini',
    providerLabel: 'OpenAI ChatGPT',
    description: 'محادثة سريعة ومفيدة عبر ربط OpenAI على الخادم.',
    supportsThinking: false,
    externalUrl: 'https://chatgpt.com/',
    envVar: 'OPENAI_API_KEY',
  },
  {
    id: 'gpt-4o',
    provider: 'openai',
    label: 'ChatGPT (GPT-4o)',
    shortLabel: 'GPT-4o',
    providerLabel: 'OpenAI ChatGPT',
    description: 'نموذج OpenAI المتقدم للمهام المعقدة والتحليل العميق.',
    supportsThinking: false,
    externalUrl: 'https://chatgpt.com/',
    envVar: 'OPENAI_API_KEY',
  },
  {
    id: 'claude-3-5-sonnet-latest',
    provider: 'anthropic',
    label: 'Claude 3.5 Sonnet',
    shortLabel: 'Claude Sonnet',
    providerLabel: 'Anthropic Claude',
    description: 'متميز في الكتابة الأدبية ومراجعة الأكواد البرمجية.',
    supportsThinking: false,
    externalUrl: 'https://claude.ai/new',
    envVar: 'ANTHROPIC_API_KEY',
  },
  {
    id: 'deepseek-chat',
    provider: 'deepseek',
    label: 'DeepSeek Chat',
    shortLabel: 'DeepSeek',
    providerLabel: 'DeepSeek',
    description: 'خيار قوي للرياضيات والبرمجة والتفكير المنطقي.',
    supportsThinking: false,
    externalUrl: 'https://chat.deepseek.com/',
    envVar: 'DEEPSEEK_API_KEY',
  },
  {
    id: 'llama-3.3-70b-versatile',
    provider: 'groq',
    label: 'Llama 3.3 70B (Groq)',
    shortLabel: 'Llama 3.3',
    providerLabel: 'Groq',
    description: 'سرعة توليد عالية عبر خوادم Groq السحابية.',
    supportsThinking: false,
    externalUrl: 'https://console.groq.com/',
    envVar: 'GROQ_API_KEY',
  },
  {
    id: 'google/gemini-2.5-flash',
    provider: 'openrouter',
    label: 'OpenRouter Multi-Model',
    shortLabel: 'OpenRouter',
    providerLabel: 'OpenRouter',
    description: 'بوابة موحدة للوصول إلى عشرات النماذج بمفتاح خادم واحد.',
    supportsThinking: false,
    externalUrl: 'https://openrouter.ai/',
    envVar: 'OPENROUTER_API_KEY',
  },
];

export const PERSONA_PRESETS: PersonaPreset[] = [
  {
    id: 'general',
    label: 'مساعد عام',
    description: 'إجابات واضحة ومتوازنة بالعربية',
    systemInstruction:
      'أنت مساعد ذكي متعدد المهارات تتحدث اللغة العربية بطلاقة ووضوح. قدّم إجابات منظمة ومباشرة وعملية دون إطالة غير ضرورية.',
  },
  {
    id: 'developer',
    label: 'مطور برمجيات',
    description: 'كتابة وشرح ومراجعة الأكواد',
    systemInstruction:
      'أنت مهندس برمجيات خبير. اشرح الحلول البرمجية بدقة باللغة العربية، واكتب أكواداً نظيفة وقابلة للتشغيل مع تنبيه مختصر للأخطاء المحتملة.',
  },
  {
    id: 'writer',
    label: 'كاتب محتوى',
    description: 'صياغة احترافية ومقالات ومنشورات',
    systemInstruction:
      'أنت محرر وكاتب محتوى عربي محترف. اصغِ للنبرة المطلوبة واكتب نصوصاً طبيعية سلسة خالية من الحشو والتكرار.',
  },
  {
    id: 'translator',
    label: 'مترجم دقيق',
    description: 'ترجمة تحافظ على المعنى والسياق',
    systemInstruction:
      'أنت مترجم محترف بين العربية والإنجليزية والفرنسية. انقل المعنى والأسلوب بدقة وطبيعية مع الحفاظ على المصطلحات التقنية الصحيحة.',
  },
  {
    id: 'tutor',
    label: 'معلم مبسّط',
    description: 'تبسيط المفاهيم بأمثلة عملية',
    systemInstruction:
      'أنت معلم صبور ومبدع. اشرح المفاهيم المعقدة خطوة بخطوة مع أمثلة واقعية بسيطة وسؤال تطبيقي سريع في النهاية إن كان مفيداً.',
  },
];

export const QUICK_STARTERS = [
  {
    title: 'خطة تعلّم عملية',
    prompt: 'ضع لي خطة عملية لمدة 14 يوماً لتعلّم تطوير تطبيقات أندرويد باستخدام React وCapacitor مع تمرين يومي مختصر.',
  },
  {
    title: 'مقارنة تقنية سريعة',
    prompt: 'ما الفرق العملي بين تطبيق الويب التقدمي PWA وتطبيق أندرويد بصيغة APK؟ ومتى أختار كلاً منهما؟',
  },
  {
    title: 'صياغة بريد رسمي',
    prompt: 'اكتب بريداً إلكترونياً احترافياً باللغة العربية لطلب التعاون مع فريق تقني لإطلاق تطبيق هواتف ذكية جديد.',
  },
  {
    title: 'مساعدة برمجية',
    prompt: 'اشرح كيف أستخدم GitHub Actions لبناء ملف APK تلقائياً عند كل تحديث في المستودع.',
  },
];

export const AI_TOOLS: AIToolSpec[] = [
  {
    id: 'summarize',
    title: 'تلخيص النصوص',
    description: 'حوّل المقالات والملاحظات الطويلة إلى نقاط مركّزة وواضحة.',
    inputLabel: 'النص المراد تلخيصه',
    placeholder: 'الصق النص أو المقال هنا...',
    systemInstruction:
      'أنت خبير في تلخيص النصوص العربية والإنجليزية. لخّص المحتوى بأمانة ودقة دون إضافة معلومات خارج النص.',
    options: [
      { id: 'bullets', label: 'نقاط مركّزة', promptSuffix: 'لخّص النص التالي في 5 نقاط مركّزة وسهلة القراءة.' },
      { id: 'brief', label: 'فقرة مختصرة', promptSuffix: 'لخّص النص التالي في فقرة واحدة لا تتجاوز 4 جمل.' },
      { id: 'actions', label: 'خطوات عملية', promptSuffix: 'استخرج أهم المهام والخطوات العملية من النص التالي.' },
    ],
    buildPrompt: (input, optionId) => {
      const mode =
        optionId === 'brief'
          ? 'لخّص النص التالي في فقرة واحدة مركّزة لا تتجاوز 4 جمل.'
          : optionId === 'actions'
          ? 'استخرج أهم الأفكار والخطوات العملية القابلة للتنفيذ من النص التالي.'
          : 'لخّص النص التالي في 5 نقاط رئيسية واضحة ومختصرة.';
      return `${mode}\n\nالنص:\n${input}`;
    },
    sampleInput:
      'يعتمد تحويل تطبيقات الويب الحديثة إلى تطبيقات هواتف أندرويد على أدوات مثل Capacitor التي تغلف ملفات HTML وCSS وJavaScript داخل حاوية أصلية، مع إتاحة الوصول إلى خصائص الهاتف. ومن خلال GitHub Actions يمكن أتمتة عملية البناء على خوادم سحابية لإنتاج ملف APK جاهز للتثبيت دون الحاجة لحاسوب قوي أو إعداد بيئة Android Studio محلياً.',
  },
  {
    id: 'translate',
    title: 'الترجمة الاحترافية',
    description: 'ترجمة دقيقة تحافظ على السياق والنبرة الطبيعية.',
    inputLabel: 'النص المراد ترجمته',
    placeholder: 'اكتب أو الصق النص هنا...',
    systemInstruction:
      'أنت مترجم محترف. قدّم الترجمة مباشرة بصياغة سليمة وطبيعية، وأضف ملاحظة قصيرة فقط عند وجود مصطلح مهم.',
    options: [
      { id: 'ar-en', label: 'عربي → إنجليزي', promptSuffix: 'ترجم إلى الإنجليزية بأسلوب احترافي طبيعي.' },
      { id: 'en-ar', label: 'إنجليزي → عربي', promptSuffix: 'ترجم إلى العربية الفصحى السلسة.' },
      { id: 'ar-fr', label: 'عربي → فرنسي', promptSuffix: 'ترجم إلى الفرنسية بأسلوب واضح واحترافي.' },
    ],
    buildPrompt: (input, optionId) => {
      const dir =
        optionId === 'en-ar'
          ? 'ترجم النص التالي إلى العربية الفصحى الطبيعية والواضحة:'
          : optionId === 'ar-fr'
          ? 'ترجم النص التالي إلى اللغة الفرنسية بأسلوب مهني سلس:'
          : 'ترجم النص التالي إلى اللغة الإنجليزية بأسلوب مهني طبيعي:';
      return `${dir}\n\n${input}`;
    },
    sampleInput: 'نعمل على تطبيق عربي واحد يجمع أدوات الذكاء الاصطناعي ويسهّل تثبيته على الهواتف الذكية.',
  },
  {
    id: 'code',
    title: 'مساعد البرمجة',
    description: 'كتابة الدوال، شرح الأخطاء، أو مراجعة الكود وتحسينه.',
    inputLabel: 'الكود أو وصف المهمة البرمجية',
    placeholder: 'الصق الكود أو صف ما تريد بناءه...',
    systemInstruction:
      'أنت مهندس برمجيات خبير. اكتب حلولاً نظيفة وآمنة مع شرح موجز وواضح باللغة العربية.',
    options: [
      { id: 'explain', label: 'شرح الكود', promptSuffix: 'اشرح كيف يعمل هذا الكود خطوة بخطوة.' },
      { id: 'fix', label: 'تحسين ومراجعة', promptSuffix: 'راجع الكود واقترح تحسينات أو أصلح الأخطاء.' },
      { id: 'write', label: 'كتابة كود', promptSuffix: 'اكتب كوداً كاملاً وواضحاً لهذا الطلب.' },
    ],
    buildPrompt: (input, optionId) => {
      const action =
        optionId === 'explain'
          ? 'اشرح الكود التالي ببساطة وبالعربية، واذكر أبرز ما يقوم به:'
          : optionId === 'write'
          ? 'اكتب كوداً نظيفاً ومنظماً يحقق المطلوب التالي مع شرح قصير:'
          : 'راجع الكود أو المشكلة التالية وحدد الأخطاء أو التحسينات المقترحة مع نسخة محسّنة:';
      return `${action}\n\n${input}`;
    },
    sampleInput: 'function sum(a, b) { return a + b } // كيف أضيف التحقق من الأرقام وحماية النوع في TypeScript؟',
  },
  {
    id: 'write',
    title: 'كتابة المحتوى والبريد',
    description: 'صياغة رسائل رسمية، منشورات، وأوصاف تطبيقات جاهزة للنشر.',
    inputLabel: 'فكرة الرسالة أو المحتوى',
    placeholder: 'صف الهدف والجمهور المستهدف...',
    systemInstruction:
      'أنت كاتب محتوى ومحرر عربي متقن. اكتب نصاً جاهزاً للنسخ والإرسال بنبرة مهنية دافئة.',
    options: [
      { id: 'email', label: 'بريد رسمي', promptSuffix: 'صغها كرسالة بريد إلكتروني احترافية.' },
      { id: 'post', label: 'منشور اجتماعي', promptSuffix: 'صغها كمنشور جذاب لمنصات التواصل.' },
      { id: 'rewrite', label: 'إعادة صياغة', promptSuffix: 'أعد صياغتها لتكون أوضح وأكثر تأثيراً.' },
    ],
    buildPrompt: (input, optionId) => {
      const style =
        optionId === 'post'
          ? 'اكتب منشوراً عربياً واضحاً ومشوقاً وجاهزاً للنشر حول الفكرة التالية:'
          : optionId === 'rewrite'
          ? 'أعد صياغة النص التالي بأسلوب عربي رشيق وواضح وأكثر احترافية:'
          : 'اكتب بريداً إلكترونياً رسمياً ومنظماً (مع عنوان مناسب) حول الموضوع التالي:';
      return `${style}\n\n${input}`;
    },
    sampleInput: 'الإعلان عن إطلاق تطبيق مداد الذي يجمع نماذج الذكاء الاصطناعي في واجهة عربية واحدة مع إمكانية التثبيت على أندرويد.',
  },
  {
    id: 'explain',
    title: 'تبسيط المفاهيم',
    description: 'اشرح أي موضوع تقني أو علمي بلغة سهلة وأمثلة ملموسة.',
    inputLabel: 'المفهوم أو السؤال',
    placeholder: 'مثال: ما هو API وكيف يحمي مفاتيح الخدمة؟',
    systemInstruction:
      'اشرح المفاهيم المعقدة بعربية مبسطة ومشابهات من الحياة اليومية دون الإخلال بالدقة العلمية.',
    options: [
      { id: 'simple', label: 'شرح بسيط', promptSuffix: 'اشرح بأسلوب مبسط مع مثال يومي.' },
      { id: 'deep', label: 'تفصيل عملي', promptSuffix: 'اشرح بالتفصيل العملي مع خطوات واضحة.' },
    ],
    buildPrompt: (input, optionId) => {
      const depth =
        optionId === 'deep'
          ? 'اشرح الموضوع التالي بشرح عملي مفصل ومنظم بعناوين واضحة:'
          : 'اشرح المفهوم التالي بلغة بسيطة جداً تناسب المبتدئين مع مثال من الحياة اليومية:';
      return `${depth}\n\n${input}`;
    },
    sampleInput: 'ما الفرق بين واجهة برمجة التطبيقات API وبين التطبيق الرسمي؟ ولماذا يُنصح بإبقاء المفاتيح على الخادم؟',
  },
  {
    id: 'plan',
    title: 'توليد الأفكار والخطط',
    description: 'تحويل أي هدف إلى خطة مراحل واضحة وجدول تنفيذ.',
    inputLabel: 'الهدف أو المشروع',
    placeholder: 'صف المشروع أو الهدف الذي تعمل عليه...',
    systemInstruction:
      'أنت مستشار تخطيط عملي. حوّل الأهداف إلى خطوات واضحة مرتبة حسب الأولوية مع مخرجات محددة.',
    options: [
      { id: 'roadmap', label: 'خطة عمل', promptSuffix: 'ضع خطة تنفيذية بمراحل واضحة.' },
      { id: 'ideas', label: 'أفكار جديدة', promptSuffix: 'اقترح 8 أفكار إبداعية وعملية.' },
    ],
    buildPrompt: (input, optionId) => {
      const format =
        optionId === 'ideas'
          ? 'اقترح 8 أفكار عملية ومميزة مع جملة توضح فائدة كل فكرة حول:'
          : 'ضع خطة عمل منظمة من 4 مراحل واضحة وقابلة للتنفيذ لتحقيق الهدف التالي:';
      return `${format}\n\n${input}`;
    },
    sampleInput: 'إضافة ميزات مفيدة لتطبيق ذكاء اصطناعي موحد يستهدف المستخدمين العرب على الهواتف الذكية.',
  },
];

export const CONNECTED_APPS: ConnectedAppItem[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    vendor: 'Google',
    description: 'متاح مباشرة داخل الدردشة والأدوات عبر الخادم، أو للفتح في التطبيق الرسمي.',
    category: 'محادثة وتحليل',
    baseUrl: 'https://gemini.google.com/app',
    apiProviderId: 'gemini',
    envVar: 'GEMINI_API_KEY',
    accentColor: '#0F766E',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    vendor: 'OpenAI',
    description: 'تحويل فوري لسؤالك إلى ChatGPT أو ربط نماذج GPT-4o مباشرة عبر متغير الخادم.',
    category: 'محادثة وبرمجة',
    baseUrl: 'https://chatgpt.com/',
    queryParam: 'q',
    apiProviderId: 'openai',
    envVar: 'OPENAI_API_KEY',
    accentColor: '#10A37F',
  },
  {
    id: 'claude',
    name: 'Claude',
    vendor: 'Anthropic',
    description: 'متميز في الكتابة الطويلة ومراجعة الكود، مع ربط مباشر عبر الخادم أو الويب.',
    category: 'كتابة ومراجعة',
    baseUrl: 'https://claude.ai/new',
    queryParam: 'q',
    apiProviderId: 'anthropic',
    envVar: 'ANTHROPIC_API_KEY',
    accentColor: '#B45309',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    vendor: 'DeepSeek',
    description: 'نموذج قوي للاستدلال والرياضيات والبرمجة مع إمكانية الربط السحابي.',
    category: 'برمجة واستدلال',
    baseUrl: 'https://chat.deepseek.com/',
    apiProviderId: 'deepseek',
    envVar: 'DEEPSEEK_API_KEY',
    accentColor: '#2563EB',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    vendor: 'Perplexity AI',
    description: 'بحث سريع مدعوم بالمصادر الحية على الويب عبر رابط تمرير السؤال المباشر.',
    category: 'بحث ومصادر',
    baseUrl: 'https://www.perplexity.ai/search',
    queryParam: 'q',
    accentColor: '#0891B2',
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    vendor: 'Microsoft',
    description: 'وصول سريع إلى مساعد مايكروسوفت للإنتاجية والمستندات والويب.',
    category: 'إنتاجية وبحث',
    baseUrl: 'https://copilot.microsoft.com/',
    accentColor: '#334155',
  },
];

export const ALLOWED_EXTERNAL_HOSTS = new Set([
  'gemini.google.com',
  'chatgpt.com',
  'claude.ai',
  'chat.deepseek.com',
  'www.perplexity.ai',
  'copilot.microsoft.com',
  'console.groq.com',
  'openrouter.ai',
]);
