const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");  // RÉGLAGES COMMUNS · Préférence de mouvement pour les graphiques 1 et 2.

const drinks = [  // Palette et clés utilisées dans les données Defra.
  { key: "beerLager", label: "Beer + Lager", color: "#a07513" },
  { key: "beer", label: "Beer", color: "#c2a14c", fadeInAll: true },
  { key: "lager", label: "Lager", color: "#b49a28", fadeInAll: true },
  { key: "wine", label: "Wine & Champagne", color: "#8c2349" },
  { key: "cider", label: "Cider & Perry", color: "#ffcd57" },
  { key: "spirits", label: "Spirits", color: "#dc851a" },
  { key: "other", label: "Other Alcohol", color: "#f9f1bb" },
];
const beerKeys = ["beerLager", "beer", "lager"];
const numberFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });  // Une décimale au maximum, au format britannique.
const formatPercent = value => numberFormat.format(value) + "%";
const formatVolume = value => numberFormat.format(value) + " mL";
const percentTooltip = ({ dataset, parsed }) => dataset.label + ": " + formatPercent(parsed.y);

function renderChartLegend(container, entries) {  // Construit la légende HTML sous le canvas, en dehors des axes.
  container.replaceChildren(...entries.map(({ label, color }) => {
    const item = document.createElement("li");
    item.textContent = label;
    item.style.setProperty("--line-color", color);  // Le CSS utilise cette couleur pour le trait de légende.
    return item;
  }));
}

const periodAxis = {  // Axe des périodes partagé par les graphiques 1 et 3.
  position: "bottom",
  grid: { display: false },
  ticks: {
    autoSkip: false,
    maxRotation: 0,
    callback(value, index) {  // Espace les libellés selon la largeur du graphique.
      const last = this.getLabels().length - 1;
      const interval = this.chart.width < 460 ? 10 : 5;
      const show = index === last || (index % interval === 0 && last - index >= interval / 2);
      return show ? this.getLabelForValue(value) : null;  // Masque des libellés, tout en conservant les points correspondants.
    },
  },
};

function initHomeChart() {  // ──────── GRAPHIQUE 1 · Achats pour le domicile ────────
  const beerButton = document.getElementById("show-beer");
  const allButton = document.getElementById("show-all");
  const legend = document.getElementById("trend-legend");

  let showingAll = false;  // Commence dans la vue Beer & Lager.

  function isDrinkVisible({ key }) {  // Détermine quelles boissons apparaissent dans la légende et l’infobulle.
    return showingAll || beerKeys.includes(key);
  }

  function lineColor(drink) {  // Calcule la couleur selon la vue active.
    if (!isDrinkVisible(drink)) return drink.color + "00";  // 00 rend les séries hors de la vue entièrement transparentes.
    return showingAll && drink.fadeInAll ? drink.color + "6b" : drink.color;  // 6b réduit l’opacité de Beer et Lager à environ 42 %.
  }

  function updateHomeLegend() {  // Rafraîchit la légende à partir des séries visibles.
    const entries = drinks.filter(isDrinkVisible).map(drink => ({
      label: drink.label,
      color: lineColor(drink),
    }));
    renderChartLegend(legend, entries);
  }

  const homeChart = new Chart(document.getElementById("trend"), {  // Crée les courbes à partir de l’historique des achats à domicile.
    type: "line",
    data: {
      labels: homeDrinksHistory.map(({ period }) => period),
      datasets: drinks.map(drink => {
        const color = () => lineColor(drink);  // Chart.js relit cette couleur à chaque mise à jour.

        return {
          label: drink.label,
          data: homeDrinksHistory.map(row => row[drink.key]),
          borderColor: color,
          backgroundColor: color,
          borderWidth: drink.key === "beerLager" ? 3 : 2,
          pointRadius: 0,
        };
      }),
    },
    options: {
      animation: { duration: 0 },
      transitions: {
        drinkView: {  // Transition de couleur réservée au changement de vue.
          animations: { colors: { duration: 260, easing: "easeInOutQuad" } },
        },
      },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          filter: ({ datasetIndex }) => isDrinkVisible(drinks[datasetIndex]),
          callbacks: {
            label: percentTooltip,
          },
        },
      },
      scales: {
        x: periodAxis,
        y: {
          min: 0,
          max: 60,  // Échelle fixe en pourcentage pour comparer les deux vues.
          ticks: { stepSize: 10, callback: formatPercent },
          grid: {
            color: ({ tick }) => tick?.value === 50 ? "#77716b" : "rgba(0, 0, 0, 0.10)",
            lineWidth: ({ tick }) => tick?.value === 50 ? 2 : 1,  // Souligne le seuil de 50 %.
          },
        },
      },
    },
  });

  function setDrinkView(showAll) {  // Met à jour l’opacité des courbes, la légende et l’état des boutons.
    if (showAll === showingAll) return;
    showingAll = showAll;

    homeChart.update(reducedMotion.matches ? "none" : "drinkView");  // Applique le fondu si les animations sont autorisées.
    updateHomeLegend();

    beerButton.setAttribute("aria-pressed", String(!showAll));
    allButton.setAttribute("aria-pressed", String(showAll));
  }

  updateHomeLegend();
  beerButton.addEventListener("click", () => setDrinkView(false));
  allButton.addEventListener("click", () => setDrinkView(true));
}

