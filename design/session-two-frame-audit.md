# Session Two frame disposition

Each line records the editorial decision for one state of the preceding edition. A retired state redirects to the nearest useful current location. Its text and presenter notes are absent from the executable curriculum. The implementation report gives the ownership and teaching purpose of the destinations.

| Previous address | Previous teaching state | Editorial decision | Current destination |
|---|---|---|---|
| `session-2-review.0` | در هفتهٔ ۵۲ چند نفر هنوز بازداشت نشده بودند؟ | Rewrite | `session-2-review` |
| `session-2-review.1` | از دو گروه به دو نمونه | Rewrite | `session-2-review.1` |
| `ch5.0` | مدل رگرسیون کاکس | Rewrite | `ch5` |
| `cox-outline.0` | نقشهٔ بخش پنجم | Merge | `session-2-review.1` |
| `adjustment.0` | تحصیلات و یافتن شغل | Integrate | `adjustment` |
| `adjustment.1` | دو گروه مشاهده‌شده | Move | `session-2-review` |
| `adjustment.2` | دو نمونه با سایر ویژگی‌های یکسان | Merge | `adjustment.1` |
| `adjustment.3` | از کاپلان–مایر تا کاکس | Move | `cox-history` |
| `cox-data.0` | هر سطر، یک فرد | Move | `rossi-verify.1` |
| `cox-data.1` | متغیرهای توضیحی | Merge | `adjustment.1` |
| `cox-data.2` | ویژگی‌های فرد اول | Move | `rossi-verify.1` |
| `cox.0` | زمان و ویژگی‌های فرد | Rewrite | `cox-baseline` |
| `cox.1` | مخاطره پایه | Merge | `cox-baseline` |
| `cox.2` | خواندن نماد مخاطره پایه | Integrate | `cox-baseline` |
| `cox.3` | تغییر مخاطره بر اساس ویژگی‌های فرد | Merge | `cox-coefficient` |
| `cox.4` | متغیرهای توضیحی در مدل کاکس | Merge | `adjustment` |
| `cox.5` | ضریب رگرسیون | Rewrite | `cox-coefficient.1` |
| `cox.6` | از ضریب رگرسیون تا ضریب تغییر مخاطره | Merge | `cox-coefficient.1` |
| `cox.7` | از مقدار ویژگی تا مخاطرهٔ فرد | Merge | `cox-coefficient` |
| `cox.8` | مدل کاکس با یک متغیر توضیحی | Merge | `cox.1` |
| `cox.9` | مدل کاکس با چند متغیر توضیحی | Rewrite | `cox` |
| `cox.10` | هر ویژگی ضریب خودش را دارد | Retire | `cox.1` |
| `cox.11` | بازگشت به دو جزء مدل | Integrate | `cox.1` |
| `hr.0` | کدام ارتفاع را بر کدام ارتفاع تقسیم می‌کنیم؟ | Integrate | `hr` |
| `hr.1` | زمان و نسبت را تغییر دهید | Merge | `ph` |
| `hr.2` | رویداد و مرجع به نسبت معنا می‌دهند | Merge | `hr` |
| `ph.0` | هفتهٔ بیستم | Merge | `ph` |
| `ph.1` | هفتهٔ چهلم | Merge | `ph` |
| `ph.2` | اگر شکل مخاطرهٔ پایه عوض شود چه می‌شود؟ | Integrate | `ph` |
| `partial.0` | ضرایب را از چه اطلاعاتی برآورد می‌کنیم؟ | Rewrite | `partial` |
| `partial.1` | یک رویداد، سه فرد در معرض خطر | Rewrite | `partial` |
| `partial.2` | رویداد اول برای C ثبت شد | Merge | `partial.1` |
| `partial.3` | چرا شکل مخاطره پایه لازم نشد؟ | Merge | `partial.1` |
| `partial.4` | رویداد دوم برای B ثبت شد | Integrate | `partial.1` |
| `partial.5` | کدام ضرایب با ترتیب مشاهده‌شده سازگارترند؟ | Rewrite | `partial.2` |
| `partial.6` | کدام ضریب ترتیب رویدادها را بهتر توضیح می‌دهد؟ | Merge | `partial.2` |
| `cox-family.0` | دو راه برای توصیف بقا | Merge | `cox-family` |
| `cox-family.1` | دو بخش با نقش‌های متفاوت | Rewrite | `cox-family` |
| `contrast.0` | تخصیص کمک مالی، با ثابت‌بودن سایر متغیرها | Move | `forest` |
| `contrast.1` | یک محکومیت بیشتر یا سه محکومیت بیشتر؟ | Move | `forest.1` |
| `contrast.2` | بازگشت به پرسش کمک مالی | Move | `rossi-cox.1` |
| `contrast.3` | برآورد ما چقدر دقیق است؟ | Move | `forest` |
| `conditional-survival.0` | برای پیش‌بینی بقا چه چیزی کم داریم؟ | Integrate | `conditional-survival` |
| `conditional-survival.1` | از میزان مخاطره تجمعی تا احتمال بقا | Merge | `conditional-survival.1` |
| `conditional-survival.2` | یک نشانگر برای دو نمودار | Retire | `ph` |
| `conditional-survival.3` | بازگشت به دو نمونهٔ مطالعهٔ رُسی | Move | `adjusted-curves.1` |
| `conditional-survival.4` | با دو برابر شدن مخاطره، بقا چقدر می‌شود؟ | Rewrite | `conditional-survival.1` |
| `nonph.0` | اگر نسبت در طول پیگیری تغییر کند | Merge | `ph.1` |
| `cox-diagnostics.0` | آیا فاصله روی مقیاس تبدیل‌شده ثابت می‌ماند؟ | Retire | `residual-pattern` |
| `cox-diagnostics.1` | باقی‌مانده‌های شونفلد | Move | `schoenfeld.1` |
| `cox-diagnostics.2` | آیا اختلاف‌ها با گذشت هفته‌ها الگو پیدا می‌کنند؟ | Move | `ph-code.1` |
| `cox-diagnostics.3` | شواهد برای کدام متغیر قوی‌تر است؟ | Move | `ph-code.1` |
| `cox-practice.0` | از شروع بیکاری تا نخستین شغل | Rewrite | `cox-practice` |
| `cox-practice.1` | پاسخ مدل فرضی | Integrate | `cox-practice.1` |
| `cox-practice.2` | از عدد تا تفسیر | Retire | `final-report` |
| `cox-practice.3` | نسبت مخاطره و احتمال یک‌ساله | Retire | `cox-practice.1` |
| `cox-practice.4` | ساختار مدل و اعتبار مقایسه | Retire | `cox-family` |
| `cox-practice.5` | جمع‌بندی مدل رگرسیون کاکس | Merge | `cox-practice.1` |
| `ch6.0` | مدل‌های پارامتری تحلیل بقا | Rewrite | `ch6` |
| `families.0` | هر زمان انتظار چه چیزی دربارهٔ توزیع می‌گوید؟ | Merge | `families` |
| `families.1` | از میزان ثابت تا تغییر میزان در طول پیگیری | Integrate | `families` |
| `log-families.0` | مخاطره می‌تواند ابتدا بالا برود و سپس پایین بیاید | Integrate | `log-families` |
| `weibull.0` | شکل توزیع چه چیزی را تغییر می‌دهد؟ | Merge | `weibull` |
| `weibull.1` | مقیاس، ساعت مدل را تنظیم می‌کند | Merge | `weibull` |
| `weibull.2` | پارامتر شکل چگونه رفتار مخاطره را تغییر می‌دهد؟ | Integrate | `weibull` |
| `censored-likelihood.0` | دو نفر تا چه زمانی به ما اطلاعات می‌دهند؟ | Merge | `censored-likelihood` |
| `censored-likelihood.1` | ارتفاع چگالی و مساحت دنباله | Integrate | `censored-likelihood` |
| `censored-likelihood.2` | داده‌ها کدام مقدار پارامتر را بیشتر حمایت می‌کنند؟ | Rewrite | `censored-likelihood.1` |
| `param-ph.0` | اگر خودِ میزان پایه را هم مدل کنیم | Rewrite | `param-ph` |
| `aft.0` | انتظار چهارماهه به شش ماه می‌رسد | Merge | `aft` |
| `aft.1` | مدل زمان شتابیده محور زمان را کشیده یا فشرده می‌کند | Integrate | `aft` |
| `aft.2` | از کشیدگی افقی تا معادلهٔ زمان | Rewrite | `aft.3` |
| `weibull-dual.0` | همان دو منحنی، دو مقایسه | Retire conversion | `aft.1` |
| `criteria.0` | آیا یک پارامتر دیگر ارزش دارد؟ | Integrate | `criteria` |
| `criteria.1` | معیارهای اطلاعاتی برازش و تعداد پارامترها را با هم می‌سنجند | Rewrite | `criteria.1` |
| `param-practice.0` | زمان انتظار یا میزان لحظه‌ای؟ | Retired | `param-extrapolation.1` |
| `param-practice.1` | مدل را با پرسش انتخاب کنید | Retired | `param-extrapolation.1` |
| `break-2.0` | تنفس جلسهٔ دوم | Integrate | `break-2` |
| `ch7.0` | ارزیابی مدل‌ها و ملاحظات تحلیلی | Rewrite | `ch7` |
| `schoenfeld.0` | در میان چه کسانی رویداد را انتظار داشتیم؟ | Integrate | `schoenfeld` |
| `schoenfeld.1` | اختلاف مشاهده و انتظار | Integrate | `schoenfeld.1` |
| `schoenfeld.2` | آیا اختلاف‌ها در طول هفته‌ها الگو دارند؟ | Move | `residual-pattern` |
| `diagnoses.0` | کدام بخش مدل را باید تغییر دهیم؟ | Merge | `diagnoses` |
| `diagnoses.1` | نوع نقض فرض، بازنگری مدل را تعیین می‌کند | Rewrite | `diagnoses` |
| `mixture.0` | چه کسانی دیرتر در گروه باقی می‌مانند؟ | Merge | `mixture` |
| `mixture.1` | ترکیب افرادِ باقی‌مانده با گذشت زمان عوض می‌شود | Integrate | `mixture` |
| `shared-frailty.0` | چه چیزی افراد یک مرکز را شبیه می‌کند؟ | Merge | `shared-frailty` |
| `shared-frailty.1` | یک اثر تصادفی مشترک وابستگی درون خوشه را مدل می‌کند | Rewrite | `shared-frailty` |
| `timedep.0` | آموزش از کدام ماه شروع شد؟ | Integrate | `timedep` |
| `timedep.1` | زمان پیش از آموزش را به چه کسی نسبت دادیم؟ | Merge | `timedep` |
| `counting.0` | یک شناسه، دو بازهٔ پیگیری | Retire | `timedep` |
| `counting.1` | از خط زمان به دو ردیف | Integrate | `counting` |
| `counting.2` | زمان چه چیزی را تغییر داده است؟ | Rewrite | `counting.1` |
| `fit-accuracy.0` | آیا رتبه‌بندی درست برای پیش‌بینی احتمال کافی است؟ | Integrate | `fit-accuracy` |
| `fit-accuracy.1` | تفکیک و کالیبراسیون دو ویژگی جداگانهٔ پیش‌بینی‌اند | Merge | `fit-accuracy.1` |
| `fit-accuracy.2` | ارزیابی روی چه داده‌ای انجام شده است؟ | Rewrite | `fit-accuracy.1` |
| `causal.0` | برای یک گزارش علّی چه اطلاعاتی کم داریم؟ | Rewrite | `causal` |
| `causal.1` | طرح، زمان و فرض مدل | Integrate | `causal.1` |
| `ch8.0` | کارگاه عملی دوم | Rewrite | `ch8` |
| `rossi-cox.0` | داده برای کدام پرسش آماده است؟ | Move | `rossi-verify.1` |
| `rossi-cox.1` | ابتدا فقط تخصیص کمک مالی را وارد کنید | Merge | `rossi-cox` |
| `rossi-cox.2` | سپس هفت ویژگی را در یک مدل بگنجانید | Integrate | `rossi-cox` |
| `rossi-cox.3` | دو برازش، دو مقایسه | Integrate | `rossi-cox.1` |
| `forest.0` | یک ضریب چگونه به یک نقطه تبدیل می‌شود؟ | Integrate | `forest` |
| `forest.1` | همان مقیاس برای هفت متغیر | Integrate | `forest.1` |
| `ph-code.0` | آیا یک ضریب در تمام ۵۲ هفته کافی است؟ | Retire | `ph-code.1` |
| `ph-code.1` | فرض تناسب مخاطرات را چگونه بررسی می‌کنیم؟ | Integrate | `ph-code` |
| `ph-code.2` | برای سابقهٔ کار چه الگویی می‌بینیم؟ | Merge | `ph-code.1` |
| `ph-results.0` | برای کدام ویژگی شواهد روند داریم؟ | Merge | `ph-code.1` |
| `ph-results.1` | بازنگری مدل بر اساس سابقهٔ کار | Integrate | `ph-results` |
| `ph-results.2` | بعد از لایه‌بندی چه عوض شد؟ | Integrate | `ph-results.1` |
| `adjusted-curves.0` | دو نمونه را پیش از رسم مشخص کنید | Merge | `adjusted-curves` |
| `adjusted-curves.1` | برای دو نمونهٔ یکسان، پیش‌بینی‌ها را در یک افق بخوانید | Integrate | `adjusted-curves.1` |
| `adjusted-curves.2` | چرا ارتفاع این دو منحنی با کاپلان–مایر فرق دارد؟ | Merge | `adjusted-curves.1` |
| `aft-code.0` | کدام پرسش دربارهٔ طول انتظار است؟ | Retire | `aft-code` |
| `aft-code.1` | برازش وایبل در مقیاس زمان چه تفسیری می‌دهد؟ | Rewrite | `aft-code` |
| `aft-code.2` | کمک مالی و چندک‌های زمان تا بازداشت | Integrate | `aft-code.1` |
| `aic-fit.0` | وایبل و لگ‌لجستیک در این داده برازش نزدیکی دارند | Integrate | `aic-fit` |
| `aic-fit.1` | دو مدل اول تقریباً هم‌امتیازند | Merge | `aic-fit` |
| `prediction-check.0` | پیش‌بینی یک‌ساله در چهار مدل نزدیک است | Integrate | `prediction-check` |
| `prediction-check.1` | اگر افق را دو سال قرار دهیم چه می‌شود؟ | Integrate | `prediction-check.1` |
| `prediction-check.2` | کدام میانه‌ها بیرون از پیگیری‌اند؟ | Merge | `prediction-check.1` |
| `final-report.0` | یک گزارش برای همکار پژوهشگر بنویسید | Integrate | `final-report` |
| `final-report.1` | نمونهٔ گزارش · مطالعه و رابطهٔ شرطی | Merge | `final-report.1` |
| `final-report.2` | نمونهٔ گزارش · پیش‌بینی و محدودیت | Merge | `final-report.1` |
| `session-2-summary.0` | از یک پرسش، سه نوع عدد ساختیم | Retire | `session-2-summary` |
| `conclusion.0` | از مشاهدهٔ ناتمام تا گزارش پژوهش | Rewrite | `conclusion` |
| `conclusion.1` | انتقال به مسئله‌ای تازه | Integrate | `conclusion.1` |
