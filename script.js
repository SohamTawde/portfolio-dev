const revealItems = document.querySelectorAll(".reveal");
const meters = document.querySelectorAll(".meter i");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.14,
    rootMargin: "0px 0px -40px 0px"
  }
);

revealItems.forEach((item) => observer.observe(item));

meters.forEach((meter) => {
  const targetWidth = meter.style.width;
  meter.style.setProperty("--target-width", targetWidth);
  meter.style.width = "0";
  observer.observe(meter);
});

const meterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.style.getPropertyValue("--target-width");
        meterObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.35
  }
);

meters.forEach((meter) => meterObserver.observe(meter));
