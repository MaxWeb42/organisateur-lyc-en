let liste = document.getElementById("liste");
let utilisateur = "";
let chart;

if (!utilisateur) {
    window.location.href = "login.html";
}

// Charger au démarrage
window.onload = function () {
    let devoirs = JSON.parse(localStorage.getItem("devoirs_" + utilisateur)) || [];
    devoirs.forEach(d => ajouterDevoirDansListe(d.texte, "", d.fait, d.matiere));

    mettreAJourStats();
    mettreAJourGraphique();
};

function ajouterDevoir() {
    let texte = document.getElementById("devoirInput").value;
    let date = document.getElementById("dateInput").value;
    let matiere = document.getElementById("matiereInput").value;

    if (texte === "") return;

    ajouterDevoirDansListe(texte, date, false, matiere);
    sauvegarder();

    document.getElementById("devoirInput").value = "";
    document.getElementById("dateInput").value = "";
}

function ajouterDevoirDansListe(texte, date, fait, matiere) {
    let li = document.createElement("li");
    li.setAttribute("data-matiere", matiere);

    let span = document.createElement("span");
    span.textContent = `${texte} [${matiere}]` + (date ? ` (pour le ${date})` : "");

    if (fait) span.classList.add("fait");

    span.onclick = function () {
        span.classList.toggle("fait");
        sauvegarder();
    };

    let boutonSupprimer = document.createElement("button");
    boutonSupprimer.textContent = "❌";
    boutonSupprimer.onclick = function () {
        li.remove();
        sauvegarder();
        boutonSupprimer.onclick = function () {
    li.remove();
    sauvegarder();
    mettreAJourStats();
        };
    };

    li.appendChild(span);
    li.appendChild(boutonSupprimer);

    document.getElementById("liste").appendChild(li);
    mettreAJourStats();
    mettreAJourGraphique();
}

function sauvegarder() {
    let devoirs = [];

    document.querySelectorAll("li").forEach(li => {
        let span = li.querySelector("span");
        let fait = span.classList.contains("fait");
        span.onclick = function () {
    span.classList.toggle("fait");
    sauvegarder();
    mettreAJourStats();
    mettreAJourGraphique();
};
      let matiere = li.getAttribute("data-matiere");

        devoirs.push({
            texte: span.textContent,
            fait,
            matiere
        });
    });

    localStorage.setItem("devoirs_" + utilisateur, JSON.stringify(devoirs));
}

let temps = 1500; // 25 minutes en secondes
let interval = null;

function afficherTemps() {
    let minutes = Math.floor(temps / 60);
    let secondes = temps % 60;

    document.getElementById("temps").textContent =
        minutes.toString().padStart(2, '0') + ":" +
        secondes.toString().padStart(2, '0');
}

function demarrer() {
    if (interval) return;

    interval = setInterval(() => {
        if (temps > 0) {
            temps--;
            afficherTemps();
        } else {
            clearInterval(interval);
            alert("⏰ Temps écoulé !");
        }
    }, 1000);
}

function pause() {
    clearInterval(interval);
    interval = null;
}

function reset() {
    pause();
    temps = 1500;
    afficherTemps();
}

// afficher au début
afficherTemps();

function filtrer() {
    let filtre = document.getElementById("filtreMatiere").value;

    document.querySelectorAll("li").forEach(li => {
        let matiere = li.getAttribute("data-matiere");

        if (filtre === "Toutes" || matiere === filtre) {
            li.style.display = "flex";
        } else {
            li.style.display = "none";
        }
    });
}

function login() {
    utilisateur = document.getElementById("user").value;

    if (utilisateur === "") return;

    document.getElementById("login").style.display = "none";
    document.getElementById("app").style.display = "block";

    charger();
}

function charger() {
    let data = JSON.parse(localStorage.getItem("devoirs_" + utilisateur)) || [];

    data.forEach(d => {
        ajouterDevoirDansListe(d.texte, "", d.fait, d.matiere);
    });
}

function mettreAJourStats() {
    let total = document.querySelectorAll("li").length;
    let faits = document.querySelectorAll(".fait").length;
    let restants = total - faits;

    let pourcentage = total === 0 ? 0 : Math.round((faits / total) * 100);

    document.getElementById("total").textContent = total;
    document.getElementById("faits").textContent = faits;
    document.getElementById("restants").textContent = restants;
   document.getElementById("pourcentage").textContent = pourcentage + "%";

}
function mettreAJourGraphique() {
    let faits = document.querySelectorAll(".fait").length;
    let total = document.querySelectorAll("li").length;
    let restants = total - faits;

    let ctx = document.getElementById("statsChart");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Faits", "Restants"],
            datasets: [{
                data: [faits, restants],
                backgroundColor: ["#4facfe", "#ff6b6b"]
            }]
        },
        options: {
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}