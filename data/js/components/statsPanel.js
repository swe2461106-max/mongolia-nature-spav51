export function renderStatsPanel(filteredPlaces, tripIds) {
  const total = filteredPlaces.length;
  const tripPlaces = filteredPlaces.filter((p) => tripIds.has(p.id));
  const totalTripDays = tripPlaces.reduce((sum, p) => sum + (p.days_needed || 1), 0);
  const totalTripKm = tripPlaces.reduce((sum, p) => sum + p.distance_km, 0);

  return `
    <div class="columns is-multiline mb-4">
      <div class="column is-3">
        <div class="box has-background-white has-text-centered py-4">
          <p class="heading">Нийт бүртгэлтэй газар</p>
          <p class="title is-4 has-text-primary-dark">${total} газар</p>
        </div>
      </div>
      <div class="column is-3">
        <div class="box has-background-info-light has-text-centered py-4">
          <p class="heading">Маршрутад сонгосон</p>
          <p class="title is-4 has-text-info-dark">${tripPlaces.length} чиглэл</p>
        </div>
      </div>
      <div class="column is-3">
        <div class="box has-background-warning-light has-text-centered py-4">
          <p class="heading">Нийт аялах хоног</p>
          <p class="title is-4 has-text-warning-dark">${totalTripDays} хоног</p>
        </div>
      </div>
      <div class="column is-3">
        <div class="box has-background-success-light has-text-centered py-4">
          <p class="heading">Нийт туулах зам</p>
          <p class="title is-4 has-text-success-dark">${totalTripKm.toLocaleString()} км</p>
        </div>
      </div>
    </div>
  `;
}