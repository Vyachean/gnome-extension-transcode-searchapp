# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · हिन्दी

कीबोर्ड लेआउट बदले बिना GNOME के अवलोकन में ऐप्लिकेशन खोजें, छोटी टाइपिंग गलतियों के साथ भी।

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## सुविधाएँ

मानक देवनागरी InScript लेआउट (XKB `in`) में `नतम` टाइप करने पर VLC मिल सकता है। यह भौतिक कुंजियों का रूपांतरण है, लिप्यंतरण नहीं। GNOME की मूल खोज को प्राथमिकता मिलती है। लेआउट सुधार और टाइपिंग सुधार अलग-अलग बंद किए जा सकते हैं। सेटिंग्स सिस्टम की भाषा में हैं। चलते समय बाहरी JavaScript लाइब्रेरी या पृष्ठभूमि सेवा नहीं है।

## संगतता

केवल GNOME Shell 51; v0.2.1 को Bluefin पर जाँचा गया। मानक XKB लेआउट और US English के अधिकतम तीन रूपांतरण, प्रति शब्द एक संपादन; लिप्यंतरण, कस्टम लेआउट या इनपुट विधि संयोजन समर्थित नहीं हैं।

## इंस्टॉलेशन

### अनुशंसित: Extstream

पहले [Extstream](https://github.com/Vyachean/extstream) 1.1.0 या नया संस्करण इंस्टॉल करें। sudo का उपयोग न करें। मूल Transcode App Search और GNOME Fuzzy App Search इंस्टॉल हों तो उन्हें बंद करके फिर लॉग इन करें।

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

इंस्टॉलेशन के बाद फिर लॉग इन करें और एक्सटेंशन सक्षम करें। Extstream एक्सटेंशन स्वतः सक्षम नहीं करता। अपडेट और मौजूदा इंस्टॉलेशन अपनाने के लिए Extstream के दस्तावेज़ देखें। दोनों अपडेटर एक साथ उपयोग न करें।

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### वैकल्पिक: स्वतंत्र स्क्रिप्ट

डेस्कटॉप उपयोगकर्ता के रूप में बिना sudo के चलाएँ। Bash, jq, flock, unzip, GNU coreutils, curl, GLib स्कीमा टूल और GNOME एक्सटेंशन टूल आवश्यक हैं। मूल Transcode App Search या GNOME Fuzzy App Search स्थापित हों तो बंद करके फिर लॉगिन करें: वे उसी खोज को बदलते हैं।

1. स्थिर रिलीज़ से स्क्रिप्ट डाउनलोड करें:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. इंस्टॉल करने से पहले स्क्रिप्ट की समीक्षा करें: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. लॉगआउट करके फिर लॉगिन करें और एक्सटेंशन चालू करें:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## सेटिंग्स

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

दोनों सुविधाएँ डिफ़ॉल्ट रूप से चालू हैं; बदलाव तुरंत लागू होते हैं। अपडेट की जाँच अनुरोध पर ही GitHub से संपर्क करती है और कुछ भी इंस्टॉल नहीं करती।

## स्वतंत्र स्क्रिप्ट से अपडेट और हटाना

v0.1.0 से अपग्रेड करते समय पहले ऊपर दिए कमांड से नई स्क्रिप्ट डाउनलोड करें। केवल आवश्यक कार्रवाई चलाएँ।

- जाँचें: `bash "$HOME/transcode-appsearch-update.sh" check`
- अपडेट करें: `bash "$HOME/transcode-appsearch-update.sh" update`
- पिछले संस्करण पर लौटें: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- अनइंस्टॉल करें: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

अपडेट या रोलबैक के बाद फिर लॉगिन करें। सक्रियण स्थिति और पिछली एक प्रति सुरक्षित रहती है। डिफ़ॉल्ट रूप से स्थिर रिलीज़ चुनी जाती हैं। SHA-256 अखंडता जाँचता है, स्वतंत्र प्रामाणिकता नहीं।

## अधिक जानकारी

[इंस्टॉलेशन और रिकवरी (English)](../installation.md) · [विकास (English)](../development.md) · [आर्किटेक्चर (English)](../architecture.md) · [स्थानीयकरण (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases ही वितरण का एकमात्र माध्यम है। फ़ोर्क और अनुवाद AI की मदद से बनाए गए हैं। अनुवादों की स्वतंत्र मूलभाषी समीक्षा नहीं हुई है; सुधारों का स्वागत है।

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
