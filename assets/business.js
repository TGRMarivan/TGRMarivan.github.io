(() => {
  'use strict';
  const labels = {
    traveller: ["Sourcing and supply of goods for travellers", "تأمين وتوريد السلع للمسافرين", "دابینکردن و پێشکەشکردنی کاڵای گەشتیاران", "Закупка и продажа товаров для путешественников"],
    interest: ["Express interest", "إبداء الاهتمام", "ڕاگەیاندنی پێویستی", "Сообщить о потребности"],
    poster: ["View poster and read summary", "عرض الملصق وقراءة الملخص", "پۆستەر و پوختەکە ببینە", "Посмотреть плакат и описание"],
    close: ["Close", "إغلاق", "داخستن", "Закрыть"],
    zoom: ["Zoom in", "تكبير", "گەورەکردن", "Увеличить"],
    fit: ["Fit image", "عرض كامل", "پیشاندانی تەواو", "Показать целиком"],
    machines: ["Heavy and agricultural machinery imports", "استيراد الآلات الثقيلة والزراعية", "هاوردەی ئامێری قورس و کشتوکاڵی", "Импорт тяжёлой и сельскохозяйственной техники"],
    machineText: ["The poster features construction and farm machinery. Please provide the equipment type, make, model and delivery location. Availability and import conditions must be checked for each model.", "يعرض الملصق معدات الإنشاء والزراعة. حدّد نوع المعدة وعلامتها وطرازها ومكان التسليم للتحقق من التوفر وشروط الاستيراد لكل طراز.", "پۆستەرەکە ئامێری ڕێگاسازی و کشتوکاڵ پیشان دەدات. جۆر، براند، مۆدێل و شوێنی گەیاندن دیاری بکە. بەردەستبوون و مەرجی هاوردە بۆ هەر مۆدێلێک دەپشکنرێت.", "На плакате представлена строительная и сельскохозяйственная техника. Укажите тип, марку, модель и место доставки. Наличие и условия импорта уточняются для каждой модели."],
    investTitle: ["Partnerships and investment", "الشراكة والاستثمار", "هاوبەشی و وەبەرهێنان", "Партнёрство и инвестиции"],
    investText: ["The poster covers industrial, commercial, service, construction and innovation projects. Describe the project location, scale and your proposed role.", "يعرض الملصق مشاريع صناعية وتجارية وخدمية وإنشائية وابتكارية. اذكر موقع المشروع وحجمه ودورك المقترح.", "پۆستەرەکە پڕۆژەی پیشەسازی، بازرگانی، خزمەتگوزاری، بیناسازی و داهێنان دەخاتە ڕوو. شوێن، قەبارە و ڕۆڵی پێشنیارکراوت بنووسە.", "На плакате показаны промышленные, торговые, сервисные, строительные и инновационные проекты. Укажите место, масштаб проекта и свою роль."],
    merchants: ["Trade partnerships", "التعاون مع التجار", "هاوکاری لەگەڵ بازرگانان", "Сотрудничество с торговыми партнёрами"],
    choose: ["Choose a partnership area", "اختر مجال التعاون", "بواری هاوکاری هەڵبژێرە", "Выберите направление сотрудничества"],
    local: ["Domestic traders", "التجار المحليون", "بازرگانانی ناوخۆ", "Местные торговые компании"],
    global: ["International traders", "التجار الدوليون", "بازرگانانی دەرەوە", "Иностранные торговые компании"],
    makers: ["Manufacturers and suppliers", "المصنّعون والمورّدون", "بەرهەمهێنەران و دابینکەران", "Производители и поставщики"],
    exchange: ["Importers and exporters", "المستوردون والمصدّرون", "هاوردەکاران و هەناردەکاران", "Импортёры и экспортёры"],
    bulk: ["Wholesale buying and selling", "البيع والشراء بالجملة", "کڕین و فرۆشتنی بەکۆمەڵ", "Оптовая торговля"],
    proposal: ["Trade partnership enquiry", "طلب تعاون تجاري", "داوای هاوکاریی بازرگانی", "Заявка на сотрудничество"],
    name: ["Name or company", "الاسم أو الشركة", "ناو یان کۆمپانیا", "Имя или компания"],
    contact: ["Phone number", "رقم الهاتف", "ژمارەی پەیوەندی", "Телефон"],
    market: ["City or country of operation", "مدينة أو بلد النشاط", "شار یان وڵاتی چالاکی", "Город или страна деятельности"],
    goods: ["Product or business area", "المنتج أو مجال النشاط", "کاڵا یان بواری کار", "Товар или сфера деятельности"],
    message: ["Your proposal", "تفاصيل المقترح", "وردەکاریی پێشنیار", "Ваше предложение"],
    localHelp: ["Describe your distribution area and preferred arrangement.", "اذكر نطاق التوزيع وشكل التعاون المطلوب.", "ناوچەی دابەشکردن و جۆری هاوکاری بنووسە.", "Опишите регион поставок и желаемые условия сотрудничества."],
    globalHelp: ["Describe your target market and trade route.", "حدّد السوق المستهدفة ومسار التجارة المقترح.", "بازاڕی ئامانج و ڕێڕەوی بازرگانی دیاری بکە.", "Укажите целевой рынок и маршрут поставки."],
    makersHelp: ["Include the product, supply capacity and delivery time.", "اذكر المنتج والقدرة على التوريد وموعد التسليم.", "بەرهەم، توانای دابینکردن و کاتی گەیاندن بنووسە.", "Опишите продукцию, объём поставок и сроки доставки."],
    exchangeHelp: ["Describe the goods, origin, destination and your role.", "اذكر البضاعة والمنشأ والوجهة ودورك المقترح.", "جۆری کاڵا، سەرچاوە، مەبەست و ڕۆڵی خۆت بنووسە.", "Укажите товар, пункт отправления, назначения и свою роль."],
    bulkHelp: ["State whether you are buying or selling, the volume and delivery point.", "حدّد الشراء أو البيع والكمية ومكان التسليم.", "کڕین یان فرۆشتن، بڕ و شوێنی گەیاندن بنووسە.", "Укажите покупку или продажу, объём и место доставки."],
    prepare: ["Prepare message", "تحضير الرسالة", "ئامادەکردنی پەیام", "Подготовить сообщение"],
    privacy: ["All fields are required. The site does not store your details. You send the message in your app.", "كل الحقول مطلوبة. لا يحفظ الموقع بياناتك. أرسل الرسالة من تطبيقك.", "هەموو خانەکان پێویستن. زانیارییەکان لە ماڵپەڕ هەڵناگیرێن. پەیامەکە لە ئەپەکەت بنێرە.", "Все поля обязательны. Сайт не хранит данные. Отправьте сообщение в приложении."],
    ready: ["Your draft is ready. Choose an app and press Send there.", "الرسالة جاهزة. اختر التطبيق ثم اضغط على إرسال فيه.", "پەیامەکە ئامادەیە. ئەپێک هەڵبژێرە و پەیامەکە لەوێ بنێرە.", "Черновик готов. Выберите приложение и нажмите в нём «Отправить»."],
    mail: ["Company email", "بريد الشركة", "ئیمەیڵی کۆمپانیا", "Электронная почта"],
    invalid: ["Complete this field.", "أكمل هذا الحقل.", "ئەم خانەیە پڕ بکەوە.", "Заполните поле."],
    badPhone: ["Use 7 to 15 digits for the phone number.", "أدخل رقم هاتف من ٧ إلى ١٥ رقماً.", "ژمارەی تەلەفۆن دەبێت لە ٧ تا ١٥ ژمارە بێت.", "Введите номер телефона от 7 до 15 цифр."]
  };
  const root = document.documentElement;
  const nodes = [...document.querySelectorAll('[data-biz]')].map(el => [el,el.textContent]);
  const langIndex = () => ['en','ar','ckb','ru'].indexOf(root.lang);
  const partner = document.getElementById('biz-partner');
  const plans = [...document.querySelectorAll('[data-plan]')];
  const goods = document.getElementById('or-goods');
  const type = document.getElementById('or-type');
  const selectedProduct = document.querySelector('#biz-interest strong');
  const planTitle = link => link.parentElement.querySelector('strong');
  let chosen, previousTitle;

  function updateSelection() {
    const notice = document.getElementById('biz-interest');
    const title = goods.value.trim();
    selectedProduct.textContent = title;
    notice.querySelector('small').textContent = chosen && title === previousTitle
      ? chosen.parentElement.querySelector('small').textContent : '';
    notice.hidden = !title || type.selectedOptions[0]?.dataset.biz !== 'interest';
  }

  function translate() {
    const index = langIndex();
    for (const [el,fa] of nodes) el.textContent = labels[el.dataset.biz][index] || fa;
    for (const link of plans) link.setAttribute('aria-label',link.firstElementChild.textContent+' — '+planTitle(link).textContent);
    if (chosen && goods.value === previousTitle) {
      previousTitle = planTitle(chosen).textContent;
      goods.value = previousTitle;
    }
    if (goods) updateSelection();
    if (partner) {
      resetDraft();
      for (const input of partner.querySelectorAll('input,textarea')) input.setCustomValidity('');
    }
  }

  function selectPlan(link) {
    chosen = link;
    previousTitle = planTitle(link).textContent;
    goods.value = previousTitle;
    goods.dispatchEvent(new Event('input',{bubbles:true}));
    type.selectedIndex = type.querySelector('[data-biz=interest]').index;
    type.dispatchEvent(new Event('change',{bubbles:true}));
  }
  if (goods) {
    goods.addEventListener('input', updateSelection);
    const params = new URLSearchParams(location.search);
    const plan = plans.find(link => link.dataset.plan === params.get('plan'));
    const notice = document.getElementById('biz-interest');
    type.addEventListener('change',updateSelection);
    window.addEventListener('pageshow',updateSelection);
    if (plan) selectPlan(plan);
    else if (params.get('type') === 'supply') {
      type.selectedIndex = type.querySelector('[data-i18n="ord.t.supply"]').index;
      type.dispatchEvent(new Event('change',{bubbles:true}));
    }
    for (const link of plans) link.addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectPlan(link);
      document.getElementById('import-plans').open = false;
      const url = new URL(location.href);
      url.searchParams.delete('type');
      url.searchParams.set('plan',link.dataset.plan);
      url.hash = 'services';
      history.replaceState(null,'',url);
      document.getElementById('or-name').focus({preventScroll:true});
      notice.scrollIntoView({block:'center'});
    });
  }

  const dialog = document.getElementById('biz-view');
  if (dialog?.showModal) {
    const zoom = dialog.querySelector('.biz-zoom');
    const frame = dialog.querySelector('.biz-frame');
    document.querySelector('.biz-poster a').addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      zoom.setAttribute('aria-pressed','false');
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    zoom.addEventListener('click',() => {
      const expand = zoom.getAttribute('aria-pressed') === 'false';
      zoom.setAttribute('aria-pressed',String(expand));
      frame.scrollTop = frame.scrollLeft = 0;
      if (expand) frame.focus({preventScroll:true});
    });
    dialog.querySelector('.biz-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event => {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }

  function resetDraft() {
    const draft = partner.querySelector('.biz-draft');
    draft.hidden = true;
    for (const a of draft.querySelectorAll('a')) a.removeAttribute('href');
  }
  if (partner) {
    const draft = partner.querySelector('.biz-draft');
    const fields = [...partner.querySelectorAll('input:not([type=radio]),textarea')];
    const role = () => partner.querySelector('input:checked');
    partner.querySelector('button').disabled = false;
    partner.addEventListener('input',event => {
      resetDraft();
      event.target.setCustomValidity('');
      for (const hint of partner.querySelectorAll('#biz-help span')) hint.hidden = hint.dataset.biz !== role()?.value+'Help';
    });
    partner.addEventListener('submit', event => {
      event.preventDefault();
      const subject = partner.querySelector('h2').textContent;
      const lines = [subject,role().labels[0].textContent.trim()];
      for (const field of fields) {
        const value = field.value.trim();
        let problem = '';
        if (!value) problem = labels.invalid[langIndex()] || 'این قسمت را تکمیل کنید.';
        else if (field.type==='tel' && !/^\+?[0-9۰-۹٠-٩]{7,15}$/.test(value.replace(/[\s()\-]/g,''))) {
          problem = labels.badPhone[langIndex()] || 'شماره تماس باید بین ۷ تا ۱۵ رقم داشته باشد.';
        }
        field.setCustomValidity(problem);
        if (!field.reportValidity()) return;
        lines.push(field.labels[0].firstElementChild.textContent+' — '+value);
      }
      const body = encodeURIComponent(lines.join('\n'));
      const [wa,mail] = draft.querySelectorAll('a');
      wa.href = 'https://wa.me/'+partner.dataset.whatsapp+'?text='+body;
      mail.href = 'mailto:'+partner.dataset.to+'?subject='+encodeURIComponent(subject)+'&body='+body;
      draft.hidden = false;
      wa.focus({preventScroll:true});
      draft.scrollIntoView({block:'nearest'});
    });
  }
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']});
  translate();
})();
