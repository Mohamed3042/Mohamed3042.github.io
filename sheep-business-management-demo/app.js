const localeToggle = document.querySelector('#localeToggle');
const tabs = [...document.querySelectorAll('[role="tab"]')];
const stageImage = document.querySelector('#stageImage');
const screenExpand = document.querySelector('#screenExpand');
const stageCount = document.querySelector('#stageCount');
const stageTitle = document.querySelector('#stageTitle');
const stageDescription = document.querySelector('#stageDescription');
const stagePanel = document.querySelector('#panel-0');
const nextStage = document.querySelector('#nextStage');

const messages = {
  en: {
    skip: 'Skip to content', brand: 'Flock operations', navTour: 'Tour', navPrivacy: 'Privacy', navEvidence: 'Evidence', repoShort: 'Public repo', primaryLabel: 'Primary', brandHomeLabel: 'Sheep Business Management System home', sectionsLabel: 'Page sections', boundaryLabel: 'Public and private boundary', releaseProofLabel: 'Release proof', pipelineLabel: 'Paper intake sequence', stagesLabel: 'Product tour stages', claimBoundaryLabel: 'Claim boundary', heroImageAlt: 'Arabic flock dashboard using synthetic data', toggleLabel: 'Arabic interface',
    heroTitle: 'A working flock system, viewed through a public window.', heroSummary: 'Follow the daily operating loop—from flock status to paper intake to audit history—without receiving the private product code.',
    enterTour: 'Enter the guided tour', seeBoundary: 'See what stays private', publicTour: 'PUBLIC TOUR', publicTourDetail: 'Rendered interface · synthetic data · measured proof', privateProduct: 'PRIVATE PRODUCT', privateProductDetail: 'Source · rule implementation · database · release packages',
    windowView: 'READ-ONLY VIEW / 01', railProduct: 'PRIVATE PRODUCT', railLocked: 'LOCKED', seal: 'SEALED', synthetic: 'Synthetic demo data', heroCaption: 'Rendered product evidence', heroCaptionScope: 'No live farm data', proofIntro: 'BOUNDED RELEASE PROOF', metricRelease: 'release scope', metricForms: 'QR-headed A4 forms', metricGate: 'local verification suite', metricSynthetic: 'synthetic animals shown',
    guidedUse: 'GUIDED USE', tourTitle: 'From morning count to traceable action.', tourLead: 'This is a read-only walkthrough of the operating loop. Select a stage; the application itself stays private.', pipePaper: 'Paper form', pipeDraft: 'Arabic OCR draft', pipeReview: 'Human review', pipeAudit: 'Audited change',
    tabOverview: 'Know today', tabFlock: 'Review the flock', tabTrace: 'Trace changes', readOnly: 'READ-ONLY', openImage: 'Open full image', nextStage: 'Next stage',
    privacyLabel: 'PRIVACY BOUNDARY', privacyTitle: 'The experience is public. The implementation is sealed.', privacyLead: 'A browser must receive this tour’s HTML, CSS, and presentation JavaScript. It never receives product logic or operational data.',
    leavesVault: 'LEAVES THE VAULT', publicLayer: 'Public presentation layer', publicOne: 'Permanently labeled rendered screenshots', publicTwo: 'Synthetic demo records only', publicThree: 'This guided, read-only tour', publicFour: 'Qualified release evidence', publicFoot: 'Inspect it, share it, evaluate the workflow.',
    staysVault: 'STAYS IN THE VAULT', privateLayer: 'Private product layer', privateOne: 'Application source and Git history', privateTwo: 'Rule and data-model implementation', privateThree: 'Database and operational records', privateFour: 'Installers, signing, and release packages', privateFoot: 'Not copied, bundled, embedded, or linked for download.',
    evidenceLabel: 'MEASURED EVIDENCE', evidenceTitle: 'Proof, with its edges still visible.', evidenceLead: 'The numbers below describe the local v4.0.0 release evidence—not a live farm deployment.', evidenceReleaseTitle: 'Release discipline', evidenceReleaseBody: 'the v4.0.0 local verification suite passed; a separate packaged-app smoke also passed.', evidencePaperTitle: 'Paper bridge', evidencePaperBody: 'QR-headed Arabic A4 forms feed a review-first local OCR workflow.', evidenceTraceTitle: 'Traceability', atomicMetric: 'ALL / NONE', evidenceTraceBody: 'selected reviewed drafts apply in one transaction or none do, with an inspectable history.',
    notClaimed: 'NOT CLAIMED HERE', notClaimedBody: 'Live-farm deployment, real-world savings, veterinary authority, perfect OCR across every handwriting style, or public access to the product source.', evidenceReceipt: 'Read the dated claim receipt', closingLabel: 'PUBLIC WINDOW', closingTitle: 'See the system. Keep its implementation sealed.', replayTour: 'Replay the tour', inspectRepo: 'Inspect the public demo repo', footerRole: 'Product builder', footerScope: 'Public tour only · product source remains private',
  },
  ar: {
    skip: 'تجاوز إلى المحتوى', brand: 'تشغيل القطيع', navTour: 'الجولة', navPrivacy: 'الخصوصية', navEvidence: 'الأدلة', repoShort: 'المستودع العام', primaryLabel: 'التنقل الرئيسي', brandHomeLabel: 'الصفحة الرئيسية لنظام إدارة أعمال الأغنام', sectionsLabel: 'أقسام الصفحة', boundaryLabel: 'حدود العرض العام والمنتج الخاص', releaseProofLabel: 'دليل الإصدار', pipelineLabel: 'تسلسل إدخال الورق', stagesLabel: 'مراحل جولة المنتج', claimBoundaryLabel: 'حدود الادعاءات', heroImageAlt: 'لوحة قطيع عربية ببيانات تجريبية مصطنعة', toggleLabel: 'الواجهة العربية',
    heroTitle: 'نظام عامل لإدارة القطيع، عبر نافذة عامة.', heroSummary: 'اتبع دورة العمل اليومية—من حالة القطيع إلى إدخال الورق ثم سجل التدقيق—من دون استلام كود المنتج الخاص.',
    enterTour: 'ابدأ الجولة الإرشادية', seeBoundary: 'اعرف ما يبقى خاصاً', publicTour: 'الجولة العامة', publicTourDetail: 'واجهة معروضة · بيانات تجريبية · دليل مقاس', privateProduct: 'المنتج الخاص', privateProductDetail: 'الكود · تنفيذ قواعد العمل · قاعدة البيانات · حزم الإصدار',
    windowView: 'عرض للقراءة فقط / ٠١', railProduct: 'المنتج الخاص', railLocked: 'محفوظ', seal: 'محفوظ', synthetic: 'بيانات تجريبية مصطنعة', heroCaption: 'دليل مرئي من المنتج', heroCaptionScope: 'لا توجد بيانات مزرعة حقيقية', proofIntro: 'دليل إصدار محدد النطاق', metricRelease: 'نطاق الإصدار', metricForms: 'نماذج A4 برمز QR', metricGate: 'حزمة تحقق محلية', metricSynthetic: 'رأساً تجريبياً معروضاً',
    guidedUse: 'استخدام إرشادي', tourTitle: 'من تعداد الصباح إلى إجراء قابل للتتبع.', tourLead: 'هذه جولة للقراءة فقط في دورة التشغيل. اختر مرحلة؛ التطبيق نفسه يبقى خاصاً.', pipePaper: 'نموذج ورقي', pipeDraft: 'مسودة OCR عربية', pipeReview: 'مراجعة بشرية', pipeAudit: 'تغيير مدقق',
    tabOverview: 'اعرف اليوم', tabFlock: 'راجع القطيع', tabTrace: 'تتبع التغييرات', readOnly: 'للقراءة فقط', openImage: 'افتح الصورة كاملة', nextStage: 'المرحلة التالية',
    privacyLabel: 'حدود الخصوصية', privacyTitle: 'التجربة عامة. التنفيذ محفوظ.', privacyLead: 'يستقبل المتصفح HTML وCSS وجافاسكربت العرض الخاصة بهذه الجولة فقط. ولا يستقبل منطق المنتج أو بيانات التشغيل.',
    leavesVault: 'يخرج من الخزنة', publicLayer: 'طبقة العرض العامة', publicOne: 'لقطات معروضة بعلامة دائمة', publicTwo: 'سجلات تجريبية مصطنعة فقط', publicThree: 'هذه الجولة الإرشادية للقراءة فقط', publicFour: 'أدلة إصدار محددة النطاق', publicFoot: 'افحصها وشاركها وقيّم سير العمل.',
    staysVault: 'يبقى في الخزنة', privateLayer: 'طبقة المنتج الخاصة', privateOne: 'كود التطبيق وتاريخ Git', privateTwo: 'تنفيذ قواعد العمل ونماذج البيانات', privateThree: 'قاعدة البيانات وسجلات التشغيل', privateFour: 'المثبتات والتوقيع وحزم الإصدار', privateFoot: 'غير منسوخة أو مضمنة أو متاحة للتنزيل.',
    evidenceLabel: 'دليل مقاس', evidenceTitle: 'دليل واضح بحدوده.', evidenceLead: 'الأرقام التالية تصف دليل الإصدار المحلي v4.0.0—وليست نشراً في مزرعة حقيقية.', evidenceReleaseTitle: 'انضباط الإصدار', evidenceReleaseBody: 'نجحت حزمة التحقق المحلية لـ v4.0.0؛ كما نجح اختبار منفصل للحزمة المثبتة.', evidencePaperTitle: 'جسر الورق', evidencePaperBody: 'نماذج A4 عربية برمز QR تدخل مسار OCR محلياً مع مراجعة أولاً.', evidenceTraceTitle: 'قابلية التتبع', atomicMetric: 'الكل / لا شيء', evidenceTraceBody: 'تُطبّق المسودات المراجعة المحددة في معاملة واحدة أو لا يُطبّق أي منها، مع سجل قابل للفحص.',
    notClaimed: 'لا ندّعي هنا', notClaimedBody: 'تشغيلاً حياً في مزرعة، أو وفورات فعلية، أو سلطة بيطرية، أو OCR مثالياً لكل خط يد، أو وصولاً عاماً إلى كود المنتج.', evidenceReceipt: 'اقرأ سند الادعاءات المؤرخ', closingLabel: 'النافذة العامة', closingTitle: 'شاهد النظام. واترك تنفيذه محفوظاً.', replayTour: 'أعد الجولة', inspectRepo: 'افحص مستودع العرض العام', footerRole: 'مطوّر منتجات', footerScope: 'جولة عامة فقط · كود المنتج يبقى خاصاً',
  },
};

