const componentInfo = {
  battery: {
    name: "Battery",
    icon: "BAT",
    description: "Battery 1.5V",
    connectable: true,
    terminals: ["positive", "negative"],
    type: "source",
    voltage: 1.5,
  },
  voltageSource: {
    name: "Voltage Source",
    icon: "V",
    description: "Adjustable 1-240V",
    connectable: true,
    terminals: ["positive", "negative"],
    type: "source",
    voltage: 12,
    adjustable: true,
  },
  resistor10: {
    name: "Resistor 10Ω",
    icon: "R10",
    description: "10 ohm resistor",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "resistor",
    resistance: 10,
  },
  resistor100: {
    name: "Resistor 100Ω",
    icon: "R100",
    description: "100 ohm resistor",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "resistor",
    resistance: 100,
  },
  resistor1k: {
    name: "Resistor 1kΩ",
    icon: "R1k",
    description: "1000 ohm resistor",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "resistor",
    resistance: 1000,
  },
  led: {
    name: "LED",
    icon: "LED",
    description: "Light emitting diode",
    connectable: true,
    terminals: ["anode", "cathode"],
    type: "led",
    resistance: 50,
    active: false,
  },
  switch: {
    name: "Switch",
    icon: "SW",
    description: "Opens or closes circuit",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "switch",
    closed: false,
  },
  fuse: {
    name: "Fuse 10A",
    icon: "FUSE",
    description: "Breaks at >10A",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "fuse",
    maxCurrent: 10,
    blown: false,
  },
  ammeter: {
    name: "Ammeter",
    icon: "A",
    description: "Measures current",
    connectable: true,
    terminals: ["terminal1", "terminal2"],
    type: "ammeter",
    reading: 0,
  },
  voltmeter: {
    name: "Voltmeter",
    icon: "V",
    description: "Measures voltage",
    connectable: true,
    terminals: ["positive", "negative"],
    type: "voltmeter",
    reading: 0,
  },
  timer: {
    name: "Timer",
    icon: "TIME",
    description: "Measures circuit closed time",
    connectable: true,
    terminals: ["in", "out"],
    type: "timer",
    time: 0,
  },
  motionSensor: {
    name: "Motion Sensor",
    icon: "MOT",
    description: "Detects mouse hover",
    connectable: true,
    terminals: ["out1", "out2"],
    type: "motionSensor",
    triggered: false,
  },
  andGate: {
    name: "AND Gate",
    icon: "AND",
    description: "Logic AND",
    connectable: true,
    terminals: ["in1", "in2", "out"],
    type: "logic",
  },
  orGate: {
    name: "OR Gate",
    icon: "OR",
    description: "Logic OR",
    connectable: true,
    terminals: ["in1", "in2", "out"],
    type: "logic",
  },
  notGate: {
    name: "NOT Gate",
    icon: "NOT",
    description: "Logic NOT",
    connectable: true,
    terminals: ["in", "out"],
    type: "logic",
  },
};

class CircuitPlanner {
  constructor() {
    this.canvas = document.getElementById("canvas");
    this.components = [];
    this.wires = [];
    this.selectedComponent = null;
    this.draggingWireFrom = null;
    this.tempWireLine = null;
    this.infoPanel = document.getElementById("info-text");
    this.wireFlows = new Map();
    this.animationId = null;
    this.init();
  }

  init() {
    this.setupDragAndDrop();
    this.setupCanvasEvents();
    this.setupButtons();
    this.createConnectionsLayer();
  }

