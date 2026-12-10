/**
 * Copy for the legal pages.
 *
 * Every sentence here has to be true of this build. It is an academic project:
 * it takes cash on delivery, stores what an order needs, and sends AI Doctor
 * messages to a language model. Nothing claims a legal team, encryption
 * guarantees or a certification that does not exist.
 */
export const legal = {
  privacy: {
    en: {
      kicker: 'Privacy',
      title: 'What this site does with your data',
      intro:
        'Greenify is a graduation project, not a trading company. This page says plainly what the site stores, why, and what it never does.',
      sections: [
        {
          heading: 'What is stored',
          body: [
            'An account holds your name, email address and a hashed password. The password itself is never stored and cannot be read back by anyone, including the administrators.',
            'An order holds the items you chose, the total, the delivery address you type at checkout and the phone number you give for it. There is no card data, because there is no card payment.',
            'Anything you send to the AI Doctor is stored as a message so the answer stays available to you.',
          ],
        },
        {
          heading: 'Why it is stored',
          body: [
            'To run the shop: to show your orders, to let a seller see the orders they have to fulfil, and to answer your plant questions. Nothing else.',
          ],
        },
        {
          heading: 'Payment',
          body: [
            'The only payment method in this build is cash on delivery, paid to the courier when the order arrives. No card number, expiry or security code is collected, transmitted or stored anywhere in the system.',
          ],
        },
        {
          heading: 'The AI Doctor',
          body: [
            'A question you send is passed to a language model to draft an answer. If no model is reachable, a built-in rule set answers instead. Do not send personal information to it; it only needs the plant and the symptom.',
          ],
        },
        {
          heading: 'What the site does not do',
          body: [
            'There are no advertising scripts and no third-party analytics or tracking on any page. Nothing you enter is sold, and nothing is shared with anyone outside the accounts that need it to fulfil an order.',
          ],
        },
        {
          heading: 'This is demo data',
          body: [
            'The catalogue, the sellers and the accounts are demonstration data for an academic submission. The database may be reset, which removes accounts and orders with it.',
          ],
        },
      ],
    },
    ar: {
      kicker: 'الخصوصية',
      title: 'ما يفعله هذا الموقع ببياناتك',
      intro:
        'جرينيفاي مشروع تخرّج وليس شركة تجارية. هذه الصفحة تقول بصراحة ما يخزّنه الموقع، ولماذا، وما لا يفعله أبداً.',
      sections: [
        {
          heading: 'ما الذي يُخزَّن',
          body: [
            'الحساب يحتفظ باسمك وبريدك الإلكتروني وكلمة مرور مشفّرة. كلمة المرور نفسها لا تُخزَّن ولا يستطيع أحد قراءتها، ولا حتى المسؤولون.',
            'الطلب يحتفظ بالأصناف التي اخترتها، والإجمالي، وعنوان التوصيل الذي تكتبه عند إتمام الطلب، ورقم الهاتف الذي تعطيه له. لا توجد بيانات بطاقة، لأن الدفع بالبطاقة غير موجود.',
            'ما ترسله إلى طبيب النبات يُخزَّن كرسالة حتى يظل الرد متاحاً لك.',
          ],
        },
        {
          heading: 'لماذا يُخزَّن',
          body: [
            'لتشغيل المتجر فقط: عرض طلباتك، وتمكين البائع من رؤية الطلبات التي عليه تجهيزها، والإجابة عن أسئلة نباتاتك. لا شيء غير ذلك.',
          ],
        },
        {
          heading: 'الدفع',
          body: [
            'طريقة الدفع الوحيدة في هذا الإصدار هي الدفع عند الاستلام نقداً للمندوب عند وصول الطلب. لا يُجمع رقم بطاقة ولا تاريخ انتهاء ولا رمز أمان، ولا يُرسَل ولا يُخزَّن في أي مكان في النظام.',
          ],
        },
        {
          heading: 'طبيب النبات',
          body: [
            'السؤال الذي ترسله يمرّ إلى نموذج لغوي لصياغة الرد، وإذا لم يتوفر النموذج يجيب نظام قواعد مدمج بدلاً منه. لا ترسل معلومات شخصية، فالمطلوب هو النبات والعَرَض فقط.',
          ],
        },
        {
          heading: 'ما لا يفعله الموقع',
          body: [
            'لا توجد نصوص إعلانية ولا أدوات تحليل أو تتبّع من جهات أخرى في أي صفحة. لا يُباع أي شيء تُدخله، ولا يُشارَك مع أي جهة خارج الحسابات التي تحتاجه لتنفيذ الطلب.',
          ],
        },
        {
          heading: 'هذه بيانات تجريبية',
          body: [
            'الكتالوج والبائعون والحسابات بيانات عرض لمشروع أكاديمي. قد تُعاد قاعدة البيانات إلى حالتها الأولى، فتُحذف معها الحسابات والطلبات.',
          ],
        },
      ],
    },
  },
  terms: {
    en: {
      kicker: 'Terms',
      title: 'What an order here means',
      intro:
        'These terms cover what happens when you order from Greenify: what you are buying, what you pay, how it reaches you, and what to do if something is wrong.',
      sections: [
        {
          heading: 'What Greenify is',
          body: [
            'Greenify is an online plant shop selling houseplants, plant medicines and care supplies in Egypt. Orders are placed on this site and paid for in cash when they arrive.',
          ],
        },
        {
          heading: 'Placing an order',
          body: [
            'Placing an order records the items, the total, the delivery address and the phone number you give. We use that number to reach you about the order.',
            'Payment is cash on delivery: you pay the courier when the order arrives. The site does not take card payments, and no card number, expiry or security code is collected, transmitted or stored anywhere.',
          ],
        },
        {
          heading: 'Prices and stock',
          body: [
            'Prices are in Egyptian pounds and cover the item only. Delivery is charged separately: 75 EGP per order in Cairo and Giza, free on orders of 1,500 EGP or more.',
            'Stock counts are kept by the shop. If an item you ordered turns out to be unavailable, we will contact you on the number you gave before the order is sent, and you can take a replacement or leave that item out.',
          ],
        },
        {
          heading: 'Delivery',
          body: [
            'We deliver in Cairo and Giza, within 2 to 5 working days of the order being confirmed. We deliver to the address you give at checkout, so please check the address and the phone number before you place the order.',
          ],
        },
        {
          heading: 'Returns and exchange',
          body: [
            'Plants are living things, so a return has to happen quickly. If a plant arrives damaged or is not what you ordered, contact us within 48 hours of delivery with a photo of the plant as it arrived, and we will replace it or refund it.',
            'Because of that, we cannot take back a plant that has been repotted, pruned, or kept beyond that window. Pots, soil and medicines can be returned unused, in their packaging, within 14 days.',
            'A refund on an order paid in cash is made in cash or by transfer, at the time we agree the return.',
          ],
        },
        {
          heading: 'Accounts',
          body: [
            'You are responsible for keeping your own login to yourself. If you think someone else has used your account, contact us and we will help you secure it.',
          ],
        },
        {
          heading: 'Plant advice',
          body: [
            'Care notes and AI Doctor answers are general guidance for houseplants in Egypt, not a guarantee. A plant is a living thing and conditions at home differ; use judgement before acting on any advice.',
          ],
        },
      ],
    },
    ar: {
      kicker: 'الشروط',
      title: 'ماذا يعني الطلب هنا',
      intro:
        'تغطي هذه الشروط ما يحدث عند الطلب من جرينيفاي: ما تشتريه، وما تدفعه، وكيف يصل إليك، وما تفعله إن كان هناك خطأ.',
      sections: [
        {
          heading: 'ما هو جرينيفاي',
          body: [
            'جرينيفاي متجر نباتات أونلاين يبيع نباتات المنزل ومستحضرات النبات ومستلزمات العناية في مصر. تُسجَّل الطلبات على هذا الموقع ويُدفع ثمنها نقدًا عند الاستلام.',
          ],
        },
        {
          heading: 'إتمام الطلب',
          body: [
            'إتمام الطلب يسجّل الأصناف والإجمالي وعنوان التوصيل ورقم الهاتف الذي تعطيه، ونستخدم هذا الرقم للتواصل معك بشأن الطلب.',
            'الدفع عند الاستلام: تدفع للمندوب عند وصول الطلب. الموقع لا يقبل الدفع بالبطاقة، ولا يُجمع أو يُرسَل أو يُخزَّن في النظام أي رقم بطاقة أو تاريخ انتهاء أو رمز تحقق.',
          ],
        },
        {
          heading: 'الأسعار والمخزون',
          body: [
            'الأسعار بالجنيه المصري وتشمل الصنف فقط. التوصيل يُحسب بشكل منفصل: 75 جنيهًا للطلب في القاهرة والجيزة، ومجاني للطلبات التي تبلغ 1,500 جنيه أو أكثر.',
            'أعداد المخزون محفوظة لدى المتجر. وإذا تبيّن أن صنفًا طلبته غير متاح، سنتواصل معك على الرقم الذي أعطيته قبل إرسال الطلب، ويمكنك اختيار بديل أو استبعاد هذا الصنف.',
          ],
        },
        {
          heading: 'التوصيل',
          body: [
            'نوصّل في القاهرة والجيزة، خلال 2 إلى 5 أيام عمل من تأكيد الطلب. التوصيل يتم إلى العنوان الذي تعطيه عند إتمام الطلب، فراجع العنوان ورقم الهاتف قبل الطلب.',
          ],
        },
        {
          heading: 'الاستبدال والاسترجاع',
          body: [
            'النباتات كائنات حيّة، فالإرجاع لا بد أن يكون سريعًا. إذا وصل النبات تالفًا أو مختلفًا عمّا طلبته، تواصل معنا خلال 48 ساعة من الاستلام مع صورة للنبات كما وصل، وسنستبدله أو نرد ثمنه.',
            'ولهذا لا يمكن استرجاع نبات أُعيدت زراعته في أصيص آخر، أو قُلمت أجزاؤه، أو مضى على استلامه أكثر من هذه المدة. الأصص والتربة والمستحضرات يمكن إرجاعها غير مستعملة وبعبوتها خلال 14 يومًا.',
            'يُردّ ثمن الطلب المدفوع نقدًا نقدًا أو بتحويل، في الوقت الذي نتفق فيه على الإرجاع.',
          ],
        },
        {
          heading: 'الحسابات',
          body: [
            'أنت مسؤول عن الحفاظ على بيانات دخولك. وإذا ظننت أن أحدًا استخدم حسابك، تواصل معنا وسنساعدك في تأمينه.',
          ],
        },
        {
          heading: 'نصائح النبات',
          body: [
            'ملاحظات العناية وإجابات طبيب النبات إرشاد عام لنباتات المنزل في مصر وليست ضمانًا. النبات كائن حيّ والظروف في كل بيت تختلف، فاستخدم حكمك قبل تنفيذ أي نصيحة.',
          ],
        },
      ],
    },
  },
  security: {
    en: {
      kicker: 'Security',
      title: 'How accounts are protected here',
      intro:
        'This page describes what the build actually does. It does not claim a certification, an audit or a guarantee that has not been made.',
      sections: [
        {
          heading: 'Passwords',
          body: [
            'Passwords are hashed with bcrypt before they are stored. The plain password is never written to the database and cannot be recovered from it.',
          ],
        },
        {
          heading: 'Sessions and roles',
          body: [
            'Signing in issues a token that the API checks on every request. Seller and admin pages are guarded on the client and on the server, and the last remaining administrator cannot be removed, so the platform cannot be locked out of its own administration.',
          ],
        },
        {
          heading: 'What is not claimed',
          body: [
            'There is no security certification, no external audit and no encryption-at-rest guarantee. This is a student project; treat it as one and do not enter data you would not put in a class demonstration.',
          ],
        },
        {
          heading: 'Reporting something',
          body: [
            'If you find a problem, use the support page and say what you did and what happened. It will be read by the team that built it.',
          ],
        },
      ],
    },
    ar: {
      kicker: 'الأمان',
      title: 'كيف تُحمى الحسابات هنا',
      intro:
        'هذه الصفحة تصف ما يفعله الإصدار فعلاً. لا تدّعي شهادة ولا تدقيقاً ولا ضماناً لم يُقدَّم.',
      sections: [
        {
          heading: 'كلمات المرور',
          body: [
            'تُشفَّر كلمات المرور بـ bcrypt قبل تخزينها. الكلمة نفسها لا تُكتب في قاعدة البيانات ولا يمكن استخراجها منها.',
          ],
        },
        {
          heading: 'الجلسات والأدوار',
          body: [
            'تسجيل الدخول يصدر رمزاً يتحقّق منه الخادم في كل طلب. صفحات البائع والمسؤول محمية في الواجهة وعلى الخادم، ولا يمكن حذف آخر مسؤول، حتى لا تُقفَل المنصة عن إدارتها.',
          ],
        },
        {
          heading: 'ما لا يُدَّعى',
          body: [
            'لا توجد شهادة أمان ولا تدقيق خارجي ولا ضمان لتشفير البيانات المخزّنة. هذا مشروع طلابي، فتعامل معه على هذا الأساس ولا تُدخل بيانات لا تضعها في عرض صفّي.',
          ],
        },
        {
          heading: 'الإبلاغ عن مشكلة',
          body: [
            'إذا وجدت مشكلة، استخدم صفحة الدعم واذكر ما فعلته وما حدث. سيقرأها الفريق الذي بنى المشروع.',
          ],
        },
      ],
    },
  },
};

export default legal;
