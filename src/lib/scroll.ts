"use client";

/**
 * Cuộn mềm tới phần vừa được chọn (bài học, thẻ từ...) để bé thấy ngay nội dung mới.
 * Nếu phần đó đã nằm gọn trong màn hình thì không cuộn.
 */
export function scrollToSection(el: HTMLElement | null, offset = 12): void {
  if (!el || typeof window === "undefined") return;
  // Chừa chỗ cho thanh menu dính trên đầu trang
  // Thanh menu chỉ dính trên màn hình rộng (lớp "sm:sticky"), nên kiểm tra kiểu hiển thị thật
  const header = document.querySelector<HTMLElement>("header");
  const sticky = header ? ["sticky", "fixed"].includes(window.getComputedStyle(header).position) : false;
  const headerBottom = header && sticky ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  offset += headerBottom;
  const rect = el.getBoundingClientRect();
  const fullyVisible = rect.top >= headerBottom && rect.top < window.innerHeight * 0.4;
  if (fullyVisible) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: Math.max(0, window.scrollY + rect.top - offset),
    behavior: reduce ? "auto" : "smooth",
  });
}

/** Chờ React vẽ xong nội dung mới rồi mới cuộn */
export function scrollToSectionSoon(getEl: () => HTMLElement | null, offset = 12): void {
  if (typeof window === "undefined") return;
  window.requestAnimationFrame(() =>
    window.requestAnimationFrame(() => scrollToSection(getEl(), offset))
  );
}
