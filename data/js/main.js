import { showPlaceModal, initModalEvents } from "./components/detailModal.js";
import { renderStatsPanel } from "./components/statsPanel.js";
import { initAddPlaceModal } from "./components/addPlaceModal.js";

const STORAGE_KEY = "mn_nature_places_v3";
const TRIP_KEY = "mn_nature_trip_v3";

let placesData = [];
let tripIds = new Set(JSON.parse(localStorage.getItem(TRIP_KEY) || "[]"));

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(placesData));
  localStorage.setItem(TRIP_KEY, JSON.stringify([...tripIds]));
}

async function initApp() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    placesData = JSON.parse(saved);
  } else {
    const res = await fetch("./data/places.json");
    placesData = await res.json();
    saveToStorage();
  }

  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="stats-container"></div>

    <div class="box">
      <div class="columns">
        <div class="column is-4">
          <label class="label">Хайлт (Нэр, Аймаг)</label>
          <input id="search-input" class="input is-primary" type="text" placeholder="Хайх...">
        </div>
        <div class="column is-3">
          <label class="label">Ангилал</label>
          <div class="select is-fullwidth is-primary">
            <select id="category-filter">
              <option value="ALL">Бүх ангилал</option>
              <option value="Нуур, усан сан">Нуур, усан сан</option>
              <option value="Уул, хад асга">Уул, хад асга</option>
              <option value="Говь, цөл">Говь, цөл</option>
              <option value="Мөнх цаст уул">Мөнх цаст уул</option>
              <option value="Галт уул, нуур">Галт уул, нуур</option>
              <option value="Тал хээр, ан амьтан">Тал хээр, ан амьтан</option>
            </select>
          </div>
        </div>
        <div class="column is-3">
          <label class="label">Эрэмбэлэх</label>
          <div class="select is-fullwidth">
            <select id="sort-select">
              <option value="DEFAULT">Үндсэн дараалал</option>
              <option value="DIST_ASC">Зай: Ойроос хол руу</option>
              <option value="DAYS_ASC">Хугацаа: Богиноос урт руу</option>
              <option value="ELEV_DESC">Өндөр: Өндрөөс нам руу</option>
            </select>
          </div>
        </div>
        <div class="column is-2 is-flex is-align-items-end">
          <button id="reset-btn" class="button is-light is-fullwidth">Анхны төлөв</button>
        </div>
      </div>
    </div>

    <div class="box">
      <table class="table is-fullwidth is-hoverable is-striped">
        <thead>
          <tr class="has-background-primary-dark">
            <th class="has-text-white">Маршрут</th>
            <th class="has-text-white">Код</th>
            <th class="has-text-white">Дурсгалт газрын нэр</th>
            <th class="has-text-white">Аймаг</th>
            <th class="has-text-white">Хугацаа</th>
            <th class="has-text-white">Зай (км)</th>
            <th class="has-text-white">Үйлдэл</th>
          </tr>
        </thead>
        <tbody id="places-tbody"></tbody>
      </table>
    </div>
  `;

  initModalEvents();
  initAddPlaceModal((newPlace) => {
    placesData.unshift(newPlace);
    tripIds.add(newPlace.id);
    saveToStorage();
    renderAll();
  });

  const searchInput = document.getElementById("search-input");
  const categoryFilter = document.getElementById("category-filter");
  const sortSelect = document.getElementById("sort-select");

  document.getElementById("reset-btn").addEventListener("click", async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TRIP_KEY);
    tripIds.clear();
    const res = await fetch("./data/places.json");
    placesData = await res.json();
    saveToStorage();
    renderAll();
  });

  function renderAll() {
    const query = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const sortBy = sortSelect.value;

    let filtered = placesData.filter((p) => {
      const matchText = p.name.toLowerCase().includes(query) || p.province.toLowerCase().includes(query);
      const matchCat = cat === "ALL" || p.category === cat;
      return matchText && matchCat;
    });

    if (sortBy === "DIST_ASC") filtered.sort((a, b) => a.distance_km - b.distance_km);
    if (sortBy === "DAYS_ASC") filtered.sort((a, b) => (a.days_needed || 1) - (b.days_needed || 1));
    if (sortBy === "ELEV_DESC") filtered.sort((a, b) => b.elevation_m - a.elevation_m);

    document.getElementById("stats-container").innerHTML = renderStatsPanel(placesData, tripIds);

    const tbody = document.getElementById("places-tbody");
    tbody.innerHTML = "";

    filtered.forEach((place) => {
      const inTrip = tripIds.has(place.id);
      const tr = document.createElement("tr");
      tr.style.cursor = "pointer";
      tr.innerHTML = `
        <td class="trip-cell">
          <button class="button is-small ${inTrip ? "is-info" : "is-light"}">
            ${inTrip ? "✓ Сонгосон" : "+ Нэмэх"}
          </button>
        </td>
        <td><strong>${place.id}</strong></td>
        <td class="has-text-primary-dark has-text-weight-semibold">${place.name}</td>
        <td>${place.province}</td>
        <td><span class="tag is-warning is-light">${place.days_needed || 2} хоног</span></td>
        <td>${place.distance_km} км</td>
        <td class="del-cell">
          <button class="button is-small is-danger is-light">Устгах</button>
        </td>
      `;

      tr.querySelector(".trip-cell button").addEventListener("click", (e) => {
        e.stopPropagation();
        if (tripIds.has(place.id)) tripIds.delete(place.id);
        else tripIds.add(place.id);
        saveToStorage();
        renderAll();
      });

      tr.querySelector(".del-cell button").addEventListener("click", (e) => {
        e.stopPropagation();
        placesData = placesData.filter((item) => item.id !== place.id);
        tripIds.delete(place.id);
        saveToStorage();
        renderAll();
      });

      tr.addEventListener("click", () => showPlaceModal(place));
      tbody.appendChild(tr);
    });
  }

  searchInput.addEventListener("input", renderAll);
  categoryFilter.addEventListener("change", renderAll);
  sortSelect.addEventListener("change", renderAll);
  renderAll();
}

window.addEventListener("DOMContentLoaded", initApp);