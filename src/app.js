const NODES = [
  "Nginx TLS Edge (80/443): Terminates HTTPS via Let's Encrypt SAN certificate and proxies /v1 requests to localhost:8001.",
  "Static Labs (lab, fin, ai, cloud): Pure HTML/CSS/JS served directly from /var/www/*.lab.ouassassi.com with 0 MB backend RAM.",
  "FastAPI Docker Container (api.lab): Unprivileged Python 3.12 runtime capped at 256 MB (~32 MB RSS) serving telemetry and stats.",
  "Legacy PHP 8.3 Isolation (baby.ouassassi.com): Kept completely untouched alongside the lab stack with backups in /root/backup_baby/."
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
function selectNode(idx = 0) {
  $("nodeDetail").textContent = NODES[idx];
  document.querySelectorAll(".svg-node rect").forEach((r, i) => r.setAttribute("fill", i === idx ? "#16253b" : "#0f172a"));
}
function updateRam() {
  const n = +$("cSlider").value;
  $("cCount").textContent = n;
  const apiMb = n * 256;
  const totalMb = 1100 + apiMb;
  $("ramFill").style.width = Math.min(72, Math.round((apiMb / 3890) * 100)) + "%";
  $("ramSummary").textContent = `Base OS/Nginx (~1.10 GiB) + ${n}x 256 MB cap = ${(totalMb / 1024).toFixed(2)} GiB / 3.80 GiB`;
}
document.querySelectorAll(".svg-node").forEach(el => el.onclick = () => selectNode(+el.dataset.i));
$("refreshBtn").onclick = fetchTelemetry;
$("cSlider").oninput = updateRam;
selectNode(2); updateRam(); fetchTelemetry();