  createConnectionsLayer() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("connections-layer");
    this.canvas.appendChild(svg);
    this.connectionsLayer = svg;
    this.startAnimation();
  }

  setupDragAndDrop() {
    document.querySelectorAll(".component").forEach((el) => {
      el.addEventListener("dragstart", (e) => this.handleComponentDragStart(e));
    });
    this.canvas.addEventListener("dragover", (e) => e.preventDefault());
    this.canvas.addEventListener("drop", (e) => this.handleCanvasDrop(e));
  }

  handleComponentDragStart(e) {
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData(
      "componentType",
      e.target.closest(".component").dataset.type,
    );
  }

  handleCanvasDrop(e) {
    e.preventDefault();
    const type = e.dataTransfer.getData("componentType");
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.addComponent(type, x, y);
  }

  addComponent(type, x, y) {
    const info = componentInfo[type];
    const component = {
      id: Date.now(),
      type: type,
      x: Math.max(0, x - 30),
      y: Math.max(0, y - 30),
      ...info,
    };
    this.components.push(component);
    this.renderComponent(component);
    this.canvas.classList.add("has-items");
    this.simulateCircuit();
  }

  renderComponent(component) {
    const el = document.createElement("div");
    el.className = "placed-component";
    el.id = `component-${component.id}`;
    el.style.left = component.x + "px";
    el.style.top = component.y + "px";
    el.innerHTML = `
            <div class="component-icon">${component.icon}</div>
            <div class="component-label">${component.name}</div>
            <button class="delete-btn">X</button>
        `;

    // Add click handler for switches
    if (component.type === "switch") {
      el.addEventListener("click", (e) => {
        if (!e.target.closest(".delete-btn")) {
          component.closed = !component.closed;
          el.style.background = component.closed ? "lightgreen" : "";
          this.simulateCircuit();
        }
      });
    }

    // Add click handler for blown fuses (to reset)
    if (component.type === "fuse") {
      el.addEventListener("click", (e) => {
        if (!e.target.closest(".delete-btn") && component.blown) {
          component.blown = false;
          el.style.background = "";
          this.simulateCircuit();
        }
      });
    }

    // Add mouseover handler for motion sensor
    if (component.type === "motionSensor") {
      el.addEventListener("mouseenter", () => {
        component.triggered = true;
        el.style.background = "lightblue";
      });
      el.addEventListener("mouseleave", () => {
        component.triggered = false;
        el.style.background = "";
      });
    }

    el.addEventListener("mousedown", (e) => {
      if (!e.target.closest(".delete-btn")) {
        this.handleComponentMouseDown(e, component);
      }
    });

    el.addEventListener("click", () => this.selectComponent(component, el));
    el.querySelector(".delete-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      this.deleteComponent(component.id);
    });

    this.canvas.appendChild(el);
    this.addConnectionPoints(component, el);
  }

  addConnectionPoints(component, element) {
    if (!component.connectable) return;
    component.terminals.forEach((terminal, index) => {
      const point = document.createElement("div");
      point.className = "connection-point";
      point.dataset.componentId = component.id;
      point.dataset.terminal = terminal;

      // Position terminals
      if (component.terminals.length === 2) {
        if (index === 0) {
          point.classList.add("top");
        } else {
          point.classList.add("bottom");
        }
      } else if (component.terminals.length === 3) {
        // Logic gates: 2 inputs on left, 1 output on right
        if (index === 0) {
          point.style.left = "-4px";
          point.style.top = "10px";
        } else if (index === 1) {
          point.style.left = "-4px";
          point.style.bottom = "10px";
        } else {
          point.style.right = "-4px";
          point.style.top = "50%";
          point.style.transform = "translateY(-50%)";
        }
      }

      point.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        this.handleConnectionPointMouseDown(component, terminal, point, e);
      });

      element.appendChild(point);
    });
  }

  handleConnectionPointMouseDown(component, terminal, pointEl, e) {
    this.draggingWireFrom = { component, terminal, pointEl };
    pointEl.style.background = "#ff0000";

    const handleMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const fromPoint = this.getTerminalPosition(
        document.getElementById(`component-${component.id}`),
        terminal,
      );

      if (!fromPoint || !this.tempWireLine) {
        this.tempWireLine = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        this.tempWireLine.setAttribute("stroke", "#000080");
        this.tempWireLine.setAttribute("stroke-width", "2");
        this.tempWireLine.setAttribute("fill", "none");
        this.connectionsLayer.appendChild(this.tempWireLine);
      }

      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      if (fromPoint) {
        const d = `M ${fromPoint.x} ${fromPoint.y} L ${currentX} ${currentY}`;
        this.tempWireLine.setAttribute("d", d);
      }
    };

    const handleMouseUp = (e) => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      if (this.tempWireLine) {
        this.tempWireLine.remove();
        this.tempWireLine = null;
      }

      pointEl.style.background = "#000";

      const dropTarget = document.elementFromPoint(e.clientX, e.clientY);
      if (dropTarget && dropTarget.classList.contains("connection-point")) {
        const targetComponentId = dropTarget.dataset.componentId;
        const targetTerminal = dropTarget.dataset.terminal;
        const targetComponent = this.components.find(
          (c) => c.id == targetComponentId,
        );

        if (
          targetComponent &&
          !(targetComponent.id === component.id && targetTerminal === terminal)
        ) {
          this.createWire(component, terminal, targetComponent, targetTerminal);
        }
      }

      this.draggingWireFrom = null;
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }

  createWire(fromComponent, fromTerminal, toComponent, toTerminal) {
    this.wires.push({
      id: Date.now(),
      fromComponentId: fromComponent.id,
      fromTerminal: fromTerminal,
      toComponentId: toComponent.id,
      toTerminal: toTerminal,
    });
    this.drawWires();
    this.simulateCircuit();
  }

  drawWires() {
    this.connectionsLayer.innerHTML = "";
    this.wires.forEach((wire) => {
      const fromComp = this.components.find(
        (c) => c.id === wire.fromComponentId,
      );
      const toComp = this.components.find((c) => c.id === wire.toComponentId);
      if (!fromComp || !toComp) return;

      const fromEl = document.getElementById(`component-${fromComp.id}`);
      const toEl = document.getElementById(`component-${toComp.id}`);
      if (!fromEl || !toEl) return;

      const fromPoint = this.getTerminalPosition(fromEl, wire.fromTerminal);
      const toPoint = this.getTerminalPosition(toEl, wire.toTerminal);
      if (!fromPoint || !toPoint) return;

      const line = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      const d = `M ${fromPoint.x} ${fromPoint.y} L ${toPoint.x} ${toPoint.y}`;
      line.setAttribute("d", d);
      line.setAttribute("stroke", "#000080");
      line.setAttribute("stroke-width", "2");
      line.setAttribute("fill", "none");
      line.setAttribute("data-wire-id", wire.id);
      line.style.strokeDasharray = "6 8";
      line.style.strokeDashoffset = "0";

      line.style.cursor = "pointer";
      line.addEventListener("click", () => this.deleteWire(wire.id));

      this.connectionsLayer.appendChild(line);
    });
  }

  getTerminalPosition(element, terminal) {
    const points = element.querySelectorAll(".connection-point");
    for (let point of points) {
      if (point.dataset.terminal === terminal) {
        const rect = element.getBoundingClientRect();
        const canvasRect = this.canvas.getBoundingClientRect();
        const pointRect = point.getBoundingClientRect();
        return {
          x: pointRect.left - canvasRect.left + 4,
          y: pointRect.top - canvasRect.top + 4,
          cx: pointRect.left - canvasRect.left + 4,
          cy: pointRect.top - canvasRect.top + 4,
        };
      }
    }
    return null;
  }

  handleComponentMouseDown(e, component) {
    this.selectedComponent = component;
    const rect = e.target.closest(".placed-component").getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    const handleMouseMove = (e) => {
      const canvasRect = this.canvas.getBoundingClientRect();
      let x = e.clientX - canvasRect.left - offsetX;
      let y = e.clientY - canvasRect.top - offsetY;
      x = Math.max(0, Math.min(x, canvasRect.width - 60));
      y = Math.max(0, Math.min(y, canvasRect.height - 60));

      component.x = x;
      component.y = y;

      const el = document.getElementById(`component-${component.id}`);
      if (el) {
        el.style.left = x + "px";
        el.style.top = y + "px";
      }
      this.drawWires();
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      this.simulateCircuit();
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }

  selectComponent(component, el) {
    document
      .querySelectorAll(".placed-component")
      .forEach((e) => e.classList.remove("selected"));
    this.selectedComponent = component;
    el.classList.add("selected");
    this.infoPanel.innerHTML = `<strong>${component.name}</strong><br>${component.description}`;
  }

  setupCanvasEvents() {
    this.canvas.addEventListener("click", (e) => {
      if (
        e.target === this.canvas ||
        e.target.classList.contains("canvas-hint")
      ) {
        document
          .querySelectorAll(".placed-component")
          .forEach((el) => el.classList.remove("selected"));
        this.selectedComponent = null;
        this.infoPanel.textContent = "Select a component";
      }
    });
  }

  setupButtons() {
    document.getElementById("clear-btn").addEventListener("click", () => {
      if (confirm("Clear circuit?")) {
        this.clearCircuit();
      }
    });
  }

  deleteComponent(id) {
    this.components = this.components.filter((c) => c.id !== id);
    this.wires = this.wires.filter(
      (w) => w.fromComponentId !== id && w.toComponentId !== id,
    );
    const el = document.getElementById(`component-${id}`);
    if (el) el.remove();
    this.drawWires();
    this.simulateCircuit();
    if (this.components.length === 0) {
      this.canvas.classList.remove("has-items");
    }
  }

  deleteWire(wireId) {
    this.wires = this.wires.filter((w) => w.id !== wireId);
    this.drawWires();
    this.simulateCircuit();
  }

  clearCircuit() {
    this.components = [];
    this.wires = [];
    const svg = this.connectionsLayer;
    this.canvas.innerHTML = '<p class="canvas-hint">Drag components here</p>';
    this.canvas.appendChild(svg);
    this.canvas.classList.remove("has-items");
    this.infoPanel.textContent = "Select a component";
    this.wireFlows.clear();
    this.drawWires();
  }

  simulateCircuit() {
    console.log(
      "Components:",
      this.components.map((c) => ({
        id: c.id,
        type: c.type,
        name: c.name,
        voltage: c.voltage,
        resistance: c.resistance,
        closed: c.closed,
        blown: c.blown,
      })),
    );
    console.log(
      "wires:",
      this.wires.map((w) => ({
        id: w.id,
        from: `${w.fromComponentId}:${w.fromTerminal}`,
        to: `${w.toComponentId}:${w.toTerminal}`,
      })),
    );

    this.wireFlows.clear();

    // Reset visuals/readings
    this.components.forEach((comp) => {
      const el = document.getElementById(`component-${comp.id}`);
      if (!el) return;
      if (comp.type === "led") {
        comp.active = false;
        el.style.background = "";
      }
      if (comp.type === "fuse" && !comp.blown) {
        el.style.background = "";
      }
      if (comp.type === "ammeter") {
        comp.reading = 0;
        const label = el.querySelector(".component-label");
        if (label) label.textContent = comp.name;
      }
    });

    const sources = this.components.filter((c) => c.type === "source");
    const graph = this.buildGraph();

    const voltages = new Map();

    sources.forEach((source) => {
      const start = `${source.id}:positive`;
      const target = `${source.id}:negative`;
      const pathResult = this.shortestPath(graph, start, target);
      if (!pathResult) return;

      // Sum unique sources in the path for total EMF
      const sourceIdsInPath = new Set();
      pathResult.pathNodes.forEach((node) => {
        const [compId] = node.split(":");
        const comp = this.components.find((c) => c.id.toString() === compId);
        if (comp && comp.type === "source") sourceIdsInPath.add(comp.id);
      });

      let totalV = 0;
      sourceIdsInPath.forEach((id) => {
        const src = this.components.find((c) => c.id === id);
        if (src) totalV += src.voltage;
      });

      let totalR = 0;
      pathResult.pathEdges.forEach((edge) => {
        if (Number.isFinite(edge.r) && edge.type !== "source") {
          totalR += edge.r;
        }
      });

      if (totalR <= 0) totalR = 0.01;
      if (totalV <= 0) return;

      const current = totalV / totalR;

      // compute node potentials along path (anchor source positive at totalV)
      const potentials = new Map();
      potentials.set(pathResult.pathNodes[0], totalV);
      pathResult.pathEdges.forEach((edge, idx) => {
        const fromNode = pathResult.pathNodes[idx];
        const toNode = pathResult.pathNodes[idx + 1];
        const fromV = potentials.get(fromNode);
        if (fromV === undefined) return;
        const drop = current * (Number.isFinite(edge.r) ? edge.r : 0);
        potentials.set(toNode, fromV - drop);
      });

      // merge potentials into global map (keep last source wins)
      potentials.forEach((v, node) => voltages.set(node, v));

      pathResult.pathNodes.forEach((node) => {
        const [compId] = node.split(":");
        const comp = this.components.find((c) => c.id.toString() === compId);
        if (!comp) return;
        const el = document.getElementById(`component-${comp.id}`);
        if (!el) return;

        if (comp.type === "fuse") {
          if (current > comp.maxCurrent) {
            comp.blown = true;
            el.style.background = "red";
          }
        }

        if (comp.type === "led" && current > 0.001 && !comp.blown) {
          comp.active = true;
          el.style.background = "yellow";
        }

        if (comp.type === "ammeter") {
          comp.reading = current;
          const label = el.querySelector(".component-label");
          if (label) label.textContent = `${current.toFixed(3)}A`;
        }
      });

      // record flows on wire edges
      pathResult.pathEdges.forEach((edge) => {
        if (edge.type === "wire" && edge.wireId) {
          const startNode = edge.reverse ? edge.to : edge.from;
          const endNode = edge.reverse ? edge.from : edge.to;
          this.wireFlows.set(edge.wireId, {
            current,
            start: startNode,
            end: endNode,
          });
        }
      });

      // update voltmeters using computed potentials
      this.components
        .filter((c) => c.type === "voltmeter")
        .forEach((vm) => {
          const pNode = `${vm.id}:${vm.terminals[0]}`;
          const nNode = `${vm.id}:${vm.terminals[1]}`;
          const vp = voltages.get(pNode);
          const vn = voltages.get(nNode);
          const el = document.getElementById(`component-${vm.id}`);
          if (vp !== undefined && vn !== undefined && el) {
            const reading = vp - vn;
            vm.reading = reading;
            const label = el.querySelector(".component-label");
            if (label) label.textContent = `${reading.toFixed(2)}V`;
          }
        });
    });
  }

  buildGraph() {
    const adj = new Map();

    const addEdge = (a, b, resistance = 0, meta = {}) => {
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push({ to: b, r: resistance, ...meta });
      adj.get(b).push({ to: a, r: resistance, ...meta, reverse: true });
    };

    // Wires between component terminals
    this.wires.forEach((w) => {
      const a = `${w.fromComponentId}:${w.fromTerminal}`;
      const b = `${w.toComponentId}:${w.toTerminal}`;
      addEdge(a, b, 0.01, { type: "wire", wireId: w.id, from: a, to: b });
    });

    // Internal component connections
    this.components.forEach((comp) => {
      const t = comp.terminals || [];
      if (t.length < 2) return;

      const edgeResistance = () => {
        if (comp.type === "resistor") return comp.resistance || 0;
        if (comp.type === "led") return comp.resistance || 50;
        if (comp.type === "ammeter") return 0.01;
        if (comp.type === "voltmeter") return 10000;
        if (comp.type === "fuse") return comp.blown ? Infinity : 0.01;
        if (comp.type === "switch") return comp.closed ? 0.01 : Infinity;
        if (comp.type === "source") return Infinity; // do not auto-bridge + and -
        return 0.01; // default small resistance
      };

      if (t.length === 2) {
        const a = `${comp.id}:${t[0]}`;
        const b = `${comp.id}:${t[1]}`;
        const r = edgeResistance();
        if (comp.type === "source") {
          // no internal conductive edge; EMF handled in solve
        } else if (Number.isFinite(r))
          addEdge(a, b, r, { type: "component", componentId: comp.id });
      }

      if (t.length === 3) {
        // Logic gates: connect each input to output
        const out = `${comp.id}:${t[2]}`;
        const in1 = `${comp.id}:${t[0]}`;
        const in2 = `${comp.id}:${t[1]}`;
        const r = edgeResistance();
        if (Number.isFinite(r)) {
          addEdge(in1, out, r, { type: "component", componentId: comp.id });
          addEdge(in2, out, r, { type: "component", componentId: comp.id });
        }
      }
    });

    return adj;
  }

  shortestPath(adj, start, target) {
    if (!adj.has(start) || !adj.has(target)) return null;
    const dist = new Map();
    const prev = new Map(); // node -> {node, edge}
    const pq = [];

    adj.forEach((_, node) => dist.set(node, Infinity));
    dist.set(start, 0);
    pq.push({ node: start, d: 0 });

    const popMin = () => {
      let idx = 0;
      for (let i = 1; i < pq.length; i++) if (pq[i].d < pq[idx].d) idx = i;
      return pq.splice(idx, 1)[0];
    };

    while (pq.length) {
      const { node, d } = popMin();
      if (d > dist.get(node)) continue;
      if (node === target) break;
      const edges = adj.get(node) || [];
      edges.forEach((edge) => {
        const { to, r } = edge;
        const nd = d + r;
        if (nd < dist.get(to)) {
          dist.set(to, nd);
          prev.set(to, { node, edge });
          pq.push({ node: to, d: nd });
        }
      });
    }

    if (!Number.isFinite(dist.get(target))) return null;

    const pathNodes = [];
    const pathEdges = [];
    let cur = target;
    while (cur !== undefined) {
      const prevEntry = prev.get(cur);
      pathNodes.unshift(cur);
      if (prevEntry) {
        pathEdges.unshift(prevEntry.edge);
        cur = prevEntry.node;
      } else {
        cur = undefined;
      }
    }

    return { pathNodes, pathEdges, totalResistance: dist.get(target) };
  }

  startAnimation() {
    const animate = () => {
      const speedBase = 40; // px per second equivalent for dash offset
      const paths =
        this.connectionsLayer.querySelectorAll("path[data-wire-id]");
      paths.forEach((p) => {
        const id = Number(p.getAttribute("data-wire-id"));
        const flow = this.wireFlows.get(id);
        const current = flow ? flow.current : 0;
        if (current > 0) {
          const speed = speedBase * Math.min(current * 5, 5);
          const currentOffset = parseFloat(p.style.strokeDashoffset || "0");
          p.style.strokeDashoffset = `${currentOffset - speed * 0.016}`;
          p.style.stroke = "#1e90ff";
          p.style.strokeWidth = "3";
        } else {
          p.style.stroke = "#000080";
          p.style.strokeWidth = "2";
        }
      });

      this.animationId = requestAnimationFrame(animate);
    };

    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = requestAnimationFrame(animate);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new CircuitPlanner();
});
