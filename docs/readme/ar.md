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

نفّذ الأوامر بحساب مستخدم سطح المكتب دون sudo. عطّل Transcode App Search الأصلي وGNOME Fuzzy App Search إن كانا مثبتين، ثم أعد تسجيل الدخول؛ فهما يعدّلان البحث نفسه.

ثبّت [Extstream](https://github.com/Vyachean/extstream) بالإصدار 1.1.0 أو أحدث (تخطّ هذه الخطوة إن كان مثبتًا). باستخدام Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

دون Homebrew، اتبع [دليل Extstream](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). ثم في جلسة GNOME Wayland عادية:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

راجع المصدر واختر الإشعارات (`y`، موصى به) أو التسليم التلقائي (`a`). إذا كان الامتداد مثبتًا بالفعل، اتبع تعليمات ضمّه للإدارة. بعد التثبيت الجديد، سجّل الخروج ثم الدخول وفعّل الامتداد:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## التفضيلات

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

الوظيفتان مفعّلتان افتراضيًا، وتُطبّق التغييرات فورًا. لا يتصل فحص التحديثات بـ GitHub إلا عند الطلب، ولا يثبّت شيئًا.

## التحديث والإزالة

يمكن لـ Extstream إرسال إشعارات بالتحديثات. للتحقق أو التسليم يدويًا، اختر الأمر المناسب:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

يطبّق GNOME التحديث المُعدّ عند بدء Shell في المرة التالية. لا تُنشأ نسخة احتياطية جديدة للتراجع. للإزالة والاسترداد والانتقال من السكربت القديم، راجع [الدليل المفصل](../installation.md).

## معلومات إضافية

[التثبيت والاستعادة (English)](../installation.md) · [التطوير (English)](../development.md) · [البنية (English)](../architecture.md) · [التوطين (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases قناة التوزيع الوحيدة. طُوّر الفرع وأُعدّت الترجمات بمساعدة الذكاء الاصطناعي. لم يراجع متحدثون أصليون الترجمات بشكل مستقل؛ نرحب بالتصحيحات.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
