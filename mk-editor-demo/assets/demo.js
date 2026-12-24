const page = document.documentElement;
const demoShell = document.querySelector('.demo-shell');
const stateIndex = document.querySelector('.state-index');
const stateTitle = document.querySelector('.state-title');
const stateDescription = document.querySelector('.state-description');
const stateNote = document.querySelector('.state-note');
const commandLine = document.querySelector('.command-line');
const languageButton = document.querySelector('[data-language-toggle]');

const translations = {
  en: {
    documentTitle: 'MK Editor Studio Demo',
    primaryNav: 'Primary navigation', homeLabel: 'MK Editor Studio Demo home',
    demoStatus: 'Demo status', pageActions: 'Page actions', safetyFlow: 'Ask MK safety flow',
    workspaceSelection: 'Workspace selection', commandReview: 'Guided command review',
    demoCheckpoints: 'Demo checkpoints', boundaryTableLabel: 'Public and private content boundary',
    dielineTitle: 'Synthetic carton dieline',
    dielineDescription: 'A demo carton net with a selected title that moves after approval.',
    imageAlt: 'Actual MK Editor image workspace using a synthetic green shape fixture',
    videoAlt: 'Actual MK Editor video workspace using a synthetic Ask MK title card',
    skip: 'Skip to the demo',
    privateShort: 'PRODUCT SOURCE PRIVATE', repoLink: 'Repository',
    heroTitle: 'Say the edit. Review the plan. Keep the code private.',
    heroLede: 'A guided, simulated tour of MK Editor’s packaging, image, video, and Ask MK workflow—built for people who need to understand the product without receiving its source.',
    runDemo: 'Run the guided demo', seeBoundary: 'See what stays private',
    privateTitle: 'Product source is private',
    simDisclosure: 'This is a simulated tour. It contains no production bundle, model, template library, API key, or customer file.',
    tapeLabel: 'ONE REQUEST / FOUR CHECKPOINTS', localOnly: 'LOCAL-FIRST',
    flowTranscript: 'Transcript', flowTranscriptNote: 'Editable; nothing runs',
    flowPlan: 'Typed plan', flowPlanNote: 'Exact target and change',
    flowApprove: 'Approval', flowApproveNote: 'Required for risky actions',
    flowReceipt: 'Receipt', flowReceiptNote: 'Undo and redo stay bound',
    providerBoundary: 'AI proposes', hostBoundary: 'The editor decides',
    demoKicker: 'GUIDED WORKSPACE', demoTitle: 'A safe interaction, not a source-code handoff.',
    demoIntro: 'Choose a workspace, then move through the same review checkpoints a person sees before an edit is committed.',
    workspacePack: 'Packaging workspace', workspaceImage: 'Image workspace', workspaceVideo: 'Video workspace',
    demoDocument: 'Sample project', demoFixture: 'synthetic fixture',
    imageCaption: 'Actual built workspace · synthetic shape fixture · no customer data',
    videoCaption: 'Actual built workspace · synthetic video fixture · no customer data',
    noAutoRun: 'NO AUTO-RUN',
    stepTranscript: 'Transcript', stepPlan: 'Plan', stepApprove: 'Approve', stepReceipt: 'Receipt',
    capabilityKicker: 'WHAT THE TOUR EXPLAINS', capabilityTitle: 'One studio, three production surfaces.',
    packTitle: 'Packaging', packBody: 'Parametric cartons and pouches, editable artwork, flat and 3D views, and explicit print checks.', packBoundary: 'Demo: synthetic dieline only',
    imageTitle: 'Image', imageBody: 'Selection, layout, crop, retouch, and controlled changes that stay reversible.', imageBoundary: 'Demo: rendered screenshot only',
    videoTitle: 'Video', videoBody: 'Clip moves, trims, splits, deletes, typed previews, and receipt-bound history.', videoBoundary: 'Demo: rendered screenshot only',
    boundaryKicker: 'PUBLIC / PRIVATE LINE', boundaryTitle: 'The demo is public. The product is not.',
    boundaryIntro: 'A browser must receive every client-side byte it runs. This repository therefore contains a clean-room tour, not a disguised build of the desktop app.',
    publicColumn: 'PUBLIC HERE', privateColumn: 'STAYS PRIVATE',
    publicOne: 'Original tour HTML, CSS, and presentation-only JavaScript', privateOne: 'Desktop application source and production bundle',
    publicTwo: 'Two rendered screenshots with synthetic fixtures', privateTwo: 'Models, adapters, templates, project files, and artwork masters',
    publicThree: 'Capability summary and honest verification boundaries', privateThree: 'API keys, customer data, local paths, and internal evidence',
    closingKicker: 'DEMO COMPLETE', closingTitle: 'Understand the workflow without taking the implementation.', openRepo: 'Open the public repository',
    footerNote: 'Public demo only · no product license granted'
  },
  ar: {
    documentTitle: 'عرض استوديو MK Editor',
    primaryNav: 'التنقل الرئيسي', homeLabel: 'الصفحة الرئيسية لعرض استوديو MK Editor',
    demoStatus: 'حالة العرض', pageActions: 'إجراءات الصفحة', safetyFlow: 'مسار أمان اطلب من MK',
    workspaceSelection: 'اختيار مساحة العمل', commandReview: 'مراجعة الأمر الإرشادية',
    demoCheckpoints: 'نقاط مراجعة العرض', boundaryTableLabel: 'الحد الفاصل بين المحتوى العام والخاص',
    dielineTitle: 'مخطط علبة اصطناعي',
    dielineDescription: 'شبكة علبة تجريبية تحتوي على عنوان محدد يتحرك بعد الموافقة.',
    imageAlt: 'مساحة الصور في MK Editor باستخدام شكل أخضر اصطناعي',
    videoAlt: 'مساحة الفيديو في MK Editor باستخدام بطاقة عنوان اصطناعية لمسار «اطلب من MK»',
    skip: 'انتقل إلى العرض',
    privateShort: 'المصدر البرمجي للمنتج خاص', repoLink: 'المستودع',
    heroTitle: 'قل التعديل. راجع الخطة. واترك الكود خاصاً.',
    heroLede: 'جولة إرشادية محاكية في التغليف والصور والفيديو ومسار «اطلب من MK» — لمن يريد فهم المنتج من دون استلام مصدره البرمجي.',
    runDemo: 'ابدأ الجولة الإرشادية', seeBoundary: 'اعرف ما يبقى خاصاً',
    privateTitle: 'المصدر البرمجي للمنتج خاص',
    simDisclosure: 'هذه جولة محاكية. لا تحتوي على حزمة المنتج أو النماذج أو مكتبة القوالب أو مفاتيح API أو ملفات العملاء.',
    tapeLabel: 'طلب واحد / أربع نقاط مراجعة', localOnly: 'محلي أولاً',
    flowTranscript: 'النص المنطوق', flowTranscriptNote: 'قابل للتعديل؛ لا شيء يعمل تلقائياً',
    flowPlan: 'خطة مكتوبة', flowPlanNote: 'هدف وتغيير محددان',
    flowApprove: 'الموافقة', flowApproveNote: 'مطلوبة للإجراءات الحساسة',
    flowReceipt: 'الإيصال', flowReceiptNote: 'التراجع والإعادة مرتبطان به',
    providerBoundary: 'الذكاء يقترح', hostBoundary: 'المحرر يقرر',
    demoKicker: 'مساحة عمل إرشادية', demoTitle: 'تفاعل آمن، وليس تسليماً للمصدر البرمجي.',
    demoIntro: 'اختر مساحة عمل ثم مرّ بنقاط المراجعة نفسها التي يراها المستخدم قبل تنفيذ أي تعديل.',
    workspacePack: 'مساحة التغليف', workspaceImage: 'مساحة الصور', workspaceVideo: 'مساحة الفيديو',
    demoDocument: 'مشروع تجريبي', demoFixture: 'بيانات اصطناعية',
    imageCaption: 'مساحة العمل الحقيقية · شكل اصطناعي · بلا بيانات عملاء',
    videoCaption: 'مساحة العمل الحقيقية · فيديو اصطناعي · بلا بيانات عملاء',
    noAutoRun: 'لا تنفيذ تلقائياً',
    stepTranscript: 'النص', stepPlan: 'الخطة', stepApprove: 'الموافقة', stepReceipt: 'الإيصال',
    capabilityKicker: 'ما توضحه الجولة', capabilityTitle: 'استوديو واحد، وثلاث مساحات إنتاج.',
    packTitle: 'التغليف', packBody: 'علب وأكياس بارامترية، ورسومات قابلة للتعديل، وعرض مسطح وثلاثي الأبعاد، وفحوص طباعة واضحة.', packBoundary: 'العرض: مخطط اصطناعي فقط',
    imageTitle: 'الصور', imageBody: 'تحديد وترتيب وقص ومعالجة وتغييرات مضبوطة تظل قابلة للتراجع.', imageBoundary: 'العرض: لقطة شاشة فقط',
    videoTitle: 'الفيديو', videoBody: 'نقل وقص وتقسيم وحذف المقاطع مع معاينة مكتوبة وسجل مرتبط بالإيصال.', videoBoundary: 'العرض: لقطة شاشة فقط',
    boundaryKicker: 'الحد الفاصل بين العام والخاص', boundaryTitle: 'العرض عام. المنتج ليس كذلك.',
    boundaryIntro: 'يجب أن يستلم المتصفح كل ملف يشغله. لذلك يحتوي هذا المستودع على جولة مستقلة، وليس نسخة مقنّعة من تطبيق سطح المكتب.',
    publicColumn: 'عام هنا', privateColumn: 'يبقى خاصاً',
    publicOne: 'HTML وCSS وJavaScript للعرض فقط ومكتوبة من الصفر', privateOne: 'مصدر تطبيق سطح المكتب وحزمة الإنتاج',
    publicTwo: 'لقطتا شاشة ببيانات اصطناعية', privateTwo: 'النماذج والمحولات والقوالب وملفات المشاريع وأصول الرسومات',
    publicThree: 'ملخص القدرات وحدود التحقق بوضوح', privateThree: 'مفاتيح API وبيانات العملاء والمسارات المحلية والأدلة الداخلية',
    closingKicker: 'اكتملت الجولة', closingTitle: 'افهم سير العمل من دون أخذ طريقة التنفيذ.', openRepo: 'افتح المستودع العام',
    footerNote: 'عرض عام فقط · لا يُمنح ترخيص للمنتج'
  }
};