function initBasketChart() {  // ──────── GRAPHIQUE 2 · Volumes et verres ────────
  const basketPlot = document.getElementById("basket-plot");
  const basketButton = document.getElementById("toggle-basket");
  const basketPeriod = document.getElementById("basket-period");
  const basketLegend = document.getElementById("basket-legend");
  const basketKeys = ["beer", "lager", "cider", "spirits", "wine", "other"];
  const basketTotals = Object.values(basketVolumes).flatMap(({ beer, lager, cider, spirits, wine, other }) => [  // Calcule la hauteur de chaque pile pour les deux périodes.
    beer + lager,
    cider + spirits + wine + other,
  ]);
  const basketMax = Math.ceil(Math.max(...basketTotals) / 50) * 50;  // Arrondit la plus haute pile au palier supérieur de 50 mL.
  const basketDrinks = basketKeys.map(key => drinks.find(drink => drink.key === key));

  function basketStack(key, expanded) {  // Attribue à chaque boisson la pile qui sera dessinée comme un verre.
    if (key === "beer" || key === "lager") return "beerLager";  // Beer et Lager restent empilés dans la chope.
    return expanded ? key : "otherDrinks";  // Les autres boissons partagent un verre dans la vue repliée.
  }

  const glassFade = { opacity: 1 };  // GSAP anime cette opacité.
  const basketChart = new Chart(document.getElementById("basket-chart"), {  // Crée les barres dont on utilise les positions et les hauteurs.
    type: "bar",
    plugins: [{
      id: "basketGlasses",
      beforeDatasetsDraw(chart) {  // Dessine les verres à la place des barres natives.
        drawBasketGlasses(chart, glassFade.opacity);
        return false;  // Annule le dessin des barres, qui servent encore au survol.
      },
    }],
    data: {
      labels: [basketPeriod.value],
      datasets: basketDrinks.map(({ key, label, color }) => ({
        key,
        label,
        data: [basketVolumes[basketPeriod.value][key]],
        backgroundColor: color,
        stack: basketStack(key, false),
      })),
    },
    options: {
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { top: 8, bottom: 36 } },  // Réserve notamment la place du pied du verre à vin.
      datasets: { bar: { categoryPercentage: 1, barPercentage: 0.86, maxBarThickness: 84 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ({ dataset, parsed }) => dataset.label + ": " + formatVolume(parsed.y),
          },
        },
      },
      scales: {
        x: { stacked: true, display: false },
        y: { stacked: true, min: 0, max: basketMax, ticks: { stepSize: 50 } },
      },
    },
  });

  function updateBasketLegend() {  // Affiche les volumes de la période courante sous les verres.
    renderChartLegend(basketLegend, basketChart.data.datasets.map(dataset => ({
      label: dataset.label + " " + formatVolume(dataset.data[0]),
      color: dataset.backgroundColor,
    })));
  }

  updateBasketLegend();

  basketPeriod.addEventListener("change", () => {  // Change les volumes et conserve la disposition actuelle.
    const period = basketPeriod.value;
    const volumes = basketVolumes[period];

    basketChart.data.labels[0] = period;
    basketChart.data.datasets.forEach(dataset => {
      dataset.data[0] = volumes[dataset.key];
    });
    basketChart.update();
    updateBasketLegend();
  });

  function setBasketLayout(expanded) {  // Répartit les séries dans deux ou cinq verres et recalcule le graphique.
    basketChart.data.datasets.forEach(dataset => {
      dataset.stack = basketStack(dataset.key, expanded);
    });
    basketPlot.classList.toggle("is-expanded", expanded);
    basketChart.resize();
    basketChart.update("none");
  }

  let fadeTimeline;
  basketButton.addEventListener("click", () => {  // Bascule entre les vues repliée et dépliée.
    const expanded = basketButton.getAttribute("aria-expanded") === "false";
    basketButton.setAttribute("aria-expanded", String(expanded));
    basketButton.textContent = expanded ? "Collapse chart" : "Expand chart";

    fadeTimeline?.kill();  // Interrompt le fondu en cours si le bouton est pressé de nouveau.
    if (reducedMotion.matches || !window.gsap) {  // Applique la nouvelle disposition immédiatement si nécessaire.
      glassFade.opacity = 1;
      setBasketLayout(expanded);
      return;
    }

    fadeTimeline = gsap.timeline({ onUpdate: () => basketChart.draw() })  // Redessine les verres pendant le fondu.
      .to(glassFade, { opacity: 0, duration: 0.14 })
      .call(() => setBasketLayout(expanded))  // Change la disposition une fois les verres transparents.
      .to(glassFade, { opacity: 1, duration: 0.2 });
  });
}

