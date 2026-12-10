# Fortinet Dərsləri

FortiGate, FortiManager, FortiAnalyzer və digər Fortinet məhsulları üzrə Azərbaycan dilində pulsuz dərslər, FortiOS CLI arayışı və izahlı quiz.

**Kateqoriyalar:** FortiGate (16 dərs) · **NSE 4 / FCP — FortiGate Administrator (57 dərs)** · FortiManager və FortiAnalyzer (3) · Endpoint, Switch və Access (3) · Digər məhsullar və sertifikatlar (2). Cəmi 81 dərs, 480+ izahlı sual.

Müəllif: **Cavad Mikayil** — IT Director, IT Instructor, Network Security Engineer (PCNSA · FCP · Security+ · 2xCCNA · AZ-900).
Digər IT dərsləri: [Cavad Mikayil Təlim Portalı](https://portal.cavadmikayil.com/)

> Fortinet, FortiGate, FortiManager, FortiAnalyzer və digər məhsul adları Fortinet, Inc. şirkətinin ticarət nişanlarıdır.
> Bu sayt müstəqil təhsil resursudur və Fortinet ilə rəsmi əlaqəsi yoxdur.

## Struktur

```
index.html, quiz.html, cli.html, 404.html   build nəticəsi (mənbə: _dev/pages/)
lessons/*.html                               build nəticəsi (mənbə: _dev/lessons/)
assets/catalog.js        kateqoriyalar və dərslərin sırası
assets/questions.js      quiz sualları (hər dərsə ən azı 6)
assets/cli-data.js       FortiOS CLI arayışının məlumatı
assets/*.css, *.js       dizayn və brauzer skriptləri (inline script/style yoxdur — CSP)
_dev/build.py            build və yoxlama skripti
```

## Lokal işə salmaq

```bash
cd _dev && npm ci && cd ..      # bir dəfə (Tailwind CSS üçün)
python3 _dev/build.py           # səhifələri qurur və yoxlayır
python3 -m http.server 8000     # http://localhost:8000
```

## Yeni dərs

1. `_dev/lessons/<ad>.html` yaradın. Birinci sətir: `<!--PAGE title="..." icon="..." nav="bölmə-id:Ad|..."-->`, sonra `<section id="bölmə-id" class="section-card">` bölmələri, sonda `<!--END-->`.
   Mətndə ikon: `{{i:ikon-adı}}` (assets/icons.svg-dəki Lucide ikonları).
2. `assets/catalog.js`-də uyğun kateqoriyaya bir sətir əlavə edin (`href: "lessons/<ad>.html"`, unikal `quiz` açarı).
3. `assets/questions.js`-ə həmin açarla ən azı 6 sual yazın (ilk cavab düzgündür).
4. `python3 _dev/build.py` — sonda `yoxlama: problem yoxdur` görməlisiniz.

Yoxlama: kataloq ↔ mənbələr, quiz sualları (4 fərqli cavab, təkrarsız), ikonlar, daxili linklər və bölmə anchor-ları, emoji və inline script/style.

## Publish

`main` branch-a push → GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).
GitHub Actions (`.github/workflows/check.yml`) hər push-da build-in təkrar işlədiyini və yoxlamaların keçdiyini təsdiqləyir.
