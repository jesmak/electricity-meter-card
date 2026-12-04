/*! electricity-meter-card 1.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Electricity meter card",
    description: "An electricity meter's phases. Current against the main fuse, voltage within its band and power, now and over the last hours.",
    title: "Grid",
    invalid_configuration: "Invalid configuration. Give one to three phases, each with its current sensor.",
    invalid_row_step: "Invalid row_step. Use full or half.",
    invalid_height: "Invalid height. Use height_mode auto, fixed or max, and heights in pixels.",
    total: "Total",
    compact_scale: "{hours} h \xB7 max {power}",
    peak_total: "max {power} at {time}",
    peak_phase: "max {current}",
    voltage_now: "{voltage} now",
    voltage_range: "{hours} h: {min}\u2013{max}",
    tip_mean: "{value} on average",
    tip_range: "range {min}\u2013{max}",
    no_data: "No reading"
  },
  editor: {
    title: "Title",
    icon: "Icon",
    phase_count: "Phases",
    phase_count_1: "One phase",
    phase_count_2: "Two phases",
    phase_count_3: "Three phases",
    phase: "Phase {number}",
    current: "Current",
    voltage: "Voltage",
    power: "Power",
    name: "Name",
    total_power: "Total power",
    total_power_helper: "The meter's total. With one phase, that phase's power stands in for it.",
    fuse: "Main fuse",
    fuse_helper: "Per phase. The current bars and charts are scaled to it.",
    nominal_voltage: "Nominal voltage",
    nominal_voltage_helper: "The voltage band is 10 % either side of it, as EN 50160 allows",
    hours_to_show: "Hours to show",
    hours_to_show_helper: "How far back the charts, the voltage range and the maximums reach",
    show_range: "Show each period's range around its mean",
    layout_section: "Layout",
    row_step: "Height on automatic rows",
    row_step_full: "Whole rows",
    row_step_half: "Half rows"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "S\xE4hk\xF6mittarikortti",
    description: "S\xE4hk\xF6mittarin vaiheet. Virta p\xE4\xE4sulaketta vasten, j\xE4nnite sallitulla v\xE4lill\xE4 ja teho, nyt ja viime tunteina.",
    title: "S\xE4hk\xF6verkko",
    invalid_configuration: "Virheelliset asetukset. Anna yhdest\xE4 kolmeen vaihetta, kullekin virta-anturi.",
    invalid_row_step: "Virheellinen row_step. K\xE4yt\xE4 arvoa full tai half.",
    invalid_height: "Virheellinen korkeus. K\xE4yt\xE4 height_mode-arvoa auto, fixed tai max ja korkeuksia pikselein\xE4.",
    total: "Yhteens\xE4",
    compact_scale: "{hours} h \xB7 maks. {power}",
    peak_total: "maks. {power} klo {time}",
    peak_phase: "maks. {current}",
    voltage_now: "{voltage} nyt",
    voltage_range: "{hours} h: {min}\u2013{max}",
    tip_mean: "{value} keskim\xE4\xE4rin",
    tip_range: "vaihteluv\xE4li {min}\u2013{max}",
    no_data: "Ei lukemaa"
  },
  editor: {
    title: "Otsikko",
    icon: "Kuvake",
    phase_count: "Vaiheet",
    phase_count_1: "Yksi vaihe",
    phase_count_2: "Kaksi vaihetta",
    phase_count_3: "Kolme vaihetta",
    phase: "Vaihe {number}",
    current: "Virta",
    voltage: "J\xE4nnite",
    power: "Teho",
    name: "Nimi",
    total_power: "Kokonaisteho",
    total_power_helper: "Mittarin kokonaisteho. Yksivaiheisella vaiheen teho k\xE4y siit\xE4.",
    fuse: "P\xE4\xE4sulake",
    fuse_helper: "Vaihetta kohden. Virtapalkit ja kaaviot skaalautuvat sen mukaan.",
    nominal_voltage: "Nimellisj\xE4nnite",
    nominal_voltage_helper: "Sallittu j\xE4nnitev\xE4li on 10 % sen kummallakin puolella, kuten EN 50160 sallii",
    hours_to_show: "N\xE4ytett\xE4v\xE4t tunnit",
    hours_to_show_helper: "Kuinka kauas taaksep\xE4in kaaviot, j\xE4nnitev\xE4li ja maksimit ulottuvat",
    show_range: "N\xE4yt\xE4 jakson vaihteluv\xE4li keskiarvon ymp\xE4rill\xE4",
    layout_section: "Asettelu",
    row_step: "Korkeus automaattisilla riveill\xE4",
    row_step_full: "Kokonaiset rivit",
    row_step_half: "Puolikkaat rivit"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/meter.ts
var DEFAULT_FUSE = 25;
var DEFAULT_NOMINAL_VOLTAGE = 230;
var DEFAULT_HOURS = 24;
var WARN_SHARE = 0.6;
var ALERT_SHARE = 0.8;
var VOLTAGE_TOLERANCE = 0.1;
var VOLTAGE_MARGIN = 0.02;
var VOLTAGE_SCALE = 0.13;
var SHORT_TERM_HOURS = 48;
var FACTORS = {
  current: { A: 1, mA: 1e-3 },
  voltage: { V: 1, mV: 1e-3, kV: 1e3 },
  power: { kW: 1, W: 1e-3, MW: 1e3, mW: 1e-6 }
};
function reading(state, kind) {
  if (!state) return null;
  const value = Number(state.state);
  if (state.state === "" || !Number.isFinite(value)) return null;
  const unit = state.attributes.unit_of_measurement;
  if (unit === void 0 || unit === null || unit === "") return value;
  const factor = FACTORS[kind][String(unit)];
  return factor === void 0 ? null : value * factor;
}
var STATISTIC_UNITS = { electric_current: "A", voltage: "V", power: "kW" };
function level(value, max) {
  const share2 = max > 0 ? value / max : 0;
  return share2 >= ALERT_SHARE ? "alert" : share2 >= WARN_SHARE ? "warn" : "ok";
}
function voltageLevel(voltage, nominal) {
  const low = nominal * (1 - VOLTAGE_TOLERANCE);
  const high = nominal * (1 + VOLTAGE_TOLERANCE);
  if (voltage < low || voltage > high) return "alert";
  return voltage < low * (1 + VOLTAGE_MARGIN) || voltage > high * (1 - VOLTAGE_MARGIN) ? "warn" : "ok";
}
function maxPower(phases, fuse, nominal) {
  return phases * fuse * nominal / 1e3;
}
function periodsOf(rows) {
  return (rows ?? []).filter((row) => typeof row.mean === "number" && Number.isFinite(row.mean)).map((row) => ({ start: row.start, mean: row.mean, min: row.min ?? row.mean, max: row.max ?? row.mean })).sort((a3, b3) => a3.start - b3.start);
}
function periodOf(hours) {
  return hours <= SHORT_TERM_HOURS ? { name: "5minute", ms: 5 * 6e4 } : { name: "hour", ms: 36e5 };
}
function peakOf(periods) {
  let peak;
  for (const period of periods) if (!peak || period.max > peak.max) peak = period;
  return peak;
}
function rangeOf(periods, now) {
  const values = [...periods.flatMap((p3) => [p3.min, p3.max]), ...now === null ? [] : [now]];
  return values.length ? { min: Math.min(...values), max: Math.max(...values) } : void 0;
}
function runsOf(periods, periodMs) {
  const runs = [];
  for (const period of periods) {
    const run = runs[runs.length - 1];
    const last = run?.[run.length - 1];
    if (run && last && period.start - last.start <= periodMs * 1.5) run.push(period);
    else runs.push([period]);
  }
  return runs;
}
function chartRuns(periods, periodMs, start, now, live) {
  const runs = runsOf(periods, periodMs).map(
    (run) => run.length > 1 ? run.map((p3) => ({ at: p3.start + periodMs / 2, mean: p3.mean, min: p3.min, max: p3.max })) : [
      { at: run[0].start, mean: run[0].mean, min: run[0].min, max: run[0].max },
      { at: run[0].start + periodMs, mean: run[0].mean, min: run[0].min, max: run[0].max }
    ]
  );
  const first = runs[0]?.[0];
  if (first && periods[0].start <= start + periodMs) runs[0].unshift({ ...first, at: start });
  const lastRun = runs[runs.length - 1];
  const last = periods[periods.length - 1];
  if (lastRun && last && live !== null && last.start + periodMs >= now - 2 * periodMs) {
    lastRun.push({ at: now, mean: live, min: live, max: live });
  }
  return runs;
}
function share(value, low, high) {
  return high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 0;
}
function gridStep(fuse) {
  return fuse > 40 ? 10 : 5;
}

// src/height.ts
var HEIGHT_MODES = ["auto", "fixed", "max"];
var pixels = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
function validHeight(config) {
  return (config.height_mode == null || HEIGHT_MODES.includes(config.height_mode)) && pixels(config.height) && pixels(config.max_height);
}
function heightMode(config) {
  return config.height_mode ?? (config.height ? "fixed" : config.max_height ? "max" : "auto");
}
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
function heightStyle(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout === "grid" && typeof rows === "number") {
    return "height: 100%";
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return `height: ${Math.max(config.height, minimum)}px`;
  }
  return mode === "max" && config.max_height ? `max-height: ${Math.max(config.max_height, minimum)}px` : "";
}
function gridMinRows(minimum) {
  return Math.max(1, Math.ceil((minimum + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
}

// src/rows.ts
var ROW_STEPS = ["full", "half"];
var ROW_PX = 64;
var ROW_GAP_PX = 8;
function validRowStep(config) {
  return config.row_step === void 0 || config.row_step === null || ROW_STEPS.includes(config.row_step);
}
var step = (config) => config.row_step === "half" ? ROW_PX / 2 : ROW_PX;
var SLACK_PX = 0.01;
function drawnScale(card) {
  const layout = Number.parseFloat(getComputedStyle(card).width) || 0;
  const drawn = card.getBoundingClientRect().width;
  return layout > 0 && drawn > 0 ? drawn / layout : 1;
}
function filledHeight(content, config, limit = Infinity) {
  return Math.min(Math.max(1, Math.ceil((content - SLACK_PX + ROW_GAP_PX) / step(config))) * step(config) - ROW_GAP_PX, limit);
}
function spareRoom(filled, content) {
  return Math.max(0, Math.floor(filled - content + SLACK_PX));
}
function fillLimit(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout !== "grid" || typeof rows === "number") {
    return 0;
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return 0;
  }
  if (mode !== "max" || !config.max_height) {
    return Infinity;
  }
  const down = Math.floor((config.max_height + ROW_GAP_PX) / step(config)) * step(config) - ROW_GAP_PX;
  return Math.max(down, filledHeight(minimum, config));
}
function filledStyle(config, layout, minimum, filled) {
  const limit = fillLimit(config, layout, minimum);
  if (!limit) {
    return heightStyle(config, layout, minimum);
  }
  return [limit < Infinity && `max-height: ${limit}px`, filled && `min-height: ${filled}px`].filter(Boolean).join("; ");
}
function rowStepSchema(config, text) {
  if (heightMode(config) === "fixed" && config.height) {
    return [];
  }
  return [
    {
      name: "row_step",
      selector: {
        select: { mode: "dropdown", options: ROW_STEPS.map((value) => ({ value, label: text(`editor.row_step_${value}`) })) }
      }
    }
  ];
}
function rowStepData(config) {
  return { ...config, row_step: config.row_step ?? "full" };
}
function tidyRowStep(config) {
  const tidied = { ...config };
  if (tidied.row_step !== "half" || heightMode(tidied) === "fixed" && tidied.height) {
    delete tidied.row_step;
  }
  return tidied;
}

// src/editor.ts
var TYPING_MS = 350;
var PHASE_FIELDS = ["current", "voltage", "power", "name"];
var sensor = (device_class) => ({ entity: { filter: { domain: "sensor", device_class } } });
function schema(config, text) {
  const count = config.phases?.length || 1;
  const phase = (n5) => ({
    type: "expandable",
    name: `phase_${n5}`,
    flatten: true,
    expanded: n5 === 1,
    schema: [
      { name: `phase_${n5}_current`, required: true, selector: sensor("current") },
      { name: `phase_${n5}_voltage`, selector: sensor("voltage") },
      { name: `phase_${n5}_power`, selector: sensor("power") },
      { name: `phase_${n5}_name`, selector: { text: {} } }
    ]
  });
  return [
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    {
      name: "phase_count",
      required: true,
      selector: {
        select: { mode: "dropdown", options: [1, 2, 3].map((n5) => ({ value: String(n5), label: text(`editor.phase_count_${n5}`) })) }
      }
    },
    ...Array.from({ length: count }, (_2, i5) => phase(i5 + 1)),
    { name: "power", selector: sensor("power") },
    { name: "fuse", selector: { number: { min: 1, max: 1e3, mode: "box", unit_of_measurement: "A" } } },
    { name: "nominal_voltage", selector: { number: { min: 1, max: 1e3, mode: "box", unit_of_measurement: "V" } } },
    { name: "hours_to_show", selector: { number: { min: 1, max: 168, mode: "box", unit_of_measurement: "h" } } },
    { name: "show_range", selector: { boolean: {} } },
    { type: "expandable", name: "layout_section", flatten: true, schema: rowStepSchema(config, text) }
  ];
}
function formData(config) {
  const { phases, ...rest } = rowStepData(config);
  const data = {
    fuse: DEFAULT_FUSE,
    nominal_voltage: DEFAULT_NOMINAL_VOLTAGE,
    hours_to_show: DEFAULT_HOURS,
    show_range: true,
    ...rest,
    phase_count: String(phases?.length || 1)
  };
  (phases ?? []).forEach((phase, i5) => {
    for (const field of PHASE_FIELDS) data[`phase_${i5 + 1}_${field}`] = phase[field];
  });
  return data;
}
function configOf(data) {
  const count = Math.min(3, Math.max(1, Number(data.phase_count) || 1));
  const empty = (value) => value === void 0 || value === null || String(value) === "";
  const phases = [];
  for (let n5 = 1; n5 <= count; n5++) {
    const phase = {};
    for (const field of PHASE_FIELDS) {
      const value = data[`phase_${n5}_${field}`];
      if (!empty(value)) phase[field] = value;
    }
    phases.push({ current: "", ...phase });
  }
  const config = { ...data, phases };
  for (const key of Object.keys(config)) if (/^phase_/.test(key)) delete config[key];
  const defaults = {
    fuse: DEFAULT_FUSE,
    nominal_voltage: DEFAULT_NOMINAL_VOLTAGE,
    hours_to_show: DEFAULT_HOURS,
    show_range: true
  };
  for (const [key, value] of Object.entries(defaults)) if (config[key] === value) delete config[key];
  for (const key of ["icon", "power", "fuse", "nominal_voltage", "hours_to_show"]) if (empty(config[key])) delete config[key];
  if (config.title == null) delete config.title;
  return tidyRowStep(config);
}
var ElectricityMeterCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:electricity-meter-card", phases: [] };
    this.valueChanged = (event) => {
      const value = event.detail.value;
      const clicked = value.phase_count !== String(this.config.phases?.length || 1);
      this.config = { ...configOf(value), type: this.config.type };
      window.clearTimeout(this.pending);
      if (clicked) this.send();
      else this.pending = window.setTimeout(() => this.send(), TYPING_MS);
    };
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.pending !== void 0) this.send();
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) return A;
    return b2`<ha-form
            .hass=${this.hass}
            .data=${formData(this.config)}
            .schema=${schema(this.config, (key) => this.text(key))}
            .computeLabel=${(entry) => this.label(entry.name)}
            .computeHelper=${(entry) => this.helper(entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
  }
  send() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  label(name) {
    const field = /^phase_\d_(\w+)$/.exec(name);
    if (field) return this.text(`editor.${field[1]}`);
    const section = /^phase_(\d)$/.exec(name);
    if (section) return this.text("editor.phase").replace("{number}", section[1]);
    return this.text(`editor.${name === "power" ? "total_power" : name}`);
  }
  helper(name) {
    const key = `editor.${name === "power" ? "total_power" : name}_helper`;
    const helper = this.text(key);
    return helper === key ? void 0 : helper;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language(), key);
  }
};
__decorateClass([
  n4({ attribute: false })
], ElectricityMeterCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], ElectricityMeterCardEditor.prototype, "config", 2);
ElectricityMeterCardEditor = __decorateClass([
  t3("electricity-meter-card-editor")
], ElectricityMeterCardEditor);

// src/layout.ts
function heldHeight(config, layout) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout === "grid" && typeof rows === "number") return { px: rows * ROW_PX - ROW_GAP_PX, upTo: false };
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) return { px: config.height, upTo: false };
  if (mode === "max" && config.max_height) return { px: config.max_height, upTo: true };
  return void 0;
}
function chartGrowth(toNumbers, spare) {
  const each = toNumbers.length ? Math.floor(spare / toNumbers.length) : 0;
  const rest = spare - each * toNumbers.length;
  return toNumbers.map((own, i5) => Math.floor(own + each + (i5 === toNumbers.length - 1 ? rest : 0) + 0.01));
}

// src/electricity-meter-card.ts
console.info(
  `%c  ELECTRICITY-METER-CARD 
%c  ${"1.0.1"}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "electricity-meter-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/electricity-meter-card",
  preview: true
});
var REFETCH_SHORT_MS = 5 * 6e4;
var REFETCH_LONG_MS = 15 * 6e4;
var PLOT_PX = 58;
var HEADER_PX = 28 + 8 + 26;
var PHASE_EDGE_PX = 8 + 1 + 8;
var NAME_CURRENT_PX = 20 + 2 + 25;
var LINE_PX = 16;
var VOLTAGE_PX = 7 + 8 + 3 + 15;
var AXIS_PX = 2 + 14;
var PADDING_PX = 12 + 14 + 2;
var COMPACT_HEADER_PX = 28 + 8 + 8;
var COMPACT_PLOT_PX = 46;
var COMPACT_CHIPS_PX = 8 + 26;
var px = (value) => parseFloat(value) || 0;
var CARD_PARTS = [".hd", ".total", ".phase"].map((part) => `:scope > ${part}`).join(", ");
var ElectricityMeterCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.periods = /* @__PURE__ */ new Map();
    this.periodsFor = "";
    this.filled = 0;
    this.grow = "";
    this.fetchedFor = "";
    this.fetchedAt = 0;
    this.fetching = false;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.tapElsewhere = (event) => {
      const plots = [...this.renderRoot.querySelectorAll(".plot")];
      if (!event.composedPath().some((target) => plots.includes(target))) this.hideTip();
    };
    this.hideTip = () => {
      for (const part of this.renderRoot.querySelectorAll("ha-card > .tip, ha-card > .marker")) part.hidden = true;
    };
  }
  static getConfigElement() {
    return document.createElement("electricity-meter-card-editor");
  }
  /**
   * The first meter that has a current sensor per phase, by its sensors' names ending in 1, 2 and 3, or else any current
   * sensor alone, or one phase with none picked yet.
   */
  static getStubConfig(hass) {
    const currents = Object.values(hass?.states ?? {}).filter((state) => state?.attributes.device_class === "current").map((state) => state.entity_id).sort();
    const three = currents.find(
      (id) => id.endsWith("1") && currents.includes(`${id.slice(0, -1)}2`) && currents.includes(`${id.slice(0, -1)}3`)
    );
    const ids = three ? [1, 2, 3].map((n5) => `${three.slice(0, -1)}${n5}`) : currents.slice(0, 1);
    return { phases: (ids.length ? ids : [""]).map((current) => ({ current })) };
  }
  setConfig(config) {
    const phases = config?.phases;
    const number = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
    if (!config || !Array.isArray(phases) || phases.length < 1 || phases.length > 3 || // A phase whose current sensor is still to be picked, as in the editor, shows no reading rather than an error.
    phases.some((phase) => !phase || typeof phase.current !== "string") || !number(config.fuse) || !number(config.nominal_voltage) || !number(config.hours_to_show)) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
    if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
    this.config = { ...config, phases: phases.map((phase) => ({ ...phase })) };
  }
  /**
   * The card's height in 50 px units, unrounded. Home Assistant's layout editor turns it into the rows it sets when fit to
   * content is turned off (`ceil((size × 50 + 8) / 64)`, its compute-card-grid-size.ts), so the size of the rows the card
   * fills gives exactly those rows. Rounded up, 430 px became 450 and a row more. A pixel less, as 440 / 50 × 50 is a
   * hair over 440 in floating point, which its ceil also takes for a row more.
   */
  getCardSize() {
    return (this.drawnHeight() - 1) / 50;
  }
  /**
   * The height the card is drawn at: held, its own height, never lower than its layout needs, or growing up to a limit, its
   * content's up to that limit.
   */
  drawnHeight() {
    const held = heldHeight(this.config ?? {}, this.layout);
    if (this.compact) return held.upTo ? this.compactHeight() : Math.max(held.px, this.compactHeight());
    const content = this.filled || filledHeight(this.fullHeight(), this.config ?? {});
    return held && !held.upTo ? held.px : Math.min(content, held?.px ?? Infinity);
  }
  getGridOptions() {
    return { columns: 12, min_columns: 12, rows: "auto", min_rows: gridMinRows(this.compactHeight()) };
  }
  /** Whether the card is held lower than its full layout needs, so it shows its compact layout. */
  get compact() {
    const held = heldHeight(this.config ?? {}, this.layout);
    return held !== void 0 && held.px < this.fullHeight();
  }
  /** The height the layout shown needs, from the configuration alone. */
  minimumHeight() {
    return this.compact ? this.compactHeight() : this.fullHeight();
  }
  /** The compact layout's height from its configuration alone, with its chart at its own height. */
  compactHeight() {
    return PADDING_PX + COMPACT_HEADER_PX + (this.totalPower ? 8 + COMPACT_PLOT_PX : 0) + COMPACT_CHIPS_PX;
  }
  /** The full layout's height from its configuration alone, with no room left over given to the charts. */
  fullHeight() {
    const phases = this.config?.phases ?? [];
    return phases.reduce((sum, phase, i5) => {
      const numbers = NAME_CURRENT_PX + (phase.power ? LINE_PX : 0) + LINE_PX;
      const side = PLOT_PX + (phase.voltage ? VOLTAGE_PX : 0) + (i5 === phases.length - 1 ? AXIS_PX : 0);
      return sum + PHASE_EDGE_PX + Math.max(numbers, side);
    }, PADDING_PX + HEADER_PX);
  }
  get fuse() {
    return this.config?.fuse ?? DEFAULT_FUSE;
  }
  get nominal() {
    return this.config?.nominal_voltage ?? DEFAULT_NOMINAL_VOLTAGE;
  }
  get hours() {
    return this.config?.hours_to_show ?? DEFAULT_HOURS;
  }
  /** The total power's sensor: the configured one, or with one phase that phase's power. */
  get totalPower() {
    return this.config?.power || (this.config?.phases.length === 1 ? this.config.phases[0].power : void 0);
  }
  get watched() {
    const phases = this.config?.phases ?? [];
    return [...phases.flatMap((p3) => [p3.current, p3.voltage, p3.power]), this.totalPower].filter(Boolean);
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      const every = periodOf(this.hours).name === "5minute" ? REFETCH_SHORT_MS : REFETCH_LONG_MS;
      if (Date.now() - this.fetchedAt >= every) this.fetchedFor = "";
      this.requestUpdate();
    }, 6e4);
    document.addEventListener("pointerdown", this.tapElsewhere, true);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    document.removeEventListener("pointerdown", this.tapElsewhere, true);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.language !== this.hass.language) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]) || !this.fetchedFor;
  }
  /** The sensors whose statistics the card shows, comma-separated. */
  get statisticIds() {
    const phases = this.config?.phases ?? [];
    const voltage = (p3) => this.compact ? void 0 : p3.voltage;
    return [...phases.flatMap((p3) => [p3.current, voltage(p3)]), this.totalPower].filter(Boolean).join(",");
  }
  /** What the statistics are fetched for: the sensors and the window. */
  get fetchKey() {
    return `${this.statisticIds}|${this.hours}`;
  }
  /** A sensor's periods, only while they were fetched for the sensors and window set now, so a change never draws old ones. */
  series(id) {
    return id && this.periodsFor === this.fetchKey && this.periods.get(id) || [];
  }
  willUpdate() {
    if (!this.hass || !this.config) return;
    if (this.fetchKey !== this.fetchedFor && !this.fetching) void this.fetchPeriods(this.fetchKey, this.statisticIds);
  }
  /** The recorder's mean, lowest and highest value of each current, voltage and the total power over the window. */
  async fetchPeriods(key, ids) {
    if (!this.hass) return;
    if (!ids) {
      this.fetchedFor = key;
      return;
    }
    this.fetching = true;
    const now = Date.now();
    try {
      const rows = await this.hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(now - this.hours * 36e5).toISOString(),
        statistic_ids: ids.split(","),
        period: periodOf(this.hours).name,
        types: ["mean", "min", "max"],
        units: STATISTIC_UNITS
      });
      this.periods = new Map(Object.entries(rows).map(([id, list]) => [id, periodsOf(list)]));
      this.periodsFor = key;
    } catch (error) {
      console.warn("electricity-meter-card: no statistics", error);
    } finally {
      this.fetchedFor = key;
      this.fetchedAt = now;
      this.fetching = false;
      if (key !== this.fetchKey) this.requestUpdate();
    }
  }
  updated() {
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => this.fillRows());
  }
  /**
   * Each chart first grows to its phase's numbers, where they are taller than the chart and what is under it, so a phase
   * has no empty room beside its numbers. In a sections view whose rows are left automatic, the card then takes the whole
   * rows its content needs, or the half rows with `row_step: half`. Held to rows set in the layout tab or to a height, it
   * has all the room it is held to beyond its content, as the charts are the part that grows to fill a held card. That
   * room is shared between the charts.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card || !card.clientWidth || !this.config) return;
    if (this.compact) {
      if (this.filled) this.filled = 0;
      if (this.grow) this.grow = "";
      return;
    }
    const scale = drawnScale(card);
    const style = getComputedStyle(card);
    let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
    const parts = [...card.querySelectorAll(CARD_PARTS)];
    const growth = [];
    for (const part of parts) {
      const partStyle = getComputedStyle(part);
      let height = part.getBoundingClientRect().height / scale;
      if (part.classList.contains("phase")) {
        const numbers = part.querySelector(".now").getBoundingClientRect().height / scale;
        const side = part.querySelector(".side").getBoundingClientRect().height / scale;
        const plot = part.querySelector(".plot").getBoundingClientRect().height / scale;
        const sideOwn = side - (plot - PLOT_PX);
        const own = Math.max(numbers, sideOwn);
        height += own - Math.max(numbers, side);
        growth.push(own - sideOwn);
      }
      content += px(partStyle.marginTop) + height + px(partStyle.marginBottom);
    }
    content += Math.max(0, parts.length - 1) * px(style.rowGap);
    const limit = fillLimit(this.config, this.layout, this.minimumHeight());
    const held = !limit && Boolean(filledStyle(this.config, this.layout, this.minimumHeight(), 0));
    const filled = limit ? filledHeight(content, this.config, limit) : 0;
    const spare = limit ? spareRoom(filled, content) : held ? spareRoom(card.getBoundingClientRect().height / scale, content) : 0;
    const grow = chartGrowth(growth, spare).join(",");
    if (filled !== this.filled) this.filled = filled;
    if (grow !== this.grow) this.grow = grow;
  }
  cardStyle() {
    const held = heldHeight(this.config, this.layout);
    if (this.compact) return held.upTo ? `max-height: ${held.px}px` : `height: ${this.drawnHeight()}px`;
    const style = filledStyle(this.config, this.layout, this.minimumHeight(), this.filled);
    const rows = this.layout === "grid" && held && !held.upTo ? `min-height: ${held.px}px` : "";
    return [style, rows].filter(Boolean).join("; ");
  }
  render() {
    if (!this.config || !this.hass) return A;
    const now = Date.now();
    const start = now - this.hours * 36e5;
    const phases = this.config.phases;
    if (this.compact) {
      return b2`<ha-card class="compact" style=${this.cardStyle()}>
                ${this.header(phases, true)} ${this.totalPower ? this.totalChart(start, now) : A}
                <div class="chips">${phases.map((phase, index) => this.chip(phase, index))}</div>
                <div class="marker" hidden></div>
                <div class="tip" role="tooltip" hidden></div>
            </ha-card>`;
    }
    return b2`<ha-card style=${this.cardStyle()}>
            ${this.header(phases)} ${phases.map((phase, index) => this.phase(phase, index, index === phases.length - 1, start, now))}
            <div class="marker" hidden></div>
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
  }
  /** The title, the total power and its bar against the most the fuse allows, with its maximum under it but in the compact layout, whose chart says it. */
  header(phases, compact = false) {
    const states = this.hass.states;
    const total = this.totalPower ? reading(states[this.totalPower], "power") : phases.every((p3) => p3.power) ? phases.reduce((sum, p3) => {
      const value = reading(states[p3.power], "power");
      return sum === null || value === null ? null : sum + value;
    }, 0) : null;
    const max = maxPower(phases.length, this.fuse, this.nominal);
    const peak = this.totalPower ? peakOf(this.series(this.totalPower)) : void 0;
    const top = Math.max(peak?.max ?? 0, total ?? 0);
    const title = this.config.title ?? this.text("common.title");
    return b2`<div class="hd">
                <div class="hd-title">
                    <ha-icon icon=${this.config.icon || "mdi:transmission-tower"}></ha-icon>
                    <span title=${title}>${title}</span>
                </div>
                <div class="hd-total">${total === null ? "\u2013" : this.number(total, 2)}<small>kW</small></div>
            </div>
            <div class="total">
                <div class="hbar">
                    <div class="clip">
                        <div class="fill ${total === null ? "" : level(total, max)}" style="width: ${this.fillSize(total, max)}"></div>
                    </div>
                    ${peak ? b2`<div class="tick" style="left: ${this.fillSize(top, max)}"></div>` : A}
                </div>
                ${compact ? A : b2`<div class="labels">
                              <span>
                                  ${peak ? this.format("common.peak_total", {
      power: `${this.number(top, 1)} kW`,
      time: this.time(peak.max >= (total ?? 0) ? peak.start : Date.now())
    }) : A}
                              </span>
                              <span>${this.number(max, 1)} kW</span>
                          </div>`}
            </div>`;
  }
  phase(phase, index, last, start, now) {
    const states = this.hass.states;
    const current = phase.current ? reading(states[phase.current], "current") : null;
    const power = phase.power ? reading(states[phase.power], "power") : null;
    const currents = this.series(phase.current);
    const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
    const name = phase.name || `L${index + 1}`;
    const grow = Number(this.grow.split(",")[index]) || 0;
    return b2`<div class="phase" style="--em-phase: var(--em-phase-${index + 1}); --em-grow: ${grow}px">
            <div class="now">
                <div class="name">${name}</div>
                <div class="current ${current === null ? "" : level(current, this.fuse)}">
                    ${current === null ? "\u2013" : `${this.number(current, 1)} A`}
                </div>
                ${power === null ? A : b2`<div class="sub">${this.power(power)}</div>`}
                ${currents.length || current !== null ? b2`<div class="sub">${this.format("common.peak_phase", { current: `${this.number(top, 1)} A` })}</div>` : A}
            </div>
            <div class="vbar">
                <div class="clip">
                    <div
                        class="fill ${current === null ? "" : level(current, this.fuse)}"
                        style="height: ${this.fillSize(current, this.fuse)}"
                    ></div>
                </div>
                ${currents.length ? b2`<div class="tick" style="bottom: ${this.fillSize(top, this.fuse)}"></div>` : A}
            </div>
            <div class="side">
                ${this.chart(phase, name, currents, start, now)} ${last ? this.axis(start, now) : A}
                ${phase.voltage ? this.voltage(phase.voltage) : A}
            </div>
        </div>`;
  }
  chart(phase, name, currents, start, now) {
    const period = periodOf(this.hours).ms;
    const span = now - start;
    const x2 = (p3) => ((p3.at - start) / span * 100).toFixed(2);
    const y3 = (value) => ((1 - share(value, 0, this.fuse)) * 100).toFixed(2);
    const live = phase.current ? reading(this.hass.states[phase.current], "current") : null;
    const runs = chartRuns(currents, period, start, now, live);
    const step2 = gridStep(this.fuse);
    const lines = [];
    for (let amps = step2; amps < this.fuse; amps += step2)
      lines.push(w`<line class="grid" x1="0" x2="100" y1=${y3(amps)} y2=${y3(amps)} />`);
    for (const quarter of [1, 2, 3]) lines.push(w`<line class="grid" y1="0" y2="100" x1=${quarter * 25} x2=${quarter * 25} />`);
    const chart = { name, periods: currents, unit: "A", digits: 1, max: this.fuse, voltages: this.series(phase.voltage) };
    return b2`<div
            class="plot"
            @pointermove=${(event) => this.tip(event, chart, start, span)}
            @pointerdown=${(event) => this.tip(event, chart, start, span)}
            @pointerleave=${(event) => event.pointerType !== "touch" && this.hideTip()}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                ${lines}
                ${this.config.show_range !== false ? runs.map(
      (run) => w`<path class="range" d="M${run.map((p3) => `${x2(p3)},${y3(p3.max)}`).join("L")}L${[...run].reverse().map((p3) => `${x2(p3)},${y3(p3.min)}`).join("L")}Z" />`
    ) : A}
                ${runs.map((run) => w`<polyline class="mean" points=${run.map((p3) => `${x2(p3)},${y3(p3.mean)}`).join(" ")} />`)}
            </svg>
            <span class="scale">${this.number(this.fuse, 0)} A</span>
        </div>`;
  }
  /** The compact layout's chart of the total power over the window, scaled to the most the fuse allows, the line over a faint fill. */
  totalChart(start, now) {
    const periods = this.series(this.totalPower);
    const max = maxPower(this.config.phases.length, this.fuse, this.nominal);
    const period = periodOf(this.hours).ms;
    const span = now - start;
    const x2 = (p3) => ((p3.at - start) / span * 100).toFixed(2);
    const y3 = (value) => ((1 - share(value, 0, max)) * 100).toFixed(2);
    const live = reading(this.hass.states[this.totalPower], "power");
    const runs = chartRuns(periods, period, start, now, live);
    const top = Math.max(peakOf(periods)?.max ?? 0, live ?? 0);
    const chart = { name: this.text("common.total"), periods, unit: "kW", digits: 2, max, voltages: [] };
    return b2`<div
            class="plot total-plot"
            @pointermove=${(event) => this.tip(event, chart, start, span)}
            @pointerdown=${(event) => this.tip(event, chart, start, span)}
            @pointerleave=${(event) => event.pointerType !== "touch" && this.hideTip()}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                ${[0.25, 0.5, 0.75].map((q) => w`<line class="grid" x1="0" x2="100" y1=${y3(max * q)} y2=${y3(max * q)} />`)}
                ${runs.map((run) => w`<polygon class="area" points="${x2(run[0])},100 ${run.map((p3) => `${x2(p3)},${y3(p3.mean)}`).join(" ")} ${x2(run[run.length - 1])},100" />`)}
                ${runs.map((run) => w`<polyline class="mean" points=${run.map((p3) => `${x2(p3)},${y3(p3.mean)}`).join(" ")} />`)}
            </svg>
            <span class="scale"
                >${periods.length ? this.format("common.compact_scale", { hours: this.number(this.hours, 0), power: `${this.number(top, 1)} kW` }) : `${this.number(this.hours, 0)} h`}</span
            >
        </div>`;
  }
  /** A phase in the compact layout: its name and current on a chip whose background fills to the current's share of the fuse, its maximum as notches at the chip's edges. */
  chip(phase, index) {
    const current = phase.current ? reading(this.hass.states[phase.current], "current") : null;
    const currents = this.series(phase.current);
    const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
    const loaded = current === null ? "" : level(current, this.fuse);
    return b2`<div class="chip" style="--em-phase: var(--em-phase-${index + 1})">
            <div class="clip">
                <div class="fill ${loaded}" style="width: ${this.fillSize(current, this.fuse)}"></div>
            </div>
            ${currents.length ? b2`<div class="tick" style="left: ${this.fillSize(top, this.fuse)}"></div>` : A}
            <div class="chip-text">
                <span class="name">${phase.name || `L${index + 1}`}</span>
                <span class="current">${current === null ? "\u2013" : `${this.number(current, 1)} A`}</span>
            </div>
        </div>`;
  }
  /** The hours under the last phase's chart: the window's start, its quarters and now. */
  axis(start, now) {
    const hour = (at) => String(new Date(at).getHours()).padStart(2, "0");
    return b2`<div class="axis">${[0, 1, 2, 3, 4].map((q) => b2`<span>${hour(start + (now - start) * q / 4)}</span>`)}</div>`;
  }
  voltage(entity) {
    const now = reading(this.hass.states[entity], "voltage");
    const range = rangeOf(this.series(entity), now);
    const low = this.nominal * (1 - VOLTAGE_SCALE);
    const high = this.nominal * (1 + VOLTAGE_SCALE);
    const at = (volts) => share(volts, low, high) * 100;
    const voltLevel = now === null ? "" : voltageLevel(now, this.nominal);
    return b2`<div class="vband">
                <div class="mark limit" style="left: ${at(this.nominal * (1 - VOLTAGE_TOLERANCE))}%"></div>
                <div class="mark" style="left: ${at(this.nominal)}%"></div>
                <div class="mark limit" style="left: ${at(this.nominal * (1 + VOLTAGE_TOLERANCE))}%"></div>
                ${range ? b2`<div class="range" style="left: ${at(range.min)}%; width: ${at(range.max) - at(range.min)}%"></div>` : A}
                ${now === null ? A : b2`<div class="dot" style="left: ${at(now)}%"></div>`}
            </div>
            <div class="vlabels">
                <span class=${voltLevel === "ok" ? "" : voltLevel}>
                    ${now === null ? this.text("common.no_data") : this.format("common.voltage_now", { voltage: `${this.number(now, 0)} V` })}
                </span>
                ${range ? b2`<span
                              >${this.format("common.voltage_range", {
      hours: this.number(this.hours, 0),
      min: this.number(range.min, 0),
      max: `${this.number(range.max, 0)} V`
    })}</span
                          >` : A}
            </div>`;
  }
  /**
   * The popup over a chart: the period nearest the pointer, its mean, its range and a phase's voltage in it, and a line
   * down the chart at that period with a dot on its mean. Drawn by hand, not with the redraw of the card, as it follows
   * every movement of the pointer.
   */
  tip(event, chart, start, span) {
    const currents = chart.periods;
    const card = this.renderRoot.querySelector("ha-card");
    const tip = card?.querySelector(":scope > .tip");
    const marker = card?.querySelector(":scope > .marker");
    const plot = event.currentTarget;
    if (!card || !tip || !marker || !currents.length) return;
    const period = periodOf(this.hours).ms;
    const box = plot.getBoundingClientRect();
    const left = box.left + plot.clientLeft;
    const width = plot.clientWidth || box.width;
    const top = box.top + plot.clientTop;
    const height = plot.clientHeight || box.height;
    const at = start + (event.clientX - left) / width * span;
    let nearest = currents[0];
    for (const p3 of currents) if (Math.abs(p3.start + period / 2 - at) < Math.abs(nearest.start + period / 2 - at)) nearest = p3;
    const cardBox = card.getBoundingClientRect();
    const originLeft = cardBox.left + card.clientLeft;
    const originTop = cardBox.top + card.clientTop;
    const x2 = left - originLeft + (nearest.start + period / 2 - start) / span * width;
    marker.style.left = `${x2}px`;
    marker.style.top = `${top - originTop}px`;
    marker.style.height = `${height}px`;
    const dot = document.createElement("b");
    dot.style.top = `${(1 - share(nearest.mean, 0, chart.max)) * 100}%`;
    marker.replaceChildren(document.createElement("span"), dot);
    marker.hidden = false;
    const voltage = chart.voltages.find((p3) => p3.start === nearest.start);
    const value = (v2) => this.number(v2, chart.digits);
    const lines = [
      `${chart.name} \xB7 ${this.time(nearest.start)}\u2013${this.time(nearest.start + period)}`,
      this.format("common.tip_mean", { value: `${value(nearest.mean)} ${chart.unit}` }),
      this.format("common.tip_range", { min: value(nearest.min), max: `${value(nearest.max)} ${chart.unit}` }),
      ...voltage ? [`${this.number(voltage.mean, 0)} V (${this.number(voltage.min, 0)}\u2013${this.number(voltage.max, 0)})`] : []
    ];
    tip.replaceChildren(...lines.map((line) => Object.assign(document.createElement("div"), { textContent: line })));
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(card.clientWidth - half - 4, Math.max(half + 4, x2))}px`;
    tip.style.top = `${box.top - originTop - 6}px`;
  }
  /**
   * A fill's size on its bar, or its maximum tick's place: its share of the bar, never shorter than the rounding, or nothing
   * at all with no reading or none drawn. The fill is always there, so a change from nothing slides like any other. The tick
   * takes the same least size, as the maximum is never below the reading now, so the tick never sits under the fill's end.
   */
  fillSize(value, max) {
    return value === null || value <= 0 ? "0px" : `max(${share(value, 0, max) * 100}%, var(--em-radius))`;
  }
  get language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language, key);
  }
  format(key, values) {
    return this.text(key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  number(value, digits) {
    return new Intl.NumberFormat(this.language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  }
  /** Power in watts below a kilowatt, in kilowatts from one up. */
  power(kw) {
    return kw < 1 ? `${this.number(kw * 1e3, 0)} W` : `${this.number(kw, 2)} kW`;
  }
  time(at) {
    return new Intl.DateTimeFormat(this.language, { hour: "2-digit", minute: "2-digit" }).format(at);
  }
  static get styles() {
    return i`
            :host {
                display: block;
                --em-phase-1: #f39c12;
                --em-phase-2: #3d8bfd;
                --em-phase-3: #a66bff;
                --em-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                /* The charts' faint ground, edge and grid, so a flat line still reads as a chart. */
                --em-plot-bg: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                --em-plot-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                --em-plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                --em-radius: 4px;
                --em-plot-radius: 7px;
                --em-slide: 0.6s;
                --em-ok: var(--success-color, #43a047);
                --em-warn: var(--warning-color, #ffa600);
                --em-alert: var(--error-color, #db4437);
            }
            ha-card {
                position: relative;
                display: flex;
                flex-direction: column;
                gap: 8px;
                padding: 12px 16px 14px;
                box-sizing: border-box;
                transition: none;
                container-type: inline-size;
            }
            small {
                margin-left: 2px;
                font-size: 12px;
                line-height: 1;
                font-weight: 400;
                color: var(--secondary-text-color);
            }
            .hd {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                min-width: 0;
            }
            .hd-title {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
                font-size: 16px;
                line-height: 24px;
                font-weight: 500;
            }
            .hd-title span {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .hd-title ha-icon {
                flex: none;
                color: var(--state-icon-color);
                --mdc-icon-size: 20px;
            }
            .hd-total {
                font-size: 22px;
                line-height: 28px;
                font-weight: 500;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            .hbar {
                position: relative;
                height: 8px;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            /* A bar slides to a new value and fades to a new colour, unless the viewer has asked for less motion. */
            .fill {
                transition:
                    width var(--em-slide) ease-out,
                    height var(--em-slide) ease-out,
                    background-color var(--em-slide) ease-out;
            }
            .tick {
                transition:
                    left var(--em-slide) ease-out,
                    bottom var(--em-slide) ease-out;
            }
            @media (prefers-reduced-motion: reduce) {
                .fill,
                .tick {
                    transition: none;
                }
            }
            /* A current meter's border, as a shadow so the fill covers it. */
            .vbar,
            .chip {
                box-shadow: inset 0 0 0 1px var(--em-plot-border);
            }
            /* The track's shape cuts the fill, so it is rounded where it starts. A fill is never shorter than the rounding, or
               a low reading would draw as a flat line with no rounding to see. The tick stays outside the clip. */
            .hbar .clip,
            .vbar .clip,
            .chip .clip {
                position: absolute;
                inset: 0;
                overflow: hidden;
                border-radius: var(--em-radius);
            }
            .hbar .fill {
                position: absolute;
                inset: 0 auto 0 0;
            }
            .hbar .tick {
                position: absolute;
                top: -3px;
                bottom: -3px;
                width: 2px;
                margin-left: -1px;
                border-radius: 1px;
                background: var(--primary-text-color);
                opacity: 0.75;
            }
            .labels,
            .vlabels,
            .axis {
                display: flex;
                justify-content: space-between;
                gap: 8px;
                font-size: 11px;
                line-height: 15px;
                color: var(--secondary-text-color);
                font-variant-numeric: tabular-nums;
            }
            .labels {
                margin-top: 3px;
            }
            .fill.ok {
                background: var(--em-ok);
            }
            .fill.warn {
                background: var(--em-warn);
            }
            .fill.alert {
                background: var(--em-alert);
            }
            .phase {
                display: grid;
                grid-template-columns: 70px 20px minmax(0, 1fr);
                gap: 10px;
                align-items: start;
                padding-top: 8px;
                border-top: 1px solid var(--divider-color);
            }
            .now .name {
                display: flex;
                align-items: center;
                gap: 6px;
                font-weight: 500;
                line-height: 20px;
            }
            .now .name::before {
                content: "";
                flex: none;
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: var(--em-phase);
            }
            .now .current {
                margin-top: 2px;
                font-size: 20px;
                font-weight: 500;
                line-height: 25px;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            .now .current.warn {
                color: var(--em-warn);
            }
            .now .current.alert {
                color: var(--em-alert);
            }
            .now .sub {
                font-size: 12px;
                line-height: 16px;
                color: var(--secondary-text-color);
                font-variant-numeric: tabular-nums;
            }
            .vbar,
            .plot {
                height: calc(${PLOT_PX}px + var(--em-grow, 0px));
            }
            .vbar {
                position: relative;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            .vbar .fill {
                position: absolute;
                inset: auto 0 0 0;
            }
            .vbar .tick {
                position: absolute;
                left: -3px;
                right: -3px;
                height: 2px;
                margin-bottom: -1px;
                border-radius: 1px;
                background: var(--primary-text-color);
                opacity: 0.75;
            }
            .plot {
                position: relative;
                box-sizing: border-box;
                overflow: hidden;
                border: 1px solid var(--em-plot-border);
                border-radius: var(--em-plot-radius);
                background: var(--em-plot-bg);
                cursor: crosshair;
                touch-action: pan-y;
            }
            .plot svg {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                display: block;
            }
            .plot line.grid {
                stroke: var(--em-plot-grid);
                stroke-width: 1;
                vector-effect: non-scaling-stroke;
            }
            .plot path.range {
                fill: var(--em-phase);
                opacity: 0.22;
            }
            .plot polyline.mean {
                fill: none;
                stroke: var(--em-phase);
                stroke-width: 1.6;
                stroke-linejoin: round;
                vector-effect: non-scaling-stroke;
            }
            .plot .scale {
                position: absolute;
                top: 1px;
                left: 4px;
                font-size: 10px;
                color: var(--secondary-text-color);
                pointer-events: none;
            }
            .axis {
                margin: 2px 1px 0;
                font-size: 10px;
                line-height: 14px;
            }
            .vband {
                position: relative;
                height: 8px;
                margin-top: 7px;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            .vband .range {
                position: absolute;
                inset: 0 auto;
                border-radius: var(--em-radius);
                background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
            }
            .vband .dot {
                position: absolute;
                top: -3px;
                width: 4px;
                height: 14px;
                margin-left: -2px;
                border-radius: 2px;
                background: var(--primary-text-color);
            }
            .vband .mark {
                position: absolute;
                top: -2px;
                bottom: -2px;
                width: 1px;
                background: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
            }
            .vband .mark.limit {
                background: var(--em-alert);
                opacity: 0.6;
            }
            .vlabels {
                margin-top: 3px;
            }
            .vlabels .warn {
                color: var(--em-warn);
            }
            .vlabels .alert {
                color: var(--em-alert);
            }
            .tip {
                position: absolute;
                z-index: 2;
                transform: translate(-50%, -100%);
                pointer-events: none;
                white-space: nowrap;
                padding: 4px 8px;
                border-radius: 6px;
                font-size: 12px;
                line-height: 1.4;
                background: var(--card-background-color, #fff);
                color: var(--primary-text-color);
                border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
            }
            .tip[hidden],
            .marker[hidden] {
                display: none;
            }
            /* The hovered period's line down the chart and the dot on its mean. */
            .marker {
                position: absolute;
                z-index: 1;
                width: 0;
                pointer-events: none;
            }
            .marker span {
                position: absolute;
                inset: 0 auto 0 -0.5px;
                width: 1px;
                background: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
            }
            .marker b {
                position: absolute;
                left: -3.5px;
                width: 7px;
                height: 7px;
                margin-top: -3.5px;
                border-radius: 50%;
                background: var(--primary-text-color);
                box-shadow: 0 0 0 2px var(--card-background-color, #fff);
            }
            /* The compact layout: held to a height, its chart takes whatever room the header and the chips leave. */
            ha-card.compact .hd-total {
                font-size: 26px;
            }
            ha-card.compact .total-plot {
                flex: 1 1 auto;
                height: auto;
                min-height: ${COMPACT_PLOT_PX}px;
            }
            .total-plot polygon.area {
                fill: var(--primary-color);
                opacity: 0.18;
            }
            .total-plot polyline.mean {
                stroke: var(--primary-color);
            }
            .chips {
                display: flex;
                gap: 6px;
            }
            .chip {
                position: relative;
                flex: 1 1 0;
                min-width: 0;
                height: 26px;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            .chip .fill {
                position: absolute;
                inset: 0 auto 0 0;
            }
            /* A faint fill, so the current stays readable on it, louder as the level rises. */
            .chip .fill.ok {
                background: color-mix(in srgb, var(--em-ok) 30%, transparent);
            }
            .chip .fill.warn {
                background: color-mix(in srgb, var(--em-warn) 38%, transparent);
            }
            .chip .fill.alert {
                background: color-mix(in srgb, var(--em-alert) 42%, transparent);
            }
            /* The maximum as notches at the chip's top and bottom edges, clear of the text between them. */
            .chip .tick {
                position: absolute;
                z-index: 1;
                top: -2px;
                bottom: -2px;
                width: 2px;
                margin-left: -1px;
                background: linear-gradient(
                    var(--primary-text-color) 0 6px,
                    transparent 6px calc(100% - 6px),
                    var(--primary-text-color) calc(100% - 6px)
                );
                opacity: 0.75;
            }
            .chip-text {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
                padding: 0 8px;
                font-size: 13px;
                line-height: 26px;
                white-space: nowrap;
            }
            .chip-text .name {
                display: flex;
                align-items: center;
                gap: 5px;
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                color: var(--secondary-text-color);
            }
            .chip-text .name::before {
                content: "";
                flex: none;
                width: 7px;
                height: 7px;
                border-radius: 50%;
                background: var(--em-phase);
            }
            /* In the text's own colour, as the fill already shows the level and a coloured number on it reads poorly in a light theme. */
            .chip-text .current {
                font-weight: 500;
                font-variant-numeric: tabular-nums;
            }
            /* Under 380 px of card the gaps and the big numbers shrink, so the charts keep their room. */
            @container (max-width: 346px) {
                .phase {
                    gap: 8px;
                }
                .now .current {
                    font-size: 17px;
                }
                .hd-total {
                    font-size: 18px;
                }
            }
        `;
  }
};
__decorateClass([
  n4({ attribute: false })
], ElectricityMeterCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], ElectricityMeterCard.prototype, "layout", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "config", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "periods", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "filled", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "grow", 2);
ElectricityMeterCard = __decorateClass([
  t3("electricity-meter-card")
], ElectricityMeterCard);
export {
  ElectricityMeterCard
};
