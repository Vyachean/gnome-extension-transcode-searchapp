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

डेस्कटॉप उपयोगकर्ता के रूप में बिना sudo के कमांड चलाएँ। यदि मूल Transcode App Search या GNOME Fuzzy App Search इंस्टॉल हैं, तो उन्हें बंद करके दोबारा लॉग इन करें: वे उसी खोज को बदलते हैं।

[Extstream](https://github.com/Vyachean/extstream) 1.1.0 या नया इंस्टॉल करें (पहले से इंस्टॉल है तो यह चरण छोड़ें)। Homebrew से:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Homebrew के बिना [Extstream गाइड](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md) देखें। फिर सामान्य GNOME Wayland सत्र में:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

स्रोत की समीक्षा करें और सूचनाएँ (`y`, अनुशंसित) या स्वचालित डिलीवरी (`a`) चुनें। एक्सटेंशन पहले से इंस्टॉल है तो उसे प्रबंधन में लेने के निर्देशों का पालन करें। नई स्थापना के बाद लॉग आउट करके फिर लॉग इन करें और एक्सटेंशन चालू करें:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## सेटिंग्स

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

दोनों सुविधाएँ डिफ़ॉल्ट रूप से चालू हैं; बदलाव तुरंत लागू होते हैं। अपडेट की जाँच अनुरोध पर ही GitHub से संपर्क करती है और कुछ भी इंस्टॉल नहीं करती।

## अपडेट और हटाना

Extstream अपडेट की सूचना दे सकता है। मैन्युअल जाँच या डिलीवरी के लिए उपयुक्त कमांड चुनें:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

GNOME अगले Shell स्टार्टअप पर तैयार अपडेट लागू करता है। रोलबैक के लिए नया बैकअप नहीं बनता। हटाने, रिकवरी और पुरानी स्क्रिप्ट से माइग्रेशन के लिए [विस्तृत गाइड](../installation.md) देखें।

## अधिक जानकारी

[इंस्टॉलेशन और रिकवरी (English)](../installation.md) · [विकास (English)](../development.md) · [आर्किटेक्चर (English)](../architecture.md) · [स्थानीयकरण (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases ही वितरण का एकमात्र माध्यम है। फ़ोर्क और अनुवाद AI की मदद से बनाए गए हैं। अनुवादों की स्वतंत्र मूलभाषी समीक्षा नहीं हुई है; सुधारों का स्वागत है।

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