const commands = {
  en: {
    pack: 'Move the selected title 24 px right.',
    image: 'Center the selected shape on the canvas.',
    video: 'Split the clip at the playhead.'
  },
  ar: {
    pack: 'حرّك العنوان المحدد 24 بكسل إلى اليمين.',
    image: 'وسّط الشكل المحدد داخل اللوحة.',
    video: 'قسّم المقطع عند مؤشر الزمن.'
  }
};

const states = {
  en: {
    transcript: ['01 / TRANSCRIPT', 'Human words stay editable', 'The transcript can be corrected before any plan, queue entry, or document change exists.', 'Nothing has changed.'],
    plan: ['02 / TYPED PLAN', 'The target becomes explicit', 'The demo names one selected object, one direction, and one measured distance before it can continue.', 'Preview only · zero mutation'],
    approve: ['03 / APPROVAL', 'A person keeps the last word', 'The requested change is visible before it is applied. High-risk actions would stop here for explicit approval.', 'Approved for this synthetic fixture'],
    receipt: ['04 / RECEIPT', 'The change stays accountable', 'The simulated edit is applied with a named result. Undo remains available, and redo must return to the same state.', 'Undo remains available · receipt bound']
  },
  ar: {
    transcript: ['01 / النص', 'يبقى كلام الإنسان قابلاً للتعديل', 'يمكن تصحيح النص قبل وجود أي خطة أو طابور أو تغيير في المستند.', 'لم يتغير شيء.'],
    plan: ['02 / الخطة المكتوبة', 'يصبح الهدف محدداً', 'يسمي العرض عنصراً واحداً واتجاهاً واحداً ومسافة مقاسة قبل المتابعة.', 'معاينة فقط · بلا تغيير'],
    approve: ['03 / الموافقة', 'القرار الأخير للإنسان', 'يظهر التغيير المطلوب قبل تطبيقه. وتتوقف الإجراءات الحساسة هنا حتى الموافقة الصريحة.', 'تمت الموافقة على البيانات الاصطناعية'],
    receipt: ['04 / الإيصال', 'يبقى التغيير قابلاً للمحاسبة', 'يُطبق التعديل المحاكى مع نتيجة مسماة. يظل التراجع متاحاً، ويجب أن تعيد الإعادة الحالة نفسها.', 'التراجع متاح · مرتبط بالإيصال']
  }
};

