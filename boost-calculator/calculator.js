const inputs = document.querySelector("#inputs");
const fields = inputs.querySelectorAll("input");
const hint = document.querySelector("#hint");
const instructions = hint.textContent;
const precision = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });

function format(value) {
  if (value < 0.0001 || value >= 1e7) {
    return value.toExponential(4);
  }

  return precision.format(value);
}

function calculate({ freq, vinmin, vinmax, voutmin, voutmax, iout, vripple }) {
  let inductance = 0;
  let peakVoltSeconds = 0;

  for (const vin of [vinmin, vinmax]) {
    for (const vout of [voutmin, voutmax]) {
      const duty = 1 - vin / vout;
      const voltSeconds = vin * duty / freq;
      const minimum = voltSeconds * (1 - duty) / (2 * iout);

      inductance = Math.max(inductance, minimum);
      peakVoltSeconds = Math.max(peakVoltSeconds, voltSeconds);
    }
  }

  const peakCurrent = peakVoltSeconds / inductance;

  return {
    minduty: 100 * (1 - vinmax / voutmin),
    maxduty: 100 * (1 - vinmin / voutmax),
    minL: inductance * 1e6,
    ipk: peakCurrent,
    cap: iout / (vripple * freq) * 1e6,
    vdiode: voutmax,
    idiode: peakCurrent
  };
}

function display(values) {
  const units = { minduty: "%", maxduty: "%", minL: " µH", ipk: " A", cap: " µF", vdiode: " V", idiode: " A" };

  for (const [id, unit] of Object.entries(units)) {
    const output = document.getElementById(id);

    output.textContent = values ? format(values[id]) + unit : "—";
  }

  for (const trace of document.querySelectorAll(".trace")) {
    const id = trace.querySelector("strong").id;
    const path = trace.querySelector("path");
    const points = values ? `M0 28 V4 H${values[id]} V28 H100 V4 H${100 + values[id]} V28 H200` : "";

    path.setAttribute("d", points);
  }
}

function invalid(id, message) {
  const field = document.getElementById(id);

  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", "hint");
  hint.textContent = message;
  display(null);
}

function update() {
  const values = {};

  for (const field of fields) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    values[field.id] = field.valueAsNumber;
  }

  for (const field of fields) {
    if (!Number.isFinite(values[field.id]) || values[field.id] <= 0) return invalid(field.id, "Enter a number greater than zero.");
  }

  if (values.vinmin > values.vinmax) return invalid("vinmax", "Max. input must be at least the minimum input.");
  if (values.voutmin > values.voutmax) return invalid("voutmax", "Max. output must be at least the minimum output.");

  if (values.voutmin <= values.vinmax) {
    return invalid("voutmin", "Min. output must exceed the maximum input.");
  }

  const estimates = calculate(values);
  const results = Object.values(estimates);

  if (!results.every(Number.isFinite) || results.includes(0)) {
    hint.textContent = "Values exceed the calculator’s numeric range.";
    display(null);
    return;
  }

  hint.textContent = instructions;
  display(estimates);
}

function reset() {
  for (const field of fields) {
    field.value = field.defaultValue;
  }

  update();
}

inputs.addEventListener("input", update);
document.querySelector("#reset").addEventListener("click", reset);
update();