function initPlaceChart() {  // ──────── GRAPHIQUE 3 · At home / Outside ────────
  const homeButton = document.getElementById("show-home");
  const outsideButton = document.getElementById("show-outside");
  const placeDrinks = drinks.filter(({ key }) => ["beerLager", "wine", "cider", "spirits"].includes(key));
  const homeComparison = homeDrinksHistory.filter(({ period }) => Object.hasOwn(outsideDrinkShares, period));  // Garde les périodes communes dans l’ordre chronologique.
  const comparisonPeriods = homeComparison.map(({ period }) => period);
  const outsideComparison = comparisonPeriods.map(period => outsideDrinkShares[period]);
  const places = [
    { key: "home", label: "At home", data: homeComparison },
    { key: "outside", label: "Outside", data: outsideComparison },
  ];
  let activePlace = "home";  // Le contexte At home est mis en avant au départ.

  const placeChart = new Chart(document.getElementById("place-chart"), {  // Trace quatre catégories pour chacun des deux contextes.
    type: "line",
    data: {
      labels: comparisonPeriods,
      datasets: places.flatMap(place => placeDrinks.map(drink => {
        const color = () => place.key === activePlace ? drink.color : drink.color + "30";  // Estompe le contexte secondaire en gardant ses courbes visibles.

        return {
          place: place.key,
          label: drink.label + " - " + place.label,
          data: place.data.map(row => row[drink.key]),
          borderColor: color,
          backgroundColor: color,
          order: place.key === activePlace ? 0 : 1,
          borderWidth: 2.5,
          pointRadius: 0,
        };
      })),
    },
    options: {
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          filter: ({ dataset }) => dataset.place === activePlace,  // L’infobulle affiche uniquement les valeurs du contexte actif.
          callbacks: {
            label: percentTooltip,
          },
        },
      },
      scales: {
        x: periodAxis,
        y: { min: 0, max: 100, ticks: { stepSize: 20, callback: formatPercent } },
      },
    },
  });

  renderChartLegend(document.getElementById("place-legend"), placeDrinks);

  function setPlace(place) {  // Inverse la mise en avant et synchronise l’état des boutons.
    if (activePlace === place) return;
    activePlace = place;

    placeChart.data.datasets.forEach(dataset => {
      dataset.order = dataset.place === activePlace ? 0 : 1;  // Dessine les courbes actives devant les courbes estompées.
    });
    placeChart.update();
    homeButton.setAttribute("aria-pressed", String(place === "home"));
    outsideButton.setAttribute("aria-pressed", String(place === "outside"));
  }

  homeButton.addEventListener("click", () => setPlace("home"));
  outsideButton.addEventListener("click", () => setPlace("outside"));
}

initHomeChart();  // ──────── DÉMARRAGE DES TROIS GRAPHIQUES ────────
initBasketChart();
initPlaceChart();