let language = 'en';
let workspace = 'pack';
let currentState = 'transcript';

function setState(nextState) {
  currentState = nextState;
  demoShell.dataset.demoState = nextState;
  document.querySelectorAll('[data-step]').forEach((button) => {
    const active = button.dataset.step === nextState;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const [index, title, description, note] = states[language][nextState];
  stateIndex.textContent = index;
  stateTitle.textContent = title;
  stateDescription.textContent = description;
  stateNote.textContent = note;
}

function setWorkspace(nextWorkspace) {
  workspace = nextWorkspace;
  demoShell.dataset.demoWorkspace = nextWorkspace;
  document.querySelectorAll('[data-workspace]').forEach((button) => {
    const active = button.dataset.workspace === nextWorkspace;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-workspace-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.workspacePanel !== nextWorkspace;
  });
  commandLine.textContent = commands[language][nextWorkspace];
  setState('transcript');
}

function applyLanguage(nextLanguage) {
  language = nextLanguage;
  const isArabic = language === 'ar';
  page.lang = language;
  page.dir = isArabic ? 'rtl' : 'ltr';
  document.title = translations[language].documentTitle;
  languageButton.textContent = isArabic ? 'English' : 'العربية';
  languageButton.setAttribute('aria-label', isArabic ? 'English' : 'العربية');
  languageButton.lang = isArabic ? 'en' : 'ar';
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    const value = translations[language][key];
    if (value) element.textContent = value;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
    const value = translations[language][element.dataset.i18nAria];
    if (value) element.setAttribute('aria-label', value);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
    const value = translations[language][element.dataset.i18nAlt];
    if (value) element.setAttribute('alt', value);
  });
  commandLine.textContent = commands[language][workspace];
  setState(currentState);
}

document.querySelectorAll('[data-step]').forEach((button) => {
  button.addEventListener('click', () => setState(button.dataset.step));
});

document.querySelectorAll('[data-workspace]').forEach((button) => {
  button.addEventListener('click', () => setWorkspace(button.dataset.workspace));
});

languageButton.addEventListener('click', () => applyLanguage(language === 'en' ? 'ar' : 'en'));

document.querySelector('[data-scroll-demo]').addEventListener('click', () => {
  document.querySelector('#demo').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.querySelector('[data-step="transcript"]').focus({ preventScroll: true });
});

setWorkspace('pack');