const stages = {
  en: [
    { image: 'assets/synthetic-dashboard.png', alt: 'Arabic flock dashboard using synthetic data', title: 'See the whole flock before acting.', description: 'The Arabic dashboard condenses 85 synthetic animals into today’s status, exceptions, and next actions.' },
    { image: 'assets/synthetic-herd.png', alt: 'Arabic flock ledger using synthetic animal records', title: 'Review individually recorded animals in one flock ledger.', description: 'Searchable synthetic records bring identity, status, group, age, and recent weight into one operational view.' },
    { image: 'assets/synthetic-audit.png', alt: 'Arabic audit-history screen using synthetic data', title: 'Trace the change back to its origin.', description: 'Reviewed actions retain an inspectable history so an operator can see what changed, when, and through which workflow.' },
  ],
  ar: [
    { image: 'assets/synthetic-dashboard.png', alt: 'لوحة قطيع عربية ببيانات تجريبية مصطنعة', title: 'شاهد القطيع كله قبل اتخاذ القرار.', description: 'تلخص اللوحة العربية 85 رأساً تجريبياً في حالة اليوم والاستثناءات والإجراءات التالية.' },
    { image: 'assets/synthetic-herd.png', alt: 'سجل قطيع عربي ببيانات حيوانات تجريبية مصطنعة', title: 'راجع الحيوانات المسجلة فردياً في سجل قطيع واحد.', description: 'تجمع السجلات التجريبية القابلة للبحث الهوية والحالة والمجموعة والعمر وآخر وزن في شاشة تشغيل واحدة.' },
    { image: 'assets/synthetic-audit.png', alt: 'شاشة سجل تدقيق عربية ببيانات تجريبية', title: 'تتبّع التغيير حتى مصدره.', description: 'تحتفظ الإجراءات المراجعة بسجل قابل للفحص يوضح ما تغيّر ومتى ومن خلال أي مسار.' },
  ],
};

