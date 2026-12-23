export const SAMPLE_BAD = `<div style="text-align:left; margin-left:24px; letter-spacing:2px; font-family:Arial">
  <h1>مرحباً بك في المتجر</h1>
  <p>السعر 1500 جنيه لمنتج iPhone 15 Pro اليوم!</p>
  <img src="phone.jpg">
  <input type="text" placeholder="ابحث عن منتج">
  <button><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
  <span class="arrow-right">التالي</span>
</div>`;

export const SAMPLE_GOOD = `<section lang="ar" dir="rtl" style="text-align:start; margin-inline-start:24px; font-family:'IBM Plex Sans Arabic', system-ui; line-height:1.7">
  <h1>مرحباً بك في المتجر</h1>
  <p>السعر 1500 جنيه لمنتج <bdi>iPhone 15 Pro</bdi> اليوم!</p>
  <img src="phone.jpg" alt="صورة الهاتف">
  <label for="search">ابحث عن منتج</label>
  <input id="search" type="text" placeholder="مثال: هاتف">
  <button aria-label="التالي">التالي</button>
</section>`;
