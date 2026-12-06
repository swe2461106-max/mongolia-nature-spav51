export function showPlaceModal(place) {
  const modal = document.getElementById("detail-modal");
  document.getElementById("modal-title").textContent = `${place.id} — ${place.name}`;
  document.getElementById("modal-body").innerHTML = `
    <div class="content">
      <div class="tags mb-3">
        <span class="tag is-primary is-medium">${place.province}</span>
        <span class="tag is-dark is-medium">${place.category}</span>
        <span class="tag is-warning is-medium">Санал болгох хугацаа: ${place.days_needed || 2} хоног</span>
      </div>
      <p><strong>Улаанбаатараас алслагдсан зай:</strong> ${place.distance_km} км | <strong>Өндөр:</strong> ${place.elevation_m} м</p>
      <hr>
      <p>${place.description}</p>
    </div>
  `;
  modal.classList.add("is-active");
}

export function initModalEvents() {
  const modal = document.getElementById("detail-modal");
  const closeFn = () => modal.classList.remove("is-active");
  document.getElementById("modal-close").addEventListener("click", closeFn);
  document.getElementById("modal-ok").addEventListener("click", closeFn);
  modal.querySelector(".modal-background").addEventListener("click", closeFn);
}