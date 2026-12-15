const NODES = [
  { name: "Nginx TLS Edge (80 / 443)", tech: "Let's Encrypt SAN + Reverse Proxy", info: "Terminates HTTPS for all 5 lab subdomains and routes /v1 traffic to localhost:8001." },
  { name: "Static Frontends (lab, fin, ai, cloud)", tech: "Zero-RAM HTML/CSS/JS", info: "Served directly from /var/www/*.lab.ouassassi.com via Nginx without backend processes." },
  { name: "FastAPI Container (api.lab)", tech: "Docker 256 MB cap · 127.0.0.1:8001", info: "Unprivileged Python 3.12 container (~32 MB RSS) providing health, telemetry, CAGR, and token endpoints." },
  { name: "Legacy Isolation (baby.ouassassi.com)", tech: "PHP 8.3 FPM + Nginx", info: "Kept untouched alongside the playground with backups stored under /root/backup_baby/." }
];
const $ = (id) => document.getElementById(id);
async function fetchTelemetry() {
  try {
    const r = await fetch("https://api.lab.ouassassi.com/v1/system");
    const d = await r.json();
    $("mLoad").textContent = d.load_average["1m"] + " / " + d.load_average["5m"];
    $("mCap").textContent = d.container_memory_limit_mb + " MB";
    $("mUptime").textContent = d.uptime_seconds + "s";
    $("mRuntime").textContent = d.runtime + " (" + d.architecture + ")";
    $("statusBadge").textContent = "API Online";
    $("statusBadge").className = "badge ok";
  } catch {
    $("statusBadge").textContent = "API Unreachable";
    $("statusBadge").className = "badge err";
  }
}
function renderNodes(idx = 0) {
  $("nodeList").innerHTML = NODES.map((n, i) => `<div class="node ${i===idx?'active':''}" data-i="${i}"><strong>${n.name}</strong><span>${n.tech}</span></div>`).join("");
  $("nodeDetail").textContent = NODES[idx].info;
  document.querySelectorAll(".node").forEach(el => el.onclick = () => renderNodes(+el.dataset.i));
}
function updateRam() {
  const n = +$("cSlider").value;
  $("cCount").textContent = n;
  const used = 1100 + n * 256;
  const pct = Math.min(100, Math.round((used / 3890) * 100));
  $("ramFill").style.width = pct + "%";
  $("ramSummary").textContent = `Base OS/Nginx (~1.1 GB) + ${n}x 256 MB cap = ${(used/1024).toFixed(2)} GiB / 3.80 GiB (${pct}% ceiling)`;
}
$("refreshBtn").onclick = fetchTelemetry;
$("cSlider").oninput = updateRam;
renderNodes(0);
updateRam();
fetchTelemetry();
