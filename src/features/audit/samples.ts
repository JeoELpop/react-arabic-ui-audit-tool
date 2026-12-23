const SAMPLE_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3Crect width='320' height='160' fill='%230f766e'/%3E%3Cpath d='M120 48h80v64h-80z' fill='%23ccfbf1'/%3E%3C/svg%3E";

export const SAMPLE_BAD = `<div style="text-align:left; margin-left:24px; letter-spacing:2px; font-family:Arial">
  <h1>مرحباً بك في المتجر</h1>
  <p>السعر 1500 جنيه لمنتج iPhone 15 Pro اليوم!</p>
  <img src="${SAMPLE_IMAGE}">
  <input type="text" placeholder="ابحث عن منتج">
  <button><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
  <span class="arrow-right">التالي</span>
</div>`;

export const SAMPLE_GOOD = `<section lang="ar" dir="rtl" style="text-align:start; margin-inline-start:24px; font-family:'IBM Plex Sans Arabic', system-ui; line-height:1.7">
  <h1>مرحباً بك في المتجر</h1>
  <p>السعر 1500 جنيه لمنتج <bdi>iPhone 15 Pro</bdi> اليوم!</p>
  <img src="${SAMPLE_IMAGE}" alt="صورة الهاتف">
  <label for="search">ابحث عن منتج</label>
  <input id="search" type="text" placeholder="مثال: هاتف">
  <button aria-label="التالي">التالي</button>
</section>`;

export const SAMPLE_REACT_BAD = `export default function Card(){
 return <div className="ml-4 pl-2 text-left tracking-wide uppercase">
  <h1>مرحباً بك في المتجر</h1>
  <p>السعر 1500 جنيه لمنتج iPhone 15 Pro</p>
  <img src="${SAMPLE_IMAGE}" />
  <input placeholder="ابحث عن منتج" />
  <div className="flex space-x-4"><span>التالي</span><span>السابق</span></div>
 </div>;
}`;
export const SAMPLE_REACT_GOOD = `export default function Card(){
 return <section lang="ar" dir="rtl" className="ms-4 ps-2 text-start">
  <h1>مرحباً بك في المتجر</h1>
  <p>السعر 1500 جنيه لمنتج <bdi>iPhone 15 Pro</bdi></p>
  <img src="${SAMPLE_IMAGE}" alt="صورة الهاتف" />
  <label htmlFor="search">ابحث عن منتج</label>
  <input id="search" placeholder="مثال: هاتف" />
  <div className="flex gap-4"><span>التالي</span><span>السابق</span></div>
 </section>;
}`;
export const SAMPLE_CSS_BAD = `.card{margin-left:24px;padding-right:16px;text-align:left;letter-spacing:2px;font-family:Arial}
.title{float:right}`;
export const SAMPLE_CSS_GOOD = `.card{margin-inline-start:24px;padding-inline-end:16px;text-align:start;font-family:'IBM Plex Sans Arabic',system-ui;line-height:1.7}
.title{float:inline-start}`;