let currentLocale = 'en';
let currentStage = 0;

function renderStage(index, moveFocus = false) {
  currentStage = (index + tabs.length) % tabs.length;
  const stage = stages[currentLocale][currentStage];

  const imageChanged = stageImage.getAttribute('src') !== stage.image;
  if (imageChanged) {
    stageImage.classList.add('is-changing');
    stageImage.addEventListener('load', () => stageImage.classList.remove('is-changing'), { once: true });
    stageImage.addEventListener('error', () => stageImage.classList.remove('is-changing'), { once: true });
  }

  stageImage.src = stage.image;
  stageImage.alt = stage.alt;
  screenExpand.href = stage.image;
  if (!imageChanged || stageImage.complete) stageImage.classList.remove('is-changing');

  stageCount.textContent = String(currentStage + 1).padStart(2, '0');
  stageTitle.textContent = stage.title;
  stageDescription.textContent = stage.description;
  stagePanel.setAttribute('aria-labelledby', `tab-${currentStage}`);

  tabs.forEach((tab, tabIndex) => {
    const active = tabIndex === currentStage;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  if (moveFocus) tabs[currentStage].focus();
}

function applyLocale(locale) {
  currentLocale = locale;
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const translated = messages[locale][node.dataset.i18n];
    if (translated) node.textContent = translated;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    const translated = messages[locale][node.dataset.i18nAria];
    if (translated) node.setAttribute('aria-label', translated);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((node) => {
    const translated = messages[locale][node.dataset.i18nAlt];
    if (translated) node.setAttribute('alt', translated);
  });
  localeToggle.setAttribute('aria-pressed', String(locale === 'ar'));
  localeToggle.setAttribute('aria-label', messages[locale].toggleLabel);
  renderStage(currentStage);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => renderStage(index));
  tab.addEventListener('keydown', (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') renderStage(0, true);
    else if (event.key === 'End') renderStage(tabs.length - 1, true);
    else {
      const direction = event.key === 'ArrowRight'
        ? (currentLocale === 'ar' ? -1 : 1)
        : (currentLocale === 'ar' ? 1 : -1);
      renderStage(index + direction, true);
    }
  });
});

nextStage.addEventListener('click', () => renderStage(currentStage + 1));
localeToggle.addEventListener('click', () => applyLocale(currentLocale === 'en' ? 'ar' : 'en'));
