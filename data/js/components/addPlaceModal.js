export function initAddPlaceModal(onAddCallback) {
  const modal = document.getElementById("add-modal");
  const openBtn = document.getElementById("open-add-btn");
  const closeBtn = document.getElementById("add-modal-close");
  const form = document.getElementById("add-place-form");

  const closeFn = () => modal.classList.remove("is-active");
  openBtn.addEventListener("click", () => modal.classList.add("is-active"));
  closeBtn.addEventListener("click", closeFn);
  modal.querySelector(".modal-background").addEventListener("click", closeFn);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const newPlace = {
      id: "NP-" + String(Date.now()).slice(-3),
      name: document.getElementById("new-name").value.trim(),
      province: document.getElementById("new-province").value.trim(),
      category: document.getElementById("new-category").value,
      distance_km: Number(document.getElementById("new-distance").value),
      elevation_m: Number(document.getElementById("new-elevation").value),
      days_needed: Number(document.getElementById("new-days").value),
      area_ha: 100000,
      description: document.getElementById("new-desc").value.trim(),
      isCustom: true
    };
    onAddCallback(newPlace);
    form.reset();
    closeFn();
  });
}