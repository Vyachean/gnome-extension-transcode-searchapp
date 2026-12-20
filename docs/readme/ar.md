# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · العربية

اعثر على التطبيقات في نظرة GNOME العامة دون تبديل تخطيط لوحة المفاتيح، حتى مع أخطاء الكتابة البسيطة.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## المزايا

عند استخدام تخطيط XKB العربي القياسي، قد تؤدي كتابة `بهقثبخء` إلى العثور على Firefox. الأولوية لنتائج بحث GNOME الأصلي. يمكن تعطيل تحويل التخطيط وتصحيح الأخطاء بشكل مستقل. تتبع التفضيلات لغة النظام. لا مكتبات JavaScript خارجية وقت التشغيل ولا خدمات في الخلفية.

## التوافق

يُدعم GNOME Shell 51 فقط؛ اختُبر v0.2.1 على Bluefin. حتى ثلاثة تحويلات لتخطيطات XKB القياسية والإنجليزية الأمريكية وتعديل واحد لكل كلمة؛ لا نقل حرفي ولا تخطيطات مخصصة ولا تركيب أحرف بأسلوب الإدخال.

## التثبيت

### الطريقة الموصى بها: Extstream

ثبّت [Extstream](https://github.com/Vyachean/extstream) 1.1.0 أو أحدث أولاً. لا تستخدم sudo. عطّل Transcode App Search الأصلي وGNOME Fuzzy App Search إن كانا مثبتين، ثم سجّل الخروج والدخول مجدداً.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

بعد التثبيت سجّل الخروج والدخول مجدداً ثم فعّل الإضافة. لا يفعّل Extstream الإضافات تلقائياً. راجع وثائقه للتحديث واعتماد تثبيت موجود. لا تستخدم أداتي التحديث معاً.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### البديل: البرنامج النصي المستقل

نفّذ بحساب مستخدم سطح المكتب دون sudo. يلزم Bash وjq وflock وunzip وGNU coreutils وcurl وأدوات مخططات GLib وامتدادات GNOME. عطّل Transcode App Search الأصلي وGNOME Fuzzy App Search إن كانا مثبتين، ثم سجّل الخروج والدخول: فهما يعدّلان البحث نفسه.

1. نزّل السكربت من الإصدار المستقر:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. راجع السكربت قبل التثبيت: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. سجّل الخروج ثم الدخول وفعّل الامتداد:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## التفضيلات

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

الوظيفتان مفعّلتان افتراضيًا، وتُطبّق التغييرات فورًا. لا يتصل فحص التحديثات بـ GitHub إلا عند الطلب، ولا يثبّت شيئًا.

## التحديث والإزالة بالبرنامج النصي المستقل

عند الترقية من v0.1.0، نزّل السكربت الجديد أولًا بالأمر أعلاه. نفّذ الإجراء المطلوب فقط.

- التحقق: `bash "$HOME/transcode-appsearch-update.sh" check`
- التحديث: `bash "$HOME/transcode-appsearch-update.sh" update`
- الرجوع إلى الإصدار السابق: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- إلغاء التثبيت: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

سجّل الدخول مجددًا بعد التحديث أو الرجوع. تُحفظ حالة التفعيل ونسخة سابقة واحدة. تُختار الإصدارات المستقرة افتراضيًا. يتحقق SHA-256 من سلامة الملفات وليس من أصالة مستقلة.

## معلومات إضافية

[التثبيت والاستعادة (English)](../installation.md) · [التطوير (English)](../development.md) · [البنية (English)](../architecture.md) · [التوطين (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases قناة التوزيع الوحيدة. طُوّر الفرع وأُعدّت الترجمات بمساعدة الذكاء الاصطناعي. لم يراجع متحدثون أصليون الترجمات بشكل مستقل؛ نرحب بالتصحيحات.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
