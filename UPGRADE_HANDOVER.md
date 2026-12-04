# Telefon28Mobile upgrade handover

## Administrator quick guide (AZ)
- **Endirim:** Məhsullar → Redaktə et. Satış qiymətini və ondan böyük əvvəlki qiyməti daxil edin. Endirimi ləğv etmək üçün əvvəlki qiyməti silib saxlayın. Səbət yalnız satış qiymətindən istifadə edir.
- **Seçilmiş məhsullar:** Məhsul redaktorundakı Seçilmiş məhsullar düyməsi ana səhifədəki məhsul bölməsinə təsir edir.
- **Əsas slayder:** Mövcud məhsul redaktorunda Ana səhifə slayderində göstər düyməsini aktiv edin. Slayder bölməsində mövqeyi, aktivliyi və əlavə mətnləri dəyişə bilərsiniz. Silinmiş slayd avtomatik bərpa edilmir.
- **Yeni slayd:** Ana səhifə slayderi → Əlavə et → Məhsul → mövcud məhsulu seçin → önbaxışı yoxlayın → saxlayın. Fərdi banner üçün şəkil və istəyə bağlı mətn əlavə edin.
- **Kampaniya:** Kampaniyalar → Əlavə et. Şəkil, başlıq, keçid və tarixləri daxil edin. Tarixlər Bakı vaxtıdır. Hazır reklam şəkli üçün təsvir və düymə mətnini boş saxlayın: şəkil bütöv keçid kimi göstərilir. Landşaft şəkillər (məsələn 1600×700) tövsiyə olunur. Aktiv iki və daha çox kampaniya hər 3 saniyədən bir dəyişir; əsas slayder 5 saniyədir.
- **Trade-in:** Trade-in qiymətləri bölməsində brend, model, yaddaş və mağazanın təsdiqlədiyi maksimum dəyəri əlavə edin. Aktivləşdirin. Müraciətə bağlı qiymətləndirməni silmək mümkün olmadıqda onu deaktiv edin; tarixçə qorunur.
- **Kredit:** Kredit şərtləri bölməsində ay sayı, ümumi əlavə faiz və istəyə bağlı məbləğ hədlərini daxil edin. Şərtləri AZ/RU/EN dillərində yazın. Yalnız mağazanın təsdiqlədiyi real şərtləri aktivləşdirin.

## Safety and release state
Production data is not seeded from local data. Six 20261203 migrations are currently local-only. Legal drafts were explicitly approved by the owner on 2026-12-03. Final regression and production verification remain prerequisites; this document does not certify deployment.

## Read-only production baseline (2026-12-03)
155 products, all published; 364 images; 10 brands; 11 categories; 3 branches; 2 admin memberships; 6 requests; 279 analytics rows. Public WhatsApp: 994556002001. Counts may change through normal store activity.

## Evidence locations
Local screenshots under .vercel/qa-*.png (intentionally not committed). UPGRADE_CHECKPOINT.md records test milestones. LEGAL_CONTENT_REVIEW.md records the approved multilingual legal copy. Production-domain verification and final deployment are still pending.

## Release update
Application commit 6fc429e is deployed to the existing production project. All six migrations are applied, record preservation checks passed, and custom-domain smoke checks passed. Earlier pending-release notes above are superseded. See FINAL_ACCEPTANCE_REPORT.md for complete results and verified limitations.

## Son müştəri düzəlişləri — 2026-12-04
- İctimai məhsul qiymətlərində avtomatik endirim faizi göstərilmir. Köhnə/yeni qiymətlər, admin faiz önbaxışı və kredit faizləri qalır. Yüklənmiş reklam şəklində və ya yazılmış kampaniya mətnindəki faiz avtomatik silinmir.
- Kampaniya yalnız bir dəfə yaradılır: aktiv və tarixə uyğun kampaniyalar həm ana səhifədə, həm Kampaniyalar səhifəsində görünür. Tarixlər Bakı vaxtıdır; dayandırmaq üçün kampaniyanı deaktiv edin.
- Ayarlar → Ödəniş və çatdırılma: mağazanın təsdiqlədiyi Nağd/Kartla/Kartdan karta/Kredit üsullarını aktiv edin və saxlayın. İlkin vəziyyətdə hamısı bağlıdır.
- Eyni bölmədə Mağazadan götürmə və Bakı daxili çatdırılma aktivləşdirilir. Filiallar mövcud Filiallar bölməsindən götürülür. Müştəri filialı seçir; çatdırılmada ünvan və istəyə bağlı qeyd yazır.
- Bu seçimlər ödəniş emal etmir və kredit təsdiqi vermir. WhatsApp sorğusuna əlavə edilir; müştəri mesajı özü göndərir.
- Çatdırılma qiyməti avtomatik hesablanmır və pulsuz kimi göstərilmir: mağaza ilə dəqiqləşdirilir. Bu buraxılışda ayrıca çatdırılma haqqı ayarı yoxdur.
- Ünvan/qeyd saytın bazasında saxlanılmır və brauzer yaddaşında yalnız açıq sessiya üçün tutulur. Tam səhifə yenilənəndə yenidən daxil etmək lazımdır.
