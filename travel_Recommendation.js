const input = document.getElementById("searchInput");
const btnSearch = document.getElementById("btnSearch");
const btnReset = document.getElementById("btnReset");
const resultsEl = document.getElementById("results");

async function getData() {
  const response = await fetch("travel_recommendation_api.json");
  if (!response.ok) throw new Error("Error HTTP " + response.status);
  return response.json();
}

function normalize(text) {
  return text.toLowerCase().trim();
}

function searchRecommendations(data, keyword) {
  const k = normalize(keyword);
  if (!k) return [];

  // Playas
  if (["beach", "beaches", "playa", "playas"].includes(k)) return data.beaches;
  // Templos
  if (["temple", "temples", "templo", "templos"].includes(k))
    return data.temples;
  // Países / ciudades
  if (
    ["country", "countries", "pais", "país", "paises", "países"].includes(k)
  ) {
    return data.countries.flatMap((c) => c.cities);
  }
  // Nombre de un país (coincidencia parcial)
  const countryMatches = data.countries.filter((c) =>
    normalize(c.name).includes(k),
  );
  if (countryMatches.length) return countryMatches.flatMap((c) => c.cities);

  // Coincidencia por nombre en cualquier destino
  const all = [
    ...data.countries.flatMap((c) => c.cities),
    ...data.temples,
    ...data.beaches,
  ];
  return all.filter((p) => normalize(p.name).includes(k));
}

// Zonas horarias por ciudad (el JSON no las incluye)
const TIME_ZONES = {
  "Sydney, Australia": "Australia/Sydney",
  "Melbourne, Australia": "Australia/Melbourne",
  "Tokyo, Japan": "Asia/Tokyo",
  "Kyoto, Japan": "Asia/Tokyo",
  "Rio de Janeiro, Brazil": "America/Sao_Paulo",
  "São Paulo, Brazil": "America/Sao_Paulo",
};

function getLocalTime(timeZone) {
  const options = {
    timeZone,
    hour12: true,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  };
  return new Date().toLocaleTimeString("en-US", options);
}

function showResults(items) {
  resultsEl.innerHTML = "";
  if (!items.length) {
    resultsEl.innerHTML =
      '<p class="msg">No se encontraron resultados. Prueba con "beach", "temple" o "country".</p>';
    return;
  }
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "result-card";
    card.innerHTML = `
      <img src="${item.imageUrl}" alt="${item.name}">
      <div class="info">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        ${TIME_ZONES[item.name] ? `<p class="time">Hora local: ${getLocalTime(TIME_ZONES[item.name])}</p>` : ""}
        <button>Visitar</button>
      </div>`;
    resultsEl.appendChild(card);
  });
}

async function handleSearch() {
  try {
    const data = await getData();
    const results = searchRecommendations(data, input.value);
    console.log('Resultados para "' + input.value + '":', results);
    showResults(results);
  } catch (err) {
    console.error(err);
    resultsEl.innerHTML = '<p class="msg">No se pudieron cargar los datos.</p>';
  }
}

function resetResults() {
  input.value = "";
  resultsEl.innerHTML = "";
}

btnSearch.addEventListener("click", handleSearch);
btnReset.addEventListener("click", resetResults);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});
