const FIELD_TYPES = [
  { type: 'text', label: 'Short Text' },
  { type: 'email', label: 'Email' },
  { type: 'number', label: 'Number' },
  { type: 'textarea', label: 'Long Text' },
  { type: 'select', label: 'Dropdown' },
  { type: 'radio', label: 'Radio' },
  { type: 'checkbox', label: 'Checkbox (Multi)' },
  { type: 'date', label: 'Date' },
  { type: 'file', label: 'File Upload' },
  { type: 'password', label: 'Password' },
  { type: 'range', label: 'Range Slider' }
];

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

function defaultField(type) {
  return {
    id: uid(),
    type,
    label: "New Field",
    options: "Option 1\nOption 2\nOption 3",
    min: 0,
    max: 100
  };
}

let state = {
  fields: [],
  preview: false,
  formData: {}
};

function render() {
  const root = document.getElementById("root");
  root.innerHTML = "";

  const app = document.createElement("div");
  app.className = "app";

  app.appendChild(buildSidebar());
  app.appendChild(buildMain());

  if (state.preview) app.appendChild(buildPreview());

  root.appendChild(app);
}

/* SIDEBAR */
function buildSidebar() {
  const div = document.createElement("div");
  div.className = "sidebar";

  div.innerHTML = "<h3>Add Fields</h3>";

  FIELD_TYPES.forEach(f => {
    const item = document.createElement("div");
    item.className = "palette-item";
    item.textContent = "✨ " + f.label;

    item.onclick = () => {
      state.fields.push(defaultField(f.type));
      render();
    };

    div.appendChild(item);
  });

  return div;
}

/* MAIN */
function buildMain() {
  const div = document.createElement("div");
  div.className = "main";

  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const heading = document.createElement("div");
  heading.textContent = "🚀 Form Builder";

  const btn = document.createElement("button");
  btn.className = "btn btn-primary";
  btn.textContent = "Preview";
  btn.onclick = () => {
    state.preview = true;
    state.formData = {};
    render();
  };

  toolbar.appendChild(heading);
  toolbar.appendChild(btn);
  div.appendChild(toolbar);

  const canvas = document.createElement("div");
  canvas.className = "canvas";

  if (state.fields.length === 0) {
    canvas.innerHTML = `<h2 style="opacity:.5">Add fields from left 👈</h2>`;
  }

  state.fields.forEach((f, i) => {
    canvas.appendChild(buildFieldCard(f, i));
  });

  div.appendChild(canvas);
  return div;
}

/* FIELD CARD */
function buildFieldCard(f, i) {
  const card = document.createElement("div");
  card.className = "field-card";

  const header = document.createElement("div");
  header.className = "field-header";

  const title = document.createElement("span");
  title.textContent = f.label;

  const del = document.createElement("button");
  del.textContent = "❌";
  del.onclick = () => {
    state.fields.splice(i, 1);
    render();
  };

  header.appendChild(title);
  header.appendChild(del);
  card.appendChild(header);

  const body = document.createElement("div");
  body.className = "field-body";

  // label edit
  const input = document.createElement("input");
  input.value = f.label;
  input.oninput = () => {
    f.label = input.value;
  };
  body.appendChild(input);

  // options for select, radio, checkbox
  if (["select", "radio", "checkbox"].includes(f.type)) {
    const textarea = document.createElement("textarea");
    textarea.value = f.options;
    textarea.placeholder = "Options (one per line)";
    textarea.oninput = () => {
      f.options = textarea.value;
    };
    body.appendChild(textarea);
  }

  // range config
  if (f.type === "range") {
    const min = document.createElement("input");
    min.type = "number";
    min.placeholder = "Min";
    min.value = f.min;
    min.oninput = () => f.min = min.value;

    const max = document.createElement("input");
    max.type = "number";
    max.placeholder = "Max";
    max.value = f.max;
    max.oninput = () => f.max = max.value;

    body.appendChild(min);
    body.appendChild(max);
  }

  card.appendChild(body);
  return card;
}

/* PREVIEW */
function buildPreview() {
  const modal = document.createElement("div");
  modal.className = "preview-modal";

  const panel = document.createElement("div");
  panel.className = "preview-panel";

  state.fields.forEach(f => {
    const wrap = document.createElement("div");
    wrap.style.marginBottom = "15px";

    const label = document.createElement("div");
    label.textContent = f.label;
    label.style.marginBottom = "5px";

    let input;

    switch (f.type) {

      case "textarea":
        input = document.createElement("textarea");
        break;

      case "select":
        input = document.createElement("select");
        f.options.split("\n").forEach(opt => {
          const o = document.createElement("option");
          o.value = opt;
          o.textContent = opt;
          input.appendChild(o);
        });
        input.onchange = () => state.formData[f.id] = input.value;
        break;

      case "radio":
        input = document.createElement("div");
        f.options.split("\n").forEach(opt => {
          const labelWrap = document.createElement("label");
          labelWrap.style.display = "block";

          const radio = document.createElement("input");
          radio.type = "radio";
          radio.name = f.id;
          radio.value = opt;

          radio.onchange = () => {
            state.formData[f.id] = opt;
          };

          labelWrap.appendChild(radio);
          labelWrap.appendChild(document.createTextNode(" " + opt));
          input.appendChild(labelWrap);
        });
        break;

      case "checkbox":
        input = document.createElement("div");
        state.formData[f.id] = [];

        f.options.split("\n").forEach(opt => {
          const labelWrap = document.createElement("label");
          labelWrap.style.display = "block";

          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.value = opt;

          cb.onchange = () => {
            if (cb.checked) {
              state.formData[f.id].push(opt);
            } else {
              state.formData[f.id] =
                state.formData[f.id].filter(v => v !== opt);
            }
          };

          labelWrap.appendChild(cb);
          labelWrap.appendChild(document.createTextNode(" " + opt));
          input.appendChild(labelWrap);
        });
        break;

      case "range":
        input = document.createElement("div");

        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = f.min || 0;
        slider.max = f.max || 100;

        const value = document.createElement("span");
        value.textContent = slider.value;

        slider.oninput = () => {
          value.textContent = slider.value;
          state.formData[f.id] = slider.value;
        };

        input.appendChild(slider);
        input.appendChild(value);
        break;

      default:
        input = document.createElement("input");
        input.type = f.type;
        input.oninput = () => state.formData[f.id] = input.value;
    }

    input.classList.add("pf-input");

    wrap.appendChild(label);
    wrap.appendChild(input);
    panel.appendChild(wrap);
  });

  const close = document.createElement("button");
  close.className = "btn";
  close.textContent = "Close";
  close.onclick = () => {
    state.preview = false;
    render();
  };

  panel.appendChild(close);
  modal.appendChild(panel);

  return modal;
}

render();