export type Lang = "tr" | "en";

export const dict = {
  en: {
    title: "MailCheck",
    subtitle: "Inspect email DNS configuration.",
    footer: "by WaweUp",
    backAria: "Back to waweup.com",
    langAria: "Language",
    themeToDark: "Switch to dark theme",
    themeToLight: "Switch to light theme",
    privacyLink: "Privacy",
    privacyTitle: "Privacy",
    privacy1:
      "MailCheck relays DNS queries through its own API to public DNS-over-HTTPS resolvers (Google Public DNS, Cloudflare fallback). The domain and optional DKIM selector you enter are used only to perform those DNS lookups.",
    privacy2:
      "Results may be cached server-side for up to 60 seconds to reduce resolver load. No accounts, no analytics cookies, no tracking, no stored query history.",
    privacy3:
      "MailCheck never connects to any mail server and never sends email — it only reads public DNS records.",
    // Tool
    domainLabel: "Domain",
    domainPlaceholder: "example.com",
    selectorLabel: "DKIM selector (optional)",
    selectorPlaceholder: "default",
    check: "Check",
    checking: "Checking…",
    errInvalidDomain: "Please enter a valid domain name.",
    errNetwork: "The DNS query failed. Please try again.",
    statusPass: "Passed",
    statusWarning: "Warning",
    statusError: "Error",
    statusNotTested: "Not tested",
    statusInfo: "Info",
    recordLabel: "Record",
    noRecord: "No record found",
    mxHosts: "Mail servers",
    // Issue explanations
    mx_none: "No MX records found — this domain cannot receive email.",
    mx_null: "A null MX record is published — this domain explicitly does not accept email.",
    mx_single: "Only one mail server is configured; a backup MX improves resilience.",
    spf_none: "No SPF record found. Receivers cannot verify which servers may send for this domain.",
    spf_multiple: "Multiple SPF records found — RFC 7208 requires exactly one; this breaks SPF entirely.",
    spf_plus_all: "The record ends with +all, which authorizes every server on the internet to send as this domain.",
    spf_neutral_all: "The record ends with ?all (neutral), which provides no protection.",
    spf_no_all: "The record has no all mechanism or redirect, leaving the policy incomplete.",
    spf_too_many_lookups: "More than 10 DNS-lookup mechanisms — receivers will return a permanent error (permerror).",
    dmarc_none: "No DMARC record found at _dmarc — receivers get no policy for failed authentication.",
    dmarc_multiple: "Multiple DMARC records found — this invalidates the DMARC policy.",
    dmarc_no_policy: "The DMARC record has no p= policy tag.",
    dmarc_policy_none: "Policy is p=none — authentication failures are only monitored, not acted on.",
    dmarc_pct: "pct is below 100 — the policy applies to only part of the mail flow.",
    dmarc_no_rua: "No rua reporting address — you receive no aggregate reports.",
    dkim_none: "No DKIM record found at this selector.",
    dkim_revoked: "The DKIM record has an empty p= tag — the key is revoked.",
    dkimNotTestedNote: "DKIM was not tested. Enter a selector (e.g. \"google\", \"default\", \"s1\") to check a specific DKIM key.",
    resolverNote: "Queried via DNS-over-HTTPS (Google Public DNS, Cloudflare fallback). No SMTP connections are made.",
    // FAQ
    faqTitle: "Frequently asked questions",
    faqQ1: "What does MailCheck actually check?",
    faqA1:
      "MailCheck reads public DNS records: MX (which servers receive mail), SPF (which servers may send), DMARC (what receivers should do when authentication fails) and, if you provide a selector, the DKIM public key record.",
    faqQ2: "Why is DKIM shown as \"Not tested\"?",
    faqA2:
      "DKIM keys live at <selector>._domainkey.<domain>, and the selector name is chosen by the sender. Without knowing the selector, the record cannot be located — so MailCheck never claims DKIM is missing unless you provide a selector to test.",
    faqQ3: "Does MailCheck connect to my mail server?",
    faqA3:
      "No. MailCheck performs DNS lookups only. It never opens SMTP connections, never sends test emails and never talks to your mail infrastructure.",
    faqQ4: "What is a good target configuration?",
    faqA4:
      "At least two MX hosts, a single SPF record ending in ~all or -all with 10 or fewer lookups, and a DMARC record with p=quarantine or p=reject plus a rua reporting address.",
    faqQ5: "Is MailCheck free?",
    faqA5:
      "Yes. MailCheck is a free tool by WaweUp — no sign-up, no limits, and no data collection.",
  },
  tr: {
    title: "MailCheck",
    subtitle: "E-posta DNS yapılandırmasını inceleyin.",
    footer: "WaweUp tarafından",
    backAria: "waweup.com'a geri dön",
    langAria: "Dil",
    themeToDark: "Koyu temaya geç",
    themeToLight: "Açık temaya geç",
    privacyLink: "Gizlilik",
    privacyTitle: "Gizlilik",
    privacy1:
      "MailCheck, DNS sorgularını kendi API'si üzerinden herkese açık DNS-over-HTTPS çözümleyicilerine (Google Public DNS, Cloudflare yedeği) iletir. Girdiğiniz alan adı ve isteğe bağlı DKIM seçicisi yalnızca bu DNS sorguları için kullanılır.",
    privacy2:
      "Sonuçlar çözümleyici yükünü azaltmak için sunucu tarafında en fazla 60 saniye önbelleğe alınabilir. Hesap yok, analitik çerez yok, takip yok, saklanan sorgu geçmişi yok.",
    privacy3:
      "MailCheck hiçbir posta sunucusuna bağlanmaz ve e-posta göndermez — yalnızca herkese açık DNS kayıtlarını okur.",
    // Tool
    domainLabel: "Alan adı",
    domainPlaceholder: "example.com",
    selectorLabel: "DKIM seçici (isteğe bağlı)",
    selectorPlaceholder: "default",
    check: "Kontrol et",
    checking: "Kontrol ediliyor…",
    errInvalidDomain: "Lütfen geçerli bir alan adı girin.",
    errNetwork: "DNS sorgusu başarısız oldu. Lütfen tekrar deneyin.",
    statusPass: "Geçti",
    statusWarning: "Uyarı",
    statusError: "Hata",
    statusNotTested: "Test edilmedi",
    statusInfo: "Bilgi",
    recordLabel: "Kayıt",
    noRecord: "Kayıt bulunamadı",
    mxHosts: "Posta sunucuları",
    // Issue explanations
    mx_none: "MX kaydı bulunamadı — bu alan adı e-posta alamaz.",
    mx_null: "Null MX kaydı yayınlanmış — bu alan adı e-posta kabul etmediğini açıkça bildiriyor.",
    mx_single: "Yalnızca bir posta sunucusu tanımlı; yedek bir MX dayanıklılığı artırır.",
    spf_none: "SPF kaydı bulunamadı. Alıcılar bu alan adına hangi sunucuların e-posta gönderebileceğini doğrulayamaz.",
    spf_multiple: "Birden fazla SPF kaydı bulundu — RFC 7208 tam olarak bir kayıt gerektirir; bu durum SPF'i tamamen bozar.",
    spf_plus_all: "Kayıt +all ile bitiyor; bu, internetteki her sunucuya bu alan adı adına gönderim yetkisi verir.",
    spf_neutral_all: "Kayıt ?all (nötr) ile bitiyor; bu hiçbir koruma sağlamaz.",
    spf_no_all: "Kayıtta all mekanizması veya redirect yok; politika eksik kalıyor.",
    spf_too_many_lookups: "10'dan fazla DNS sorgusu gerektiren mekanizma var — alıcılar kalıcı hata (permerror) döndürür.",
    dmarc_none: "_dmarc adresinde DMARC kaydı bulunamadı — alıcılara doğrulama hataları için politika verilmiyor.",
    dmarc_multiple: "Birden fazla DMARC kaydı bulundu — bu, DMARC politikasını geçersiz kılar.",
    dmarc_no_policy: "DMARC kaydında p= politika etiketi yok.",
    dmarc_policy_none: "Politika p=none — doğrulama hataları yalnızca izlenir, işlem yapılmaz.",
    dmarc_pct: "pct 100'ün altında — politika posta akışının yalnızca bir bölümüne uygulanır.",
    dmarc_no_rua: "rua rapor adresi yok — toplu raporlar alamazsınız.",
    dkim_none: "Bu seçicide DKIM kaydı bulunamadı.",
    dkim_revoked: "DKIM kaydında p= etiketi boş — anahtar iptal edilmiş.",
    dkimNotTestedNote: "DKIM test edilmedi. Belirli bir DKIM anahtarını kontrol etmek için bir seçici girin (örn. \"google\", \"default\", \"s1\").",
    resolverNote: "DNS-over-HTTPS ile sorgulandı (Google Public DNS, Cloudflare yedeği). SMTP bağlantısı kurulmaz.",
    // FAQ
    faqTitle: "Sıkça sorulan sorular",
    faqQ1: "MailCheck tam olarak neyi kontrol ediyor?",
    faqA1:
      "MailCheck herkese açık DNS kayıtlarını okur: MX (postayı hangi sunucular alır), SPF (hangi sunucular gönderebilir), DMARC (doğrulama başarısız olduğunda alıcılar ne yapmalı) ve bir seçici girerseniz DKIM açık anahtar kaydı.",
    faqQ2: "DKIM neden \"Test edilmedi\" görünüyor?",
    faqA2:
      "DKIM anahtarları <seçici>._domainkey.<alanadı> adresinde bulunur ve seçici adını gönderen belirler. Seçici bilinmeden kayıt bulunamaz — bu yüzden MailCheck, test etmeniz için bir seçici girmediğiniz sürece DKIM'in eksik olduğunu asla iddia etmez.",
    faqQ3: "MailCheck posta sunucuma bağlanıyor mu?",
    faqA3:
      "Hayır. MailCheck yalnızca DNS sorguları yapar. SMTP bağlantısı açmaz, test e-postası göndermez ve posta altyapınızla iletişim kurmaz.",
    faqQ4: "İyi bir hedef yapılandırma nasıl olmalı?",
    faqA4:
      "En az iki MX sunucusu, ~all veya -all ile biten ve 10 veya daha az sorgu içeren tek bir SPF kaydı ve p=quarantine ya da p=reject politikalı, rua rapor adresi olan bir DMARC kaydı.",
    faqQ5: "MailCheck ücretsiz mi?",
    faqA5:
      "Evet. MailCheck, WaweUp tarafından sunulan ücretsiz bir araçtır — kayıt yok, sınır yok, veri toplama yok.",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type DictKey = keyof (typeof dict)["en"];

export const FAQ_ITEMS: { q: DictKey; a: DictKey }[] = [
  { q: "faqQ1", a: "faqA1" },
  { q: "faqQ2", a: "faqA2" },
  { q: "faqQ3", a: "faqA3" },
  { q: "faqQ4", a: "faqA4" },
  { q: "faqQ5", a: "faqA5" },
];

export const PRIVACY_KEYS: DictKey[] = ["privacy1", "privacy2", "privacy3"];
